package model

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type BlogStatus string

const (
	BlogStatusPending   BlogStatus = "PENDING"
	BlogStatusPublished BlogStatus = "PUBLISHED"
	BlogStatusFailed    BlogStatus = "FAILED"
)

type Blog struct {
	ID          uuid.UUID   `json:"id" gorm:"type:uuid;primaryKey"`
	AuthorID    string      `json:"authorId" gorm:"type:varchar(64);not null;index"`
	Title       string      `json:"title" gorm:"not null;type:varchar(255)"`
	Description string      `json:"description" gorm:"not null;type:text"`
	Status      BlogStatus  `json:"status" gorm:"type:varchar(20);not null;default:'PENDING'"`
	CreatedAt   time.Time   `json:"createdAt"`
	Images      []BlogImage `json:"images,omitempty" gorm:"foreignKey:BlogID;constraint:OnDelete:CASCADE;"`
	Comments    []Comment   `json:"comments,omitempty" gorm:"foreignKey:BlogID;constraint:OnDelete:CASCADE;"`
}

func (blog *Blog) BeforeCreate(tx *gorm.DB) error {
	blog.ID = uuid.New()
	blog.CreatedAt = time.Now()
	return nil
}

type BlogImage struct {
	ID     uuid.UUID `json:"id" gorm:"type:uuid;primaryKey"`
	BlogID uuid.UUID `json:"blogId" gorm:"type:uuid;not null"`
	Path   string    `json:"path" gorm:"not null;type:text"`
}

func (image *BlogImage) BeforeCreate(tx *gorm.DB) error {
	image.ID = uuid.New()
	return nil
}
