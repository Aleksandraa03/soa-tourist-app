package handler

import (
	"api_service/internal/model"
	"api_service/internal/service"
	"encoding/json"
	"net/http"

	"github.com/google/uuid"
	"github.com/gorilla/mux"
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

	// CreateBlog method now internally uses SAGA logic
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
	viewerIDValue := req.URL.Query().Get("userId")
	allParam := req.URL.Query().Get("all")

	// Ako je all=true ili nema userId, vrati sve blogove
	if allParam == "true" || viewerIDValue == "" {
		blogs, err := handler.BlogService.BlogRepository.GetAllBlogs()
		if err != nil {
			println("Error while getting all blogs")
			writer.Header().Set("Content-Type", "application/json")
			writer.WriteHeader(http.StatusInternalServerError)
			json.NewEncoder(writer).Encode(map[string]string{"error": err.Error()})
			return
		}

		writer.Header().Set("Content-Type", "application/json")
		writer.WriteHeader(http.StatusOK)
		json.NewEncoder(writer).Encode(blogs)
		return
	}

	// Inače, filtriraj samo blogove onih što se prate
	if viewerIDValue == "" {
		writer.WriteHeader(http.StatusBadRequest)
		json.NewEncoder(writer).Encode(map[string]string{"error": "userId query parameter is required or use ?all=true"})
		return
	}

	blogs, err := handler.BlogService.GetAllBlogs(viewerIDValue)
	if err != nil {
		println("Error while getting blogs")
		writer.Header().Set("Content-Type", "application/json")
		writer.WriteHeader(http.StatusInternalServerError)
		json.NewEncoder(writer).Encode(map[string]string{"error": err.Error()})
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

func (handler *BlogHandler) GetByID(writer http.ResponseWriter, req *http.Request) {
	vars := mux.Vars(req)
	blogID, err := uuid.Parse(vars["blogId"])
	if err != nil {
		writer.WriteHeader(http.StatusBadRequest)
		return
	}

	viewerIDValue := req.URL.Query().Get("userId")
	if viewerIDValue == "" {
		writer.WriteHeader(http.StatusBadRequest)
		json.NewEncoder(writer).Encode(map[string]string{"error": "userId query parameter is required"})
		return
	}

	blog, err := handler.BlogService.GetByID(blogID)
	if err != nil {
		writer.WriteHeader(http.StatusNotFound)
		json.NewEncoder(writer).Encode(map[string]string{"error": "blog not found"})
		return
	}

	if !handler.BlogService.CanViewBlog(viewerIDValue, blog) {
		writer.WriteHeader(http.StatusForbidden)
		json.NewEncoder(writer).Encode(map[string]string{"error": "user can read only blogs of followed users"})
		return
	}

	writer.Header().Set("Content-Type", "application/json")
	writer.WriteHeader(http.StatusOK)
	json.NewEncoder(writer).Encode(blog)
}
