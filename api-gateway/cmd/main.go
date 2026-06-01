package main

import (
	"context"
	"encoding/json"
	"log"
	"net/http"
	"net/http/httputil"
	"net/url"
	"os"
	"os/signal"
	"strings"
	"syscall"
	"time"

	pb "api-gateway/cmd/proto"
	blogpb "api-gateway/proto/blogpb"

	"go.opentelemetry.io/contrib/instrumentation/google.golang.org/grpc/otelgrpc"
	"go.opentelemetry.io/contrib/instrumentation/net/http/otelhttp"
	"go.opentelemetry.io/otel"
	"go.opentelemetry.io/otel/exporters/jaeger"
	"go.opentelemetry.io/otel/propagation"
	"go.opentelemetry.io/otel/sdk/resource"
	sdktrace "go.opentelemetry.io/otel/sdk/trace"
	semconv "go.opentelemetry.io/otel/semconv/v1.21.0"

	"google.golang.org/grpc"
	"google.golang.org/grpc/credentials/insecure"
)

type StartTourExecutionBody struct {
	TouristId string  `json:"touristId"`
	TourId    string  `json:"tourId"`
	Latitude  float64 `json:"latitude"`
	Longitude float64 `json:"longitude"`
}

type CheckKeyPointBody struct {
	Latitude  float64 `json:"latitude"`
	Longitude float64 `json:"longitude"`
}

type CreateBlogHttpRequest struct {
	AuthorID    string                 `json:"authorId"`
	Title       string                 `json:"title"`
	Description string                 `json:"description"`
	Images      []CreateBlogImageInput `json:"images"`
}

type CreateBlogImageInput struct {
	Path string `json:"path"`
}

type ToggleBlogLikeHttpRequest struct {
	BlogID string `json:"blogId"`
	UserID string `json:"userId"`
}

func initTracing() (func(context.Context) error, error) {
	collectorURL := os.Getenv("OTEL_EXPORTER_JAEGER_ENDPOINT")
	if collectorURL == "" {
		collectorURL = "http://jaeger:14268/api/traces"
	}

	exporter, err := jaeger.New(jaeger.WithCollectorEndpoint(jaeger.WithEndpoint(collectorURL)))
	if err != nil {
		return nil, err
	}

	tp := sdktrace.NewTracerProvider(
		sdktrace.WithBatcher(exporter),
		sdktrace.WithResource(resource.NewWithAttributes(
			semconv.SchemaURL,
			semconv.ServiceName("api-gateway"),
		)),
	)

	otel.SetTracerProvider(tp)
	otel.SetTextMapPropagator(propagation.TraceContext{})

	return tp.Shutdown, nil
}

func grpcConn(address string) (*grpc.ClientConn, error) {
	return grpc.NewClient(
		address,
		grpc.WithTransportCredentials(insecure.NewCredentials()),
		grpc.WithStatsHandler(otelgrpc.NewClientHandler()),
	)
}

