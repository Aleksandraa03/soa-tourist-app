package handler

import (
	"api_service/internal/model"
	"api_service/internal/service"
	"encoding/json"
	"net/http"

	"github.com/google/uuid"
)

type BlogHandler struct {
	BlogService     *service.BlogService
	BlogLikeService *service.BlogLikeService
}

func (handler *BlogHandler) Create(writer http.ResponseWriter, req *http.Request) {
	var blog model.Blog

	err := json.NewDecoder(req.Body).Decode(&blog)
	if err != nil {
		println("Error while parsing json")
		writer.WriteHeader(http.StatusBadRequest)
		return
	}

	err = handler.BlogService.CreateBlog(&blog)
	if err != nil {
		println("Error while creating a new blog")
		writer.WriteHeader(http.StatusExpectationFailed)
		return
	}

	writer.Header().Set("Content-Type", "application/json")
	writer.WriteHeader(http.StatusCreated)
	json.NewEncoder(writer).Encode(blog)
}

func (handler *BlogHandler) GetAll(writer http.ResponseWriter, req *http.Request) {
	blogs, err := handler.BlogService.GetAllBlogs()
	if err != nil {
		println("Error while getting blogs")
		writer.WriteHeader(http.StatusInternalServerError)
		return
	}

	writer.Header().Set("Content-Type", "application/json")
	writer.WriteHeader(http.StatusOK)
	json.NewEncoder(writer).Encode(blogs)
}

func (handler *BlogHandler) ToggleLike(writer http.ResponseWriter, req *http.Request) {
	var like model.BlogLike

	// 1. Parse request body
	err := json.NewDecoder(req.Body).Decode(&like)
	if err != nil {
		http.Error(writer, "Invalid request body", http.StatusBadRequest)
		return
	}

	// 2. Validacija
	if like.BlogID == uuid.Nil || like.UserID == uuid.Nil {
		http.Error(writer, "Missing blogId or userId", http.StatusBadRequest)
		return
	}

	// 3. Toggle like
	isLiked, err := handler.BlogLikeService.ToggleLike(&like)
	if err != nil {
		http.Error(writer, "Error while toggling like", http.StatusInternalServerError)
		return
	}

	// 4. Broj lajkova
	likesCount, err := handler.BlogLikeService.BlogLikeRepository.CountByBlogID(like.BlogID)
	if err != nil {
		http.Error(writer, "Error while counting likes", http.StatusInternalServerError)
		return
	}

	// 5. Blog
	blog, err := handler.BlogService.GetByID(like.BlogID)
	if err != nil {
		http.Error(writer, "Blog not found", http.StatusNotFound)
		return
	}

	// 6. Response DTO
	response := map[string]interface{}{
		"id":          blog.ID,
		"title":       blog.Title,
		"description": blog.Description,
		"likesCount":  likesCount,
		"isLiked":     isLiked,
	}

	// 7. Response
	writer.Header().Set("Content-Type", "application/json")
	writer.WriteHeader(http.StatusOK)
	json.NewEncoder(writer).Encode(response)
}
