package handler

import (
	"api_service/internal/model"
	"api_service/internal/service"
	"encoding/json"
	"net/http"
	"strings"

	"github.com/google/uuid"
	"github.com/gorilla/mux"
)

type BlogHandler struct {
	BlogService     *service.BlogService
	BlogLikeService *service.BlogLikeService
}

type BlogResponse struct {
	ID          uuid.UUID         `json:"id"`
	AuthorID    string            `json:"authorId"`
	Title       string            `json:"title"`
	Description string            `json:"description"`
	CreatedAt   interface{}       `json:"createdAt"`
	Images      []model.BlogImage `json:"images,omitempty"`
	LikesCount  int64             `json:"likesCount"`
	IsLiked     bool              `json:"isLiked"`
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

	blogs, err := handler.BlogService.GetAllBlogs()
	if err != nil {
		writer.WriteHeader(http.StatusInternalServerError)
		json.NewEncoder(writer).Encode(map[string]string{
			"error": "failed to load blogs",
		})
		return
	}

	response := make([]BlogResponse, 0, len(blogs))

	for _, blog := range blogs {
		likesCount, err := handler.BlogLikeService.BlogLikeRepository.CountByBlogID(blog.ID)
		if err != nil {
			writer.WriteHeader(http.StatusInternalServerError)
			json.NewEncoder(writer).Encode(map[string]string{
				"error": "failed to count likes",
			})
			return
		}

		isLiked := false

		if strings.TrimSpace(viewerIDValue) != "" {
			isLiked, err = handler.BlogLikeService.BlogLikeRepository.Exists(&model.BlogLike{
				BlogID: blog.ID,
				UserID: viewerIDValue,
			})
			if err != nil {
				writer.WriteHeader(http.StatusInternalServerError)
				json.NewEncoder(writer).Encode(map[string]string{
					"error": "failed to check like status",
				})
				return
			}
		}

		response = append(response, BlogResponse{
			ID:          blog.ID,
			AuthorID:    blog.AuthorID,
			Title:       blog.Title,
			Description: blog.Description,
			CreatedAt:   blog.CreatedAt,
			Images:      blog.Images,
			LikesCount:  likesCount,
			IsLiked:     isLiked,
		})
	}

	writer.Header().Set("Content-Type", "application/json")
	writer.WriteHeader(http.StatusOK)
	json.NewEncoder(writer).Encode(response)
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
	if like.BlogID == uuid.Nil || strings.TrimSpace(like.UserID) == "" {
		http.Error(writer, "Missing blogId or userId", http.StatusBadRequest)
		return
	}

	// 3. Toggle like
	isLiked, err := handler.BlogLikeService.ToggleLikeSaga(&like)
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
	if strings.TrimSpace(viewerIDValue) == "" {
		writer.WriteHeader(http.StatusBadRequest)
		json.NewEncoder(writer).Encode(map[string]string{
			"error": "userId query parameter is required",
		})
		return
	}

	blog, err := handler.BlogService.GetByID(blogID)
	if err != nil {
		writer.WriteHeader(http.StatusNotFound)
		json.NewEncoder(writer).Encode(map[string]string{
			"error": "blog not found",
		})
		return
	}

	if !handler.BlogService.CanViewBlog(viewerIDValue, blog) {
		writer.WriteHeader(http.StatusForbidden)
		json.NewEncoder(writer).Encode(map[string]string{
			"error": "user can read only blogs of followed users",
		})
		return
	}

	likesCount, err := handler.BlogLikeService.BlogLikeRepository.CountByBlogID(blog.ID)
	if err != nil {
		writer.WriteHeader(http.StatusInternalServerError)
		json.NewEncoder(writer).Encode(map[string]string{
			"error": "failed to count likes",
		})
		return
	}

	isLiked, err := handler.BlogLikeService.BlogLikeRepository.Exists(&model.BlogLike{
		BlogID: blog.ID,
		UserID: viewerIDValue,
	})
	if err != nil {
		writer.WriteHeader(http.StatusInternalServerError)
		json.NewEncoder(writer).Encode(map[string]string{
			"error": "failed to check like status",
		})
		return
	}

	response := BlogResponse{
		ID:          blog.ID,
		AuthorID:    blog.AuthorID,
		Title:       blog.Title,
		Description: blog.Description,
		CreatedAt:   blog.CreatedAt,
		Images:      blog.Images,
		LikesCount:  likesCount,
		IsLiked:     isLiked,
	}

	writer.Header().Set("Content-Type", "application/json")
	writer.WriteHeader(http.StatusOK)
	json.NewEncoder(writer).Encode(response)
}