func newReverseProxy(target string, prefixToRemove string) http.Handler {
	targetURL, err := url.Parse(target)
	if err != nil {
		log.Fatal(err)
	}

	return &httputil.ReverseProxy{
		Rewrite: func(proxyRequest *httputil.ProxyRequest) {
			originalPath := proxyRequest.In.URL.Path

			proxyRequest.SetURL(targetURL)

			if prefixToRemove != "" {
				proxyRequest.Out.URL.Path = strings.TrimPrefix(
					proxyRequest.In.URL.Path,
					prefixToRemove,
				)
			}

			if proxyRequest.Out.URL.Path == "" {
				proxyRequest.Out.URL.Path = "/"
			}

			proxyRequest.Out.Host = targetURL.Host

			otel.GetTextMapPropagator().Inject(
				proxyRequest.In.Context(),
				propagation.HeaderCarrier(proxyRequest.Out.Header),
			)

			log.Printf(
				"[PROXY] %s %s -> %s%s",
				proxyRequest.In.Method,
				originalPath,
				targetURL.String(),
				proxyRequest.Out.URL.Path,
			)
		},
		ModifyResponse: func(resp *http.Response) error {
			resp.Header.Del("Access-Control-Allow-Origin")
			resp.Header.Del("Access-Control-Allow-Methods")
			resp.Header.Del("Access-Control-Allow-Headers")
			resp.Header.Del("Access-Control-Allow-Credentials")
			resp.Header.Del("Access-Control-Allow-Origin")
			resp.Header.Del("Access-Control-Allow-Methods")
			resp.Header.Del("Access-Control-Allow-Headers")
			resp.Header.Del("Access-Control-Allow-Credentials")

			resp.Header.Set("Access-Control-Allow-Origin", "http://localhost:4200")
			resp.Header.Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
			resp.Header.Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
			resp.Header.Set("Access-Control-Allow-Origin", "http://localhost:4200")
			resp.Header.Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
			resp.Header.Set("Access-Control-Allow-Headers", "Content-Type, Authorization")

			return nil
			return nil
		},
		ErrorHandler: func(w http.ResponseWriter, r *http.Request, err error) {
			log.Printf(
				"[ERROR] %s %s -> %v",
				r.Method,
				r.URL.Path,
				err,
			)

			http.Error(
				w,
				"Service unavailable",
				http.StatusBadGateway,
			)
		},
	}
}

func loggingMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		start := time.Now()

		log.Printf("[REQUEST] %s %s", r.Method, r.URL.Path)

		next.ServeHTTP(w, r)

		log.Printf(
			"[DONE] %s %s (%v)",
			r.Method,
			r.URL.Path,
			time.Since(start),
		)
	})
}

func corsMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Method == http.MethodOptions {
			w.Header().Set("Access-Control-Allow-Origin", "http://localhost:4200")
			w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
			w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
			w.WriteHeader(http.StatusOK)
			return
		}

		next.ServeHTTP(w, r)
	})
}

func setCorsHeaders(w http.ResponseWriter) {
	w.Header().Set("Access-Control-Allow-Origin", "http://localhost:4200")
	w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
}

func publishTourHandler(w http.ResponseWriter, r *http.Request) {
	setCorsHeaders(w)

	if r.Method == http.MethodOptions {
		w.WriteHeader(http.StatusOK)
		return
	}

	tourId := strings.TrimSuffix(
		strings.TrimPrefix(r.URL.Path, "/api/tours/"),
		"/publish",
	)

	conn, err := grpcConn("tour-service:9090")
	if err != nil {
		http.Error(w, "gRPC connection failed", http.StatusInternalServerError)
		return
	}
	defer conn.Close()

	client := pb.NewTourRpcServiceClient(conn)

	resp, err := client.PublishTour(
		r.Context(),
		&pb.TourIdRequest{
			TourId: tourId,
		},
	)

	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(resp)
}

func archiveTourHandler(w http.ResponseWriter, r *http.Request) {
	setCorsHeaders(w)

	if r.Method == http.MethodOptions {
		w.WriteHeader(http.StatusOK)
		return
	}

	tourId := strings.TrimSuffix(
		strings.TrimPrefix(r.URL.Path, "/api/tours/"),
		"/archive",
	)

	conn, err := grpcConn("tour-service:9090")
	if err != nil {
		http.Error(w, "gRPC connection failed", http.StatusInternalServerError)
		return
	}
	defer conn.Close()

	client := pb.NewTourRpcServiceClient(conn)

	resp, err := client.ArchiveTour(
		r.Context(),
		&pb.TourIdRequest{
			TourId: tourId,
		},
	)

	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(resp)
}

