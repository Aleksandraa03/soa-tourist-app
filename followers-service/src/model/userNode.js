class UserNode {
  constructor({ id, username = '', fullName = '', avatarUrl = '', createdAt = null, updatedAt = null } = {}) {
    this.id = id;
    this.username = username;
    this.fullName = fullName;
    this.avatarUrl = avatarUrl;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }
}

module.exports = UserNode;