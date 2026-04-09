package service

import (
	"api_service/internal/model"
	"api_service/internal/repo"
)

type BlogLikeService struct {
	BlogLikeRepository *repo.BlogLikeRepository
}

func (service *BlogLikeService) ToggleLike(like *model.BlogLike) (bool, error) {
	//exists, err := service.repo.Exists(like)

	if err := service.BlogLikeRepository.CreateLike(like); err != nil {
		return false, err
	}

	return true, nil
}
