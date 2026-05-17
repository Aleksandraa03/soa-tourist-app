class FollowersService {
  constructor(repository) {
    this.repository = repository;
  }

  async upsertUser(payload) {
    const user = this._normalizeUserPayload(payload);
    return this.repository.upsertUser(user);
  }

  async followUser(payload) {
    const followerId = this._requireId(payload.followerId, 'followerId');
    const followingId = this._requireId(payload.followingId, 'followingId');

    if (followerId === followingId) {
      throw this._badRequest('A user cannot follow themselves');
    }

    return this.repository.followUser(followerId, followingId);
  }

  async unfollowUser(payload) {
    const followerId = this._requireId(payload.followerId, 'followerId');
    const followingId = this._requireId(payload.followingId, 'followingId');

    return this.repository.unfollowUser(followerId, followingId);
  }

  async listFollowing(userId) {
    return this.repository.getFollowing(this._requireId(userId, 'userId'));
  }

  async listFollowers(userId) {
    return this.repository.getFollowers(this._requireId(userId, 'userId'));
  }

  async getRecommendations(userId, limit = 10) {
    return this.repository.getRecommendations(this._requireId(userId, 'userId'), limit);
  }

  async canReadBlog(userId, authorId) {
    return this.repository.isFollowing(this._requireId(userId, 'userId'), this._requireId(authorId, 'authorId'));
  }

  async canComment(userId, authorId) {
    return this.canReadBlog(userId, authorId);
  }

  async isFollowing(followerId, followingId) {
    return this.repository.isFollowing(this._requireId(followerId, 'followerId'), this._requireId(followingId, 'followingId'));
  }

  async getUserById(userId) {
    return this.repository.getUserById(this._requireId(userId, 'userId'));
  }

  _normalizeUserPayload(payload = {}) {
    return {
      id: this._requireId(payload.id, 'id'),
      username: typeof payload.username === 'string' ? payload.username.trim() : '',
      fullName: typeof payload.fullName === 'string' ? payload.fullName.trim() : '',
      avatarUrl: typeof payload.avatarUrl === 'string' ? payload.avatarUrl.trim() : '',
    };
  }

  _requireId(value, fieldName) {
    const normalized = value === null || value === undefined ? '' : String(value).trim();

    if (normalized === '') {
      throw this._badRequest(`${fieldName} is required`);
    }

    return normalized;
  }

  _badRequest(message) {
    const error = new Error(message);
    error.statusCode = 400;
    return error;
  }
}

module.exports = FollowersService;