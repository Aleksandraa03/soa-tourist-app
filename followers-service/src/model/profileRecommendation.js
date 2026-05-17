class ProfileRecommendation {
  constructor({ user, mutualConnections = 0, mutualConnectionIds = [] } = {}) {
    this.user = user;
    this.mutualConnections = mutualConnections;
    this.mutualConnectionIds = mutualConnectionIds;
  }
}

module.exports = ProfileRecommendation;