func addToCartHandler(w http.ResponseWriter, r *http.Request) {
	setCorsHeaders(w)

	if r.Method == http.MethodOptions {
		w.WriteHeader(http.StatusOK)
		return
	}

	path := strings.TrimPrefix(r.URL.Path, "/api/purchase/cart/")
	parts := strings.Split(path, "/")

	if len(parts) < 3 || parts[1] != "items" {
		http.Error(w, "invalid add-to-cart path", http.StatusBadRequest)
		return
	}

	touristId := parts[0]
	tourId := parts[2]

	conn, err := grpcConn("tour-service:9090")
	if err != nil {
		http.Error(w, "gRPC connection failed", http.StatusInternalServerError)
		return
	}
	defer conn.Close()

	client := pb.NewTourRpcServiceClient(conn)

	resp, err := client.AddToCart(r.Context(), &pb.AddToCartRequest{
		TouristId: touristId,
		TourId:    tourId,
	})

	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(resp)
}

func checkoutHandler(w http.ResponseWriter, r *http.Request) {
	setCorsHeaders(w)

	if r.Method == http.MethodOptions {
		w.WriteHeader(http.StatusOK)
		return
	}

	touristId := strings.TrimSuffix(
		strings.TrimPrefix(r.URL.Path, "/api/purchase/cart/"),
		"/checkout",
	)

	if touristId == "" || strings.Contains(touristId, "/") {
		http.Error(w, "invalid checkout path", http.StatusBadRequest)
		return
	}

	conn, err := grpcConn("tour-service:9090")
	if err != nil {
		http.Error(w, "gRPC connection failed", http.StatusInternalServerError)
		return
	}
	defer conn.Close()

	client := pb.NewTourRpcServiceClient(conn)

	resp, err := client.Checkout(r.Context(), &pb.CheckoutRequest{
		TouristId: touristId,
	})

	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(resp)
}

func startTourExecutionHandler(w http.ResponseWriter, r *http.Request) {
	setCorsHeaders(w)

	if r.Method == http.MethodOptions {
		w.WriteHeader(http.StatusOK)
		return
	}

	var body StartTourExecutionBody
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		http.Error(w, "invalid request body", http.StatusBadRequest)
		return
	}

	conn, err := grpcConn("tour-service:9090")
	if err != nil {
		http.Error(w, "gRPC connection failed", http.StatusInternalServerError)
		return
	}
	defer conn.Close()

	client := pb.NewTourRpcServiceClient(conn)

	resp, err := client.StartTourExecution(r.Context(), &pb.StartTourExecutionRequest{
		TouristId: body.TouristId,
		TourId:    body.TourId,
		Latitude:  body.Latitude,
		Longitude: body.Longitude,
	})

	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(resp)
}

func checkKeyPointReachedHandler(w http.ResponseWriter, r *http.Request) {
	setCorsHeaders(w)

	if r.Method == http.MethodOptions {
		w.WriteHeader(http.StatusOK)
		return
	}

	path := strings.TrimPrefix(r.URL.Path, "/api/tour-executions/")
	parts := strings.Split(path, "/")

	if len(parts) < 2 || parts[1] != "check-key-point" {
		http.Error(w, "invalid check key point path", http.StatusBadRequest)
		return
	}

	executionId := parts[0]

	var body CheckKeyPointBody
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		http.Error(w, "invalid request body", http.StatusBadRequest)
		return
	}

	conn, err := grpcConn("tour-service:9090")
	if err != nil {
		http.Error(w, "gRPC connection failed", http.StatusInternalServerError)
		return
	}
	defer conn.Close()

	client := pb.NewTourRpcServiceClient(conn)

	resp, err := client.CheckKeyPointReached(r.Context(), &pb.CheckKeyPointReachedRequest{
		ExecutionId: executionId,
		Latitude:    body.Latitude,
		Longitude:   body.Longitude,
	})

	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(resp)
}

// Blog service grpc connection
func newBlogsGrpcClient() (blogpb.BlogRpcServiceClient, *grpc.ClientConn, error) {
	conn, err := grpcConn("blogs-service:50054")
	if err != nil {
		return nil, nil, err
	}

	client := blogpb.NewBlogRpcServiceClient(conn)
	return client, conn, nil
}

