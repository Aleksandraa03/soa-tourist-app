package model

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type Comment struct {
	ID         uuid.UUID `json:"id" gorm:"type:uuid;primaryKey"`
	BlogID     uuid.UUID `json:"blogId" gorm:"type:uuid;not null"`
	AuthorID   string    `json:"authorId" gorm:"type:varchar(64);not null;index"`
	AuthorName string    `json:"authorName" gorm:"not null;type:varchar(255)"`
	Text       string    `json:"text" gorm:"not null;type:text"`
	CreatedAt  time.Time `json:"createdAt"`
	UpdatedAt  time.Time `json:"updatedAt"`
}

func (comment *Comment) BeforeCreate(tx *gorm.DB) error {
	comment.ID = uuid.New()
	comment.CreatedAt = time.Now()
	comment.UpdatedAt = time.Now()
	return nil
}