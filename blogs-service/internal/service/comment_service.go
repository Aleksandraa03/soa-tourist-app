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

	if strings.TrimSpace(comment.AuthorID) == "" {
		return errors.New("author id is required")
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

func (service *BlogService) GetCommentsByBlogID(viewerID string, blogID uuid.UUID) ([]model.Comment, error) {
	blog, err := service.BlogRepository.GetByID(blogID)
	if err != nil {
		return nil, errors.New("blog not found")
	}

	if !service.CanViewBlog(viewerID, blog) {
		return nil, errors.New("user can read only blogs of followed users")
	}

	return service.BlogRepository.GetCommentsByBlogID(blogID)
}