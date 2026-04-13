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

	_, err := service.BlogRepository.GetBlogByID(comment.BlogID)
	if err != nil {
		return errors.New("blog not found")
	}

	comment.UpdatedAt = time.Now()
	return service.BlogRepository.CreateComment(comment)
}

func (service *BlogService) GetCommentsByBlogID(blogID uuid.UUID) ([]model.Comment, error) {
	return service.BlogRepository.GetCommentsByBlogID(blogID)
}