// Blog handler
func createBlogGrpcHandler(writer http.ResponseWriter, request *http.Request) {
	setCorsHeaders(writer)

	if request.Method == http.MethodOptions {
		writer.WriteHeader(http.StatusOK)
		return
	}

	var body CreateBlogHttpRequest

	if err := json.NewDecoder(request.Body).Decode(&body); err != nil {
		http.Error(writer, "Invalid request body", http.StatusBadRequest)
		return
	}

	client, conn, err := newBlogsGrpcClient()
	if err != nil {
		http.Error(writer, "Could not connect to blogs gRPC service", http.StatusServiceUnavailable)
		return
	}
	defer conn.Close()

	images := make([]*blogpb.BlogImageRequest, 0, len(body.Images))
	for _, image := range body.Images {
		images = append(images, &blogpb.BlogImageRequest{
			Path: image.Path,
		})
	}

	ctx, cancel := context.WithTimeout(request.Context(), 5*time.Second)
	defer cancel()

	response, err := client.CreateBlog(ctx, &blogpb.CreateBlogRequest{
		AuthorId:    body.AuthorID,
		Title:       body.Title,
		Description: body.Description,
		Images:      images,
	})

	if err != nil {
		http.Error(writer, err.Error(), http.StatusInternalServerError)
		return
	}

	writer.Header().Set("Content-Type", "application/json")
	writer.WriteHeader(http.StatusCreated)
	json.NewEncoder(writer).Encode(response)
}

// Blog handler
func toggleBlogLikeGrpcHandler(writer http.ResponseWriter, request *http.Request) {
	setCorsHeaders(writer)

	if request.Method == http.MethodOptions {
		writer.WriteHeader(http.StatusOK)
		return
	}

	var body ToggleBlogLikeHttpRequest

	if err := json.NewDecoder(request.Body).Decode(&body); err != nil {
		http.Error(writer, "Invalid request body", http.StatusBadRequest)
		return
	}

	client, conn, err := newBlogsGrpcClient()
	if err != nil {
		http.Error(writer, "Could not connect to blogs gRPC service", http.StatusServiceUnavailable)
		return
	}
	defer conn.Close()

	ctx, cancel := context.WithTimeout(request.Context(), 5*time.Second)
	defer cancel()

	response, err := client.ToggleBlogLike(ctx, &blogpb.ToggleBlogLikeRequest{
		BlogId: body.BlogID,
		UserId: body.UserID,
	})

	if err != nil {
		http.Error(writer, err.Error(), http.StatusInternalServerError)
		return
	}

	writer.Header().Set("Content-Type", "application/json")
	writer.WriteHeader(http.StatusOK)
	json.NewEncoder(writer).Encode(response)
}

