package service

import (
	"api_service/internal/model"
	"api_service/internal/repo"
)

type BlogLikeService struct {
	BlogLikeRepository *repo.BlogLikeRepository
}

func (service *BlogLikeService) ToggleLike(like *model.BlogLike) (bool, error) {
	exists, err := service.BlogLikeRepository.Exists(like)

	if err != nil {
		return false, err
	}

	if exists {
		if err := service.BlogLikeRepository.RemoveLike(like); err != nil {
			return false, err
		}
		return false, nil
	}

	if err := service.BlogLikeRepository.CreateLike(like); err != nil {
		return false, err
	}
	return true, nil
}
