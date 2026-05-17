package service

import (
	"api_service/internal/model"
	"api_service/internal/repo"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"strings"
	"time"

	"github.com/google/uuid"
)

type BlogService struct {
	BlogRepository *repo.BlogRepository
	FollowersBaseURL string
}

func (service *BlogService) CreateBlog(blog *model.Blog) error {
	if blog.AuthorID == uuid.Nil {
		return errors.New("author id is required")
	}

	if strings.TrimSpace(blog.Title) == "" {
		return errors.New("blog title is required")
	}

	if strings.TrimSpace(blog.Description) == "" {
		return errors.New("blog description is required")
	}

	return service.BlogRepository.CreateBlog(blog)
}

func (service *BlogService) GetAllBlogs(viewerID uuid.UUID) ([]model.Blog, error) {
	if viewerID == uuid.Nil {
		return nil, errors.New("viewer id is required")
	}

	authorIDs, err := service.getFollowingAuthorIDs(viewerID)
	if err != nil {
		return nil, err
	}

	return service.BlogRepository.GetBlogsByAuthorIDs(authorIDs)
}

func (service *BlogService) GetByID(id uuid.UUID) (*model.Blog, error) {
	return service.BlogRepository.GetByID(id)
}

func (service *BlogService) CanViewBlog(viewerID uuid.UUID, blog *model.Blog) bool {
	if viewerID == uuid.Nil || blog == nil || blog.AuthorID == uuid.Nil {
		return false
	}

	allowed, err := service.isFollowing(viewerID, blog.AuthorID)
	if err != nil {
		return false
	}

	return allowed
}

func (service *BlogService) CanComment(viewerID uuid.UUID, blog *model.Blog) bool {
	return service.CanViewBlog(viewerID, blog)
}

func (service *BlogService) getFollowingAuthorIDs(viewerID uuid.UUID) ([]uuid.UUID, error) {
	type followingResponse struct {
		User struct {
			ID string `json:"id"`
		} `json:"user"`
	}

	baseURL := strings.TrimRight(service.FollowersBaseURL, "/")
	if baseURL == "" {
		return nil, errors.New("followers service url is required")
	}

	client := &http.Client{Timeout: 5 * time.Second}
	url := fmt.Sprintf("%s/api/followers/%s/following", baseURL, viewerID.String())
	response, err := client.Get(url)
	if err != nil {
		return nil, err
	}
	defer response.Body.Close()

	if response.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("followers service returned status %d", response.StatusCode)
	}

	var payload []followingResponse
	if err := json.NewDecoder(response.Body).Decode(&payload); err != nil {
		return nil, err
	}

	authorIDs := make([]uuid.UUID, 0, len(payload))
	for _, item := range payload {
		if item.User.ID == "" {
			continue
		}

		authorID, parseErr := uuid.Parse(item.User.ID)
		if parseErr != nil {
			continue
		}

		authorIDs = append(authorIDs, authorID)
	}

	return authorIDs, nil
}

func (service *BlogService) isFollowing(viewerID, authorID uuid.UUID) (bool, error) {
	baseURL := strings.TrimRight(service.FollowersBaseURL, "/")
	if baseURL == "" {
		return false, errors.New("followers service url is required")
	}

	client := &http.Client{Timeout: 5 * time.Second}
	url := fmt.Sprintf("%s/api/followers/%s/is-following/%s", baseURL, viewerID.String(), authorID.String())
	response, err := client.Get(url)
	if err != nil {
		return false, err
	}
	defer response.Body.Close()

	if response.StatusCode != http.StatusOK {
		return false, fmt.Errorf("followers service returned status %d", response.StatusCode)
	}

	var payload struct {
		IsFollowing bool `json:"isFollowing"`
	}

	if err := json.NewDecoder(response.Body).Decode(&payload); err != nil {
		return false, err
	}

	return payload.IsFollowing, nil
}
