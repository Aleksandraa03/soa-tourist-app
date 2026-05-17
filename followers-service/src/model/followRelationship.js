class FollowRelationship {
  constructor({ followerId, followingId, createdAt = null } = {}) {
    this.followerId = followerId;
    this.followingId = followingId;
    this.createdAt = createdAt;
  }
}

module.exports = FollowRelationship;