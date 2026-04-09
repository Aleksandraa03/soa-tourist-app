package repo

import (
	"api_service/internal/model"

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
