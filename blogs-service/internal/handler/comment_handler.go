package handler

import (
	"api_service/internal/model"
	"api_service/internal/service"
	"encoding/json"
	"net/http"

	"github.com/google/uuid"
	"github.com/gorilla/mux"
)

type CommentHandler struct {
	BlogService *service.BlogService
}

func (handler *CommentHandler) CreateComment(writer http.ResponseWriter, req *http.Request) {
	vars := mux.Vars(req)
	blogID, err := uuid.Parse(vars["blogId"])
	if err != nil {
		writer.WriteHeader(http.StatusBadRequest)
		return
	}

	var comment model.Comment
	err = json.NewDecoder(req.Body).Decode(&comment)
	if err != nil {
		println("Error while parsing json")
		writer.WriteHeader(http.StatusBadRequest)
		return
	}

	comment.BlogID = blogID

	err = handler.BlogService.CreateComment(&comment)
	if err != nil {
		println("Error while creating comment")
		writer.Header().Set("Content-Type", "application/json")
		statusCode := http.StatusNotFound
		if err.Error() == "user can comment only on blogs of followed users" {
			statusCode = http.StatusForbidden
		}
		writer.WriteHeader(statusCode)
		json.NewEncoder(writer).Encode(map[string]string{"error": err.Error()})
		return
	}

	writer.Header().Set("Content-Type", "application/json")
	writer.WriteHeader(http.StatusCreated)
	json.NewEncoder(writer).Encode(comment)
}

func (handler *CommentHandler) GetComments(writer http.ResponseWriter, req *http.Request) {
	vars := mux.Vars(req)
	blogID, err := uuid.Parse(vars["blogId"])
	if err != nil {
		writer.WriteHeader(http.StatusBadRequest)
		return
	}

	comments, err := handler.BlogService.GetCommentsByBlogID(blogID)
	if err != nil {
		println("Error while getting comments")
		writer.WriteHeader(http.StatusInternalServerError)
		return
	}

	writer.Header().Set("Content-Type", "application/json")
	writer.WriteHeader(http.StatusOK)
	json.NewEncoder(writer).Encode(comments)
}