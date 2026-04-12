package repo

import (
	"api_service/internal/model"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type BlogLikeRepository struct {
	DatabaseConnection *gorm.DB
}

func (repo *BlogLikeRepository) CreateLike(like *model.BlogLike) error {
	dbResult := repo.DatabaseConnection.Create(like)
	if dbResult.Error != nil {
		return dbResult.Error
	}

	println("Rows affected: ", dbResult.RowsAffected)
	return nil
}

func (repo *BlogLikeRepository) RemoveLike(like *model.BlogLike) error {
	result := repo.DatabaseConnection.
		Where("blog_id = ? AND user_id = ?", like.BlogID, like.UserID).
		Delete(&model.BlogLike{})

	if result.Error != nil {
		return result.Error
	}

	if result.RowsAffected == 0 {
		println("No like found to delete")
	}

	return nil
}

func (repo *BlogLikeRepository) Exists(like *model.BlogLike) (bool, error) {
	var count int64

	err := repo.DatabaseConnection.
		Model(&model.BlogLike{}).
		Where("blog_id = ? AND user_id = ?", like.BlogID, like.UserID).
		Count(&count).Error

	if err != nil {
		return false, err
	}

	return count > 0, nil
}

func (repo *BlogLikeRepository) CountByBlogID(blogID uuid.UUID) (int64, error) {
	var count int64
	err := repo.DatabaseConnection.
		Model(&model.BlogLike{}).
		Where("blog_id = ?", blogID).
		Count(&count).Error

	return count, err
}
