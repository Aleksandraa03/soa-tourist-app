package grpcserver

import (
	"api_service/internal/model"
	"api_service/internal/service"
	blogpb "api_service/proto/blogpb"
	"context"
	"errors"

	"github.com/google/uuid"
)

type BlogGrpcServer struct {
	blogpb.UnimplementedBlogRpcServiceServer
	BlogService     *service.BlogService
	BlogLikeService *service.BlogLikeService
}

func (s *BlogGrpcServer) CreateBlog(ctx context.Context, req *blogpb.CreateBlogRequest) (*blogpb.CreateBlogResponse, error) {
	if req == nil {
		return nil, errors.New("request is required")
	}

	blog := &model.Blog{
		AuthorID:    req.AuthorId,
		Title:       req.Title,
		Description: req.Description,
		Images:      make([]model.BlogImage, 0),
	}

	for _, image := range req.Images {
		blog.Images = append(blog.Images, model.BlogImage{
			Path: image.Path,
		})
	}

	if err := s.BlogService.CreateBlogSaga(blog); err != nil {
		return nil, err
	}

	imageResponses := make([]*blogpb.BlogImageResponse, 0, len(blog.Images))
	for _, image := range blog.Images {
		imageResponses = append(imageResponses, &blogpb.BlogImageResponse{
			Id:     image.ID.String(),
			BlogId: image.BlogID.String(),
			Path:   image.Path,
		})
	}

	return &blogpb.CreateBlogResponse{
		Id:          blog.ID.String(),
		AuthorId:    blog.AuthorID,
		Title:       blog.Title,
		Description: blog.Description,
		CreatedAt:   blog.CreatedAt.Format("2006-01-02T15:04:05Z07:00"),
		Images:      imageResponses,
	}, nil
}

func (s *BlogGrpcServer) ToggleBlogLike(ctx context.Context, req *blogpb.ToggleBlogLikeRequest) (*blogpb.ToggleBlogLikeResponse, error) {
	if req == nil {
		return nil, errors.New("request is required")
	}

	blogID, err := uuid.Parse(req.BlogId)
	if err != nil {
		return nil, errors.New("invalid blog id")
	}

	userID, err := uuid.Parse(req.UserId)
	if err != nil {
		return nil, errors.New("invalid user id")
	}

	like := &model.BlogLike{
		BlogID: blogID,
		UserID: userID,
	}

	isLiked, err := s.BlogLikeService.ToggleLike(like)
	if err != nil {
		return nil, err
	}

	likesCount, err := s.BlogLikeService.BlogLikeRepository.CountByBlogID(blogID)
	if err != nil {
		return nil, err
	}

	return &blogpb.ToggleBlogLikeResponse{
		BlogId:     blogID.String(),
		UserId:     userID.String(),
		IsLiked:    isLiked,
		LikesCount: likesCount,
	}, nil
}
