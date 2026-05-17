package main

import (
	"api_service/internal/handler"
	"api_service/internal/model"
	"api_service/internal/repo"
	"api_service/internal/service"
	"fmt"
	"log"
	"net/http"
	"os"

	"github.com/gorilla/mux"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

func getEnv(key, fallback string) string {
	val := os.Getenv(key)
	if val == "" {
		return fallback
	}
	return val
}

func initDB() *gorm.DB {
	host := getEnv("DB_HOST", "localhost")
	user := getEnv("DB_USER", "postgres")
	password := getEnv("DB_PASSWORD", "root")
	dbname := getEnv("DB_NAME", "blogs_db")
	port := getEnv("DB_PORT", "5432")

	connectionStr := fmt.Sprintf(
		"host=%s user=%s password=%s dbname=%s port=%s sslmode=disable",
		host, user, password, dbname, port,
	)

	database, err := gorm.Open(postgres.Open(connectionStr), &gorm.Config{})
	if err != nil {
		println("Error while connecting to database")
		println(err.Error())
		return nil
	}

	err = database.AutoMigrate(&model.Blog{}, &model.BlogImage{}, &model.BlogLike{}, &model.Comment{})
	if err != nil {
		println("Error while migrating database")
		println(err.Error())
		return nil
	}

	return database
}

func startServer(handler *handler.BlogHandler, commentHandler *handler.CommentHandler) {
	router := mux.NewRouter().StrictSlash(true)

	router.HandleFunc("/blogs", handler.GetAll).Methods("GET")
	router.HandleFunc("/blogs/{blogId}", handler.GetByID).Methods("GET")
	router.HandleFunc("/blogs", handler.Create).Methods("POST")
	router.HandleFunc("/blogs/like", handler.ToggleLike).Methods("POST")
	router.HandleFunc("/blogs/{blogId}/comments", commentHandler.CreateComment).Methods("POST")
	router.HandleFunc("/blogs/{blogId}/comments", commentHandler.GetComments).Methods("GET")
	router.Use(corsMiddleware)

	router.PathPrefix("/").Handler(http.FileServer(http.Dir("./static")))

	println("Blog Server starting")
	port := getEnv("APP_PORT", "8080")
	log.Fatal(http.ListenAndServe(":"+port, router))
}

func corsMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "http://localhost:4200")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")

		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusOK)
			return
		}

		next.ServeHTTP(w, r)
	})
}

func main() {
	database := initDB()
	if database == nil {
		println("FAILED TO CONNECT TO DB")
		return
	}
	blogLikeRepo := &repo.BlogLikeRepository{DatabaseConnection: database}
	blogLikeService := &service.BlogLikeService{BlogLikeRepository: blogLikeRepo}

	blogRepo := &repo.BlogRepository{DatabaseConnection: database}
	blogService := &service.BlogService{BlogRepository: blogRepo, FollowersBaseURL: getEnv("FOLLOWERS_SERVICE_URL", "http://localhost:3004")}

	blogHandler := &handler.BlogHandler{BlogService: blogService, BlogLikeService: blogLikeService}
	commentHandler := &handler.CommentHandler{BlogService: blogService}

	startServer(blogHandler, commentHandler)
}
