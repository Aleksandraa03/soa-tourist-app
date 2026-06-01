package model

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type BlogLike struct {
	ID        uuid.UUID `json:"id" gorm:"type:uuid;primaryKey"`
	BlogID    uuid.UUID `json:"blogId" gorm:"type:uuid;not null;uniqueIndex:idx_blog_user_like"`
	UserID    string    `json:"userId" gorm:"type:varchar(64);not null;uniqueIndex:idx_blog_user_like"`
	CreatedAt time.Time `json:"createdAt"`
}

func (blogLike *BlogLike) BeforeCreate(tx *gorm.DB) error {
	blogLike.ID = uuid.New()
	blogLike.CreatedAt = time.Now()
	return nil
}