func main() {
	_, stop := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer stop()

	shutdownTracing, err := initTracing()
	if err != nil {
		log.Fatalf("failed to initialize tracing: %v", err)
	}

	defer func() {
		shutdownCtx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		defer cancel()

		if shutdownErr := shutdownTracing(shutdownCtx); shutdownErr != nil {
			log.Printf("tracing shutdown error: %v", shutdownErr)
		}
	}()

	mux := http.NewServeMux()

	// BLOGS SERVICE - REST proxy
	blogsProxy := newReverseProxy(
		"http://blogs-service:8080",
		"/api",
	)

	// BLOGS SERVICE - gRPC handlers
	mux.HandleFunc("/api/blogs", func(w http.ResponseWriter, r *http.Request) {
		if r.Method == http.MethodPost || r.Method == http.MethodOptions {
			createBlogGrpcHandler(w, r)
			return
		}

		blogsProxy.ServeHTTP(w, r)
	})

	mux.HandleFunc("/api/blogs/like", func(w http.ResponseWriter, r *http.Request) {
		if r.Method == http.MethodPost || r.Method == http.MethodOptions {
			toggleBlogLikeGrpcHandler(w, r)
			return
		}

		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
	})

	mux.Handle("/api/blogs/", blogsProxy)

	// TOUR SERVICE
	toursProxy := newReverseProxy(
		"http://tour-service:8083",
		"",
	)

	mux.HandleFunc("/api/tours/", func(w http.ResponseWriter, r *http.Request) {
		if strings.HasSuffix(r.URL.Path, "/publish") &&
			(r.Method == http.MethodPut || r.Method == http.MethodOptions) {
			publishTourHandler(w, r)
			return
		}

		if strings.HasSuffix(r.URL.Path, "/archive") &&
			(r.Method == http.MethodPut || r.Method == http.MethodOptions) {
			archiveTourHandler(w, r)
			return
		}

		toursProxy.ServeHTTP(w, r)
	})

	mux.Handle("/api/tours", toursProxy)

	// PURCHASE API
	purchaseProxy := newReverseProxy(
		"http://tour-service:8083",
		"",
	)

	mux.Handle("/api/purchase", purchaseProxy)
	mux.HandleFunc("/api/purchase/", func(w http.ResponseWriter, r *http.Request) {
		if strings.HasPrefix(r.URL.Path, "/api/purchase/cart/") &&
			r.Method == http.MethodPost {
			if strings.HasSuffix(r.URL.Path, "/checkout") {
				checkoutHandler(w, r)
				return
			}

			if strings.Contains(r.URL.Path, "/items/") {
				addToCartHandler(w, r)
				return
			}
		}

		purchaseProxy.ServeHTTP(w, r)
	})

	// KEY POINTS
	keyPointsProxy := newReverseProxy(
		"http://tour-service:8083",
		"",
	)

	mux.Handle("/api/key-points", keyPointsProxy)
	mux.Handle("/api/key-points/", keyPointsProxy)

	// TOUR EXECUTION RPC ROUTES
	mux.HandleFunc("/api/tour-executions/start", func(w http.ResponseWriter, r *http.Request) {
		if r.Method == http.MethodPost || r.Method == http.MethodOptions {
			startTourExecutionHandler(w, r)
			return
		}

		http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
	})

	tourExecutionsProxy := newReverseProxy(
		"http://tour-service:8083",
		"",
	)

	mux.HandleFunc("/api/tour-executions/", func(w http.ResponseWriter, r *http.Request) {
		if strings.HasSuffix(r.URL.Path, "/check-key-point") &&
			(r.Method == http.MethodPost || r.Method == http.MethodOptions) {
			checkKeyPointReachedHandler(w, r)
			return
		}

		tourExecutionsProxy.ServeHTTP(w, r)
	})

	// STAKEHOLDERS SERVICE
	authProxy := newReverseProxy(
		"http://stakeholders-service:8080",
		"",
	)

	mux.Handle("/api/auth", authProxy)
	mux.Handle("/api/auth/", authProxy)

	usersProxy := newReverseProxy(
		"http://stakeholders-service:8080",
		"",
	)

	mux.Handle("/api/users", usersProxy)
	mux.Handle("/api/users/", usersProxy)

	profileProxy := newReverseProxy(
		"http://stakeholders-service:8080",
		"",
	)

	mux.Handle("/stakeholders/profile", profileProxy)
	mux.Handle("/stakeholders/profile/", profileProxy)

	// FOLLOWERS SERVICE
	followersProxy := newReverseProxy(
		"http://followers-service:3004",
		"",
	)

	mux.Handle("/api/followers", followersProxy)
	mux.Handle("/api/followers/", followersProxy)

	// HEALTH CHECK
	mux.HandleFunc("/health", func(w http.ResponseWriter, r *http.Request) {
		log.Println("[HEALTH] Gateway health check")

		w.WriteHeader(http.StatusOK)
		w.Write([]byte("API Gateway is running"))
	})

	log.Println("API Gateway running on port 8000")

	err = http.ListenAndServe(
		":8000",
		otelhttp.NewHandler(corsMiddleware(loggingMiddleware(mux)), "api-gateway"),
	)

	if err != nil {
		log.Fatal(err)
	}
}
