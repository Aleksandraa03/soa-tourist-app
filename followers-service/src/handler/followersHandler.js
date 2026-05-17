const express = require('express');

class FollowersHandler {
  constructor(service) {
    this.service = service;

    this.upsertUser = this.upsertUser.bind(this);
    this.follow = this.follow.bind(this);
    this.unfollow = this.unfollow.bind(this);
    this.getFollowing = this.getFollowing.bind(this);
    this.getFollowers = this.getFollowers.bind(this);
    this.getRecommendations = this.getRecommendations.bind(this);
    this.checkRelation = this.checkRelation.bind(this);
    this.canReadBlog = this.canReadBlog.bind(this);
    this.canComment = this.canComment.bind(this);
    this.getUserById = this.getUserById.bind(this);
  }

  async upsertUser(req, res, next) {
    try {
      const result = await this.service.upsertUser(req.body || {});
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async follow(req, res, next) {
    try {
      const result = await this.service.followUser(req.body || {});
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  async unfollow(req, res, next) {
    try {
      const result = await this.service.unfollowUser(req.body || {});
      res.status(200).json({ removed: result });
    } catch (error) {
      next(error);
    }
  }

  async getFollowing(req, res, next) {
    try {
      const result = await this.service.listFollowing(req.params.userId);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async getFollowers(req, res, next) {
    try {
      const result = await this.service.listFollowers(req.params.userId);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async getRecommendations(req, res, next) {
    try {
      const limit = req.query.limit ? Number(req.query.limit) : 10;
      const result = await this.service.getRecommendations(req.params.userId, limit);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async checkRelation(req, res, next) {
    try {
      const allowed = await this.service.isFollowing(req.params.userId, req.params.targetId);
      res.status(200).json({
        userId: String(req.params.userId),
        targetId: String(req.params.targetId),
        isFollowing: allowed,
      });
    } catch (error) {
      next(error);
    }
  }

  async canReadBlog(req, res, next) {
    try {
      const allowed = await this.service.canReadBlog(req.params.userId, req.params.authorId);
      res.status(200).json({
        userId: String(req.params.userId),
        authorId: String(req.params.authorId),
        allowed,
      });
    } catch (error) {
      next(error);
    }
  }

  async canComment(req, res, next) {
    try {
      const allowed = await this.service.canComment(req.params.userId, req.params.authorId);
      res.status(200).json({
        userId: String(req.params.userId),
        authorId: String(req.params.authorId),
        allowed,
      });
    } catch (error) {
      next(error);
    }
  }

  async getUserById(req, res, next) {
    try {
      const result = await this.service.getUserById(req.params.userId);
      if (!result) {
        res.status(404).json({ error: 'User not found' });
        return;
      }

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
}

function createFollowersRouter(service) {
  const handler = new FollowersHandler(service);
  const router = express.Router();

  router.get('/health', (req, res) => {
    res.json({ status: 'ok', service: 'followers-service' });
  });
  router.post('/users', handler.upsertUser);
  router.get('/users/:userId', handler.getUserById);
  router.post('/follow', handler.follow);
  router.post('/unfollow', handler.unfollow);
  router.get('/:userId/following', handler.getFollowing);
  router.get('/:userId/followers', handler.getFollowers);
  router.get('/:userId/recommendations', handler.getRecommendations);
  router.get('/:userId/is-following/:targetId', handler.checkRelation);
  router.get('/:userId/can-read/:authorId', handler.canReadBlog);
  router.get('/:userId/can-comment/:authorId', handler.canComment);

  return router;
}

module.exports = { FollowersHandler, createFollowersRouter };