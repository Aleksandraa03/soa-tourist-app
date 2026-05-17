package service

import (
	"api_service/internal/model"
	"errors"
	"strings"
	"time"

	"github.com/google/uuid"
)

func (service *BlogService) CreateComment(comment *model.Comment) error {
	if strings.TrimSpace(comment.Text) == "" {
		return errors.New("comment text is required")
	}

	blog, err := service.BlogRepository.GetByID(comment.BlogID)
	if err != nil {
		return errors.New("blog not found")
	}

	if !service.CanComment(comment.AuthorID, blog) {
		return errors.New("user can comment only on blogs of followed users")
	}

	comment.UpdatedAt = time.Now()
	return service.BlogRepository.CreateComment(comment)
}

func (service *BlogService) GetCommentsByBlogID(blogID uuid.UUID) ([]model.Comment, error) {
	return service.BlogRepository.GetCommentsByBlogID(blogID)
}