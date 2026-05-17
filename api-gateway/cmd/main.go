package main

import (
	"log"
	"net/http"
	"net/http/httputil"
	"net/url"
	"strings"
)

func newReverseProxy(target string, prefixToRemove string) http.Handler {
	targetURL, err := url.Parse(target)
	if err != nil {
		log.Fatal(err)
	}

	return &httputil.ReverseProxy{
		Rewrite: func(proxyRequest *httputil.ProxyRequest) {
			proxyRequest.SetURL(targetURL)

			proxyRequest.Out.URL.Path = strings.TrimPrefix(
				proxyRequest.In.URL.Path,
				prefixToRemove,
			)

			if proxyRequest.Out.URL.Path == "" {
				proxyRequest.Out.URL.Path = "/"
			}

			proxyRequest.Out.Host = targetURL.Host
		},
	}
}

func main() {
	mux := http.NewServeMux()

	blogsProxy := newReverseProxy(
		"http://blogs-service:8080",
		"/api",
	)

	toursProxy := newReverseProxy(
		"http://tour-service:8083",
		"",
	)

	keyPointsProxy := newReverseProxy(
		"http://tour-service:8083",
		"",
	)

	authProxy := newReverseProxy(
		"http://stakeholders-service:8080",
		"",
	)

	usersProxy := newReverseProxy(
		"http://stakeholders-service:8080",
		"",
	)

	profileProxy := newReverseProxy(
		"http://stakeholders-service:8080",
		"",
	)

	mux.Handle("/api/blogs", blogsProxy)
	mux.Handle("/api/blogs/", blogsProxy)

	mux.Handle("/api/tours", toursProxy)
	mux.Handle("/api/tours/", toursProxy)

	mux.Handle("/api/key-points", keyPointsProxy)
	mux.Handle("/api/key-points/", keyPointsProxy)

	mux.Handle("/api/auth", authProxy)
	mux.Handle("/api/auth/", authProxy)

	mux.Handle("/api/users", usersProxy)
	mux.Handle("/api/users/", usersProxy)

	mux.Handle("/stakeholders/profile", profileProxy)
	mux.Handle("/stakeholders/profile/", profileProxy)

	mux.HandleFunc("/health", func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
		w.Write([]byte("API Gateway is running"))
	})

	log.Println("API Gateway running on port 8000")

	err := http.ListenAndServe(":8000", mux)
	if err != nil {
		log.Fatal(err)
	}
}
