package service

import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"strconv"
	"strings"
	"time"

	"api_service/internal/model"
	"api_service/internal/repo"
)

type BlogLikeService struct {
	BlogLikeRepository  *repo.BlogLikeRepository
	BlogRepository      *repo.BlogRepository
	StakeholdersBaseURL string
}

func (service *BlogLikeService) ToggleLikeSaga(like *model.BlogLike) (bool, error) {
	blog, err := service.BlogRepository.GetByID(like.BlogID)
	if err != nil {
		return false, errors.New("blog not found")
	}

	exists, err := service.BlogLikeRepository.Exists(like)
	if err != nil {
		return false, err
	}

	if exists {
		return service.unlikeSaga(like, blog.AuthorID)
	}

	return service.likeSaga(like, blog.AuthorID)
}

func (service *BlogLikeService) likeSaga(like *model.BlogLike, authorID string) (bool, error) {
	if err := service.BlogLikeRepository.CreateLike(like); err != nil {
		return false, err
	}

	if err := service.changeAuthorReputation(authorID, 1); err != nil {
		_ = service.BlogLikeRepository.RemoveLike(like)
		return false, fmt.Errorf("like saga failed, like was compensated: %w", err)
	}

	return true, nil
}

func (service *BlogLikeService) unlikeSaga(like *model.BlogLike, authorID string) (bool, error) {
	if err := service.BlogLikeRepository.RemoveLike(like); err != nil {
		return false, err
	}

	if err := service.changeAuthorReputation(authorID, -1); err != nil {
		_ = service.BlogLikeRepository.CreateLike(like)
		return true, fmt.Errorf("unlike saga failed, like was restored: %w", err)
	}

	return false, nil
}

func (service *BlogLikeService) changeAuthorReputation(authorID string, delta int) error {
	baseURL := strings.TrimRight(service.StakeholdersBaseURL, "/")
	if baseURL == "" {
		return errors.New("stakeholders service url is required")
	}

	authorIDInt, err := strconv.Atoi(authorID)
	if err != nil {
		return fmt.Errorf("invalid author id for stakeholders-service: %s", authorID)
	}

	body := map[string]interface{}{
		"userId": authorIDInt,
		"delta":  delta,
	}

	payload, err := json.Marshal(body)
	if err != nil {
		return err
	}

	client := &http.Client{Timeout: 5 * time.Second}
	url := fmt.Sprintf("%s/stakeholders/profile/reputation", baseURL)

	response, err := client.Post(url, "application/json", bytes.NewBuffer(payload))
	if err != nil {
		return err
	}
	defer response.Body.Close()

	if response.StatusCode < 200 || response.StatusCode >= 300 {
		return fmt.Errorf("stakeholders service returned status %d", response.StatusCode)
	}

	return nil
}
