package main

import (
	"log"
	"net/http"
	"net/http/httputil"
	"net/url"
	"strings"
	"time"
	"context"

	"encoding/json"

	pb "api-gateway/cmd/proto"

	"google.golang.org/grpc"
	"google.golang.org/grpc/credentials/insecure"
)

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

		resp.Header.Set("Access-Control-Allow-Origin", "http://localhost:4200")
		resp.Header.Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		resp.Header.Set("Access-Control-Allow-Headers", "Content-Type, Authorization")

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

		log.Printf(
			"[REQUEST] %s %s",
			r.Method,
			r.URL.Path,
		)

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

	conn, err := grpc.Dial(
		"tour-service:9090",
		grpc.WithTransportCredentials(insecure.NewCredentials()),
	)

	if err != nil {
		http.Error(w, "gRPC connection failed", http.StatusInternalServerError)
		return
	}

	defer conn.Close()

	client := pb.NewTourRpcServiceClient(conn)

	resp, err := client.PublishTour(
		context.Background(),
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

	conn, err := grpc.Dial(
		"tour-service:9090",
		grpc.WithTransportCredentials(insecure.NewCredentials()),
	)

	if err != nil {
		http.Error(w, "gRPC connection failed", http.StatusInternalServerError)
		return
	}

	defer conn.Close()

	client := pb.NewTourRpcServiceClient(conn)

	resp, err := client.ArchiveTour(
		context.Background(),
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

	conn, err := grpc.Dial(
		"tour-service:9090",
		grpc.WithTransportCredentials(insecure.NewCredentials()),
	)
	if err != nil {
		http.Error(w, "gRPC connection failed", http.StatusInternalServerError)
		return
	}
	defer conn.Close()

	client := pb.NewTourRpcServiceClient(conn)
	resp, err := client.AddToCart(context.Background(), &pb.AddToCartRequest{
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

	touristId := strings.TrimSuffix(strings.TrimPrefix(r.URL.Path, "/api/purchase/cart/"), "/checkout")
	if touristId == "" || strings.Contains(touristId, "/") {
		http.Error(w, "invalid checkout path", http.StatusBadRequest)
		return
	}

	conn, err := grpc.Dial(
		"tour-service:9090",
		grpc.WithTransportCredentials(insecure.NewCredentials()),
	)
	if err != nil {
		http.Error(w, "gRPC connection failed", http.StatusInternalServerError)
		return
	}
	defer conn.Close()

	client := pb.NewTourRpcServiceClient(conn)
	resp, err := client.Checkout(context.Background(), &pb.CheckoutRequest{
		TouristId: touristId,
	})
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(resp)
}

func main() {
	mux := http.NewServeMux()

	// BLOGS SERVICE
		blogsProxy := newReverseProxy(
		"http://blogs-service:8080",
		"/api",

)

	mux.Handle("/api/blogs", blogsProxy)
	mux.Handle("/api/blogs/", blogsProxy)

	// TOUR SERVICE
	toursProxy := newReverseProxy(
		"http://tour-service:8083",
		"",
	)

	mux.HandleFunc("/api/tours/", func(w http.ResponseWriter, r *http.Request) {

		if strings.HasSuffix(r.URL.Path, "/publish") && (r.Method == http.MethodPut || r.Method == http.MethodOptions) {
			publishTourHandler(w, r)
			return
		}

		if strings.HasSuffix(r.URL.Path, "/archive") && (r.Method == http.MethodPut || r.Method == http.MethodOptions) {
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
		if strings.HasPrefix(r.URL.Path, "/api/purchase/cart/") && r.Method == http.MethodPost {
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

	keyPointsProxy := newReverseProxy(
		"http://tour-service:8083",
		"",
	)

	mux.Handle("/api/key-points", keyPointsProxy)
	mux.Handle("/api/key-points/", keyPointsProxy)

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

	err := http.ListenAndServe(
	":8000",
	corsMiddleware(loggingMiddleware(mux)),
)

	if err != nil {
		log.Fatal(err)
	}


	
}
