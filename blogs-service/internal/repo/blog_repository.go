package repo

import (
	"api_service/internal/model"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type BlogRepository struct {
	DatabaseConnection *gorm.DB
}

func (repo *BlogRepository) CreateBlog(blog *model.Blog) error {
	dbResult := repo.DatabaseConnection.Create(blog)
	if dbResult.Error != nil {
		return dbResult.Error
	}

	println("Rows affected: ", dbResult.RowsAffected)
	return nil
}

/*
GetAllBlogs now gets only published blogs
*/
func (repo *BlogRepository) GetAllBlogs() ([]model.Blog, error) {
	var blogs []model.Blog

	result := repo.DatabaseConnection.
		Preload("Images").
		Where("status = ?", model.BlogStatusPublished).
		Order("created_at desc").
		Find(&blogs)

	return blogs, result.Error
}

/*
GetBlogsByAuthorIDs now gets only published blogs for an author
*/
func (repo *BlogRepository) GetBlogsByAuthorIDs(authorIDs []string) ([]model.Blog, error) {
	var blogs []model.Blog

	if len(authorIDs) == 0 {
		return blogs, nil
	}

	result := repo.DatabaseConnection.
		Preload("Images").
		Where("author_id IN ? AND status = ?", authorIDs, model.BlogStatusPublished).
		Order("created_at desc").
		Find(&blogs)

	return blogs, result.Error
}

func (repo *BlogRepository) GetByID(id uuid.UUID) (*model.Blog, error) {
	var blog model.Blog

	println("SEARCH ID:", id.String())

	result := repo.DatabaseConnection.
		Preload("Images").
		First(&blog, "id = ?", id.String())

	if result.Error != nil {
		println("GRESKA:", result.Error.Error())
		return nil, result.Error
	}

	println("NASAO BLOG:", blog.Title)

	return &blog, nil
}

func (repo *BlogRepository) UpdateStatus(id uuid.UUID, status model.BlogStatus) error {
	return repo.DatabaseConnection.
		Model(&model.Blog{}).
		Where("id = ?", id).
		Update("status", status).Error
}
