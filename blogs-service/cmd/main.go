package main

import (
	"api_service/internal/handler"
	"api_service/internal/model"
	"api_service/internal/repo"
	"api_service/internal/service"
	"log"
	"net/http"

	"github.com/gorilla/mux"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

func initDB() *gorm.DB {
	connectionStr := "host=localhost user=postgres password=root dbname=blogs_db port=5432 sslmode=disable TimeZone=Europe/Belgrade"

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

	router.HandleFunc("/blogs", handler.Create).Methods("POST")
	router.HandleFunc("/blogs/like", handler.ToggleLike).Methods("POST")
	router.HandleFunc("/blogs/{blogId}/comments", commentHandler.CreateComment).Methods("POST")
	router.HandleFunc("/blogs/{blogId}/comments", commentHandler.GetComments).Methods("GET")

	router.PathPrefix("/").Handler(http.FileServer(http.Dir("./static")))

	println("Blog Server starting")
	log.Fatal(http.ListenAndServe(":8080", router))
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
	blogService := &service.BlogService{BlogRepository: blogRepo}

	blogHandler := &handler.BlogHandler{BlogService: blogService, BlogLikeService: blogLikeService}
	commentHandler := &handler.CommentHandler{BlogService: blogService}

	startServer(blogHandler, commentHandler)
}
