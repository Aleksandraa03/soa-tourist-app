package service

import (
	"api_service/internal/model"
	"api_service/internal/repo"
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"strings"
	"time"

	"github.com/google/uuid"
)

type BlogService struct {
	BlogRepository   *repo.BlogRepository
	FollowersBaseURL string
}

/*
Updated CreateBlog method to use SAGA method
*/
func (service *BlogService) CreateBlog(blog *model.Blog) error {
	return service.CreateBlogSaga(blog)
}

func (service *BlogService) GetAllBlogs(viewerID string) ([]model.Blog, error) {
	if strings.TrimSpace(viewerID) == "" {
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

func (service *BlogService) CanViewBlog(viewerID string, blog *model.Blog) bool {
	if strings.TrimSpace(viewerID) == "" || blog == nil || strings.TrimSpace(blog.AuthorID) == "" {
		return false
	}

	if blog.AuthorID == viewerID {
		return true
	}

	allowed, err := service.isFollowing(viewerID, blog.AuthorID)
	if err != nil {
		return false
	}

	return allowed
}

func (service *BlogService) CanComment(viewerID string, blog *model.Blog) bool {
	return service.CanViewBlog(viewerID, blog)
}

func (service *BlogService) getFollowingAuthorIDs(viewerID string) ([]string, error) {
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
	url := fmt.Sprintf("%s/api/followers/%s/following", baseURL, viewerID)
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

	authorIDs := make([]string, 0, len(payload))
	for _, item := range payload {
		if item.User.ID == "" {
			continue
		}

		authorIDs = append(authorIDs, item.User.ID)
	}

	return authorIDs, nil
}

func (service *BlogService) isFollowing(viewerID, authorID string) (bool, error) {
	baseURL := strings.TrimRight(service.FollowersBaseURL, "/")
	if baseURL == "" {
		return false, errors.New("followers service url is required")
	}

	client := &http.Client{Timeout: 5 * time.Second}
	url := fmt.Sprintf("%s/api/followers/%s/is-following/%s", baseURL, viewerID, authorID)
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

/*
SAGA method
*/
func (service *BlogService) CreateBlogSaga(blog *model.Blog) error {
	if strings.TrimSpace(blog.AuthorID) == "" {
		return errors.New("author id is required")
	}

	if strings.TrimSpace(blog.Title) == "" {
		return errors.New("blog title is required")
	}

	if strings.TrimSpace(blog.Description) == "" {
		return errors.New("blog description is required")
	}

	blog.Status = model.BlogStatusPending

	if err := service.BlogRepository.CreateBlog(blog); err != nil {
		return err
	}

	if err := service.registerAuthorInFollowersService(blog.AuthorID); err != nil {
		_ = service.BlogRepository.UpdateStatus(blog.ID, model.BlogStatusFailed)
		return fmt.Errorf("create blog saga failed: %w", err)
	}

	if err := service.BlogRepository.UpdateStatus(blog.ID, model.BlogStatusPublished); err != nil {
		return err
	}

	blog.Status = model.BlogStatusPublished
	return nil
}

func (service *BlogService) registerAuthorInFollowersService(authorID string) error {
	baseURL := strings.TrimRight(service.FollowersBaseURL, "/")
	if baseURL == "" {
		return errors.New("followers service url is required")
	}

	body := map[string]string{
		"id": authorID,
	}

	payload, err := json.Marshal(body)
	if err != nil {
		return err
	}

	client := &http.Client{Timeout: 5 * time.Second}
	url := fmt.Sprintf("%s/api/followers/users", baseURL)

	response, err := client.Post(url, "application/json", bytes.NewBuffer(payload))
	if err != nil {
		return err
	}
	defer response.Body.Close()

	if response.StatusCode < 200 || response.StatusCode >= 300 {
		return fmt.Errorf("followers service returned status %d", response.StatusCode)
	}

	return nil
}
