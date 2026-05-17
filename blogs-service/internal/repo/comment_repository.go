package repo

import (
	"api_service/internal/model"

	"github.com/google/uuid"
)

func (repo *BlogRepository) CreateComment(comment *model.Comment) error {
	dbResult := repo.DatabaseConnection.Create(comment)
	if dbResult.Error != nil {
		return dbResult.Error
	}

	println("Rows affected: ", dbResult.RowsAffected)
	return nil
}

func (repo *BlogRepository) GetCommentsByBlogID(blogID uuid.UUID) ([]model.Comment, error) {
	var comments []model.Comment
	dbResult := repo.DatabaseConnection.Where("blog_id = ?", blogID).Find(&comments)
	if dbResult.Error != nil {
		return nil, dbResult.Error
	}

	return comments, nil
}