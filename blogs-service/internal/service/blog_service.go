package service

import (
	"api_service/internal/model"
	"api_service/internal/repo"
	"errors"
	"strings"

	"github.com/google/uuid"
)

type BlogService struct {
	BlogRepository *repo.BlogRepository
}

func (service *BlogService) CreateBlog(blog *model.Blog) error {
	if strings.TrimSpace(blog.Title) == "" {
		return errors.New("blog title is required")
	}

	if strings.TrimSpace(blog.Description) == "" {
		return errors.New("blog description is required")
	}

	return service.BlogRepository.CreateBlog(blog)
}

func (service *BlogService) GetAllBlogs() ([]model.Blog, error) {
	return service.BlogRepository.GetAllBlogs()
}

func (service *BlogService) GetByID(id uuid.UUID) (*model.Blog, error) {
	return service.BlogRepository.GetByID(id)
}
