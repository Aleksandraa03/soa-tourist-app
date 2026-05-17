const neo4j = require('neo4j-driver');
const UserNode = require('../model/userNode');
const FollowRelationship = require('../model/followRelationship');
const ProfileRecommendation = require('../model/profileRecommendation');

class FollowersRepository {
  constructor(driver) {
    this.driver = driver;
  }

  async upsertUser(user) {
    const userId = String(user.id);
    const params = { id: userId };
    const setClauses = ['user.updatedAt = datetime()'];

    if (typeof user.username === 'string' && user.username.trim() !== '') {
      params.username = user.username.trim();
      setClauses.push('user.username = $username');
    }

    if (typeof user.fullName === 'string' && user.fullName.trim() !== '') {
      params.fullName = user.fullName.trim();
      setClauses.push('user.fullName = $fullName');
    }

    if (typeof user.avatarUrl === 'string' && user.avatarUrl.trim() !== '') {
      params.avatarUrl = user.avatarUrl.trim();
      setClauses.push('user.avatarUrl = $avatarUrl');
    }

    const query = `
      MERGE (user:User {id: $id})
      ON CREATE SET user.createdAt = datetime()
      SET ${setClauses.join(', ')}
      RETURN user {
        .id,
        .username,
        .fullName,
        .avatarUrl,
        .createdAt,
        .updatedAt
      } AS user
    `;

    const result = await this._write(async (session) => session.run(query, params));
    return this._mapUser(result.records[0]?.get('user'));
  }

  async followUser(followerId, followingId) {
    const query = `
      MERGE (follower:User {id: $followerId})
      ON CREATE SET follower.createdAt = datetime()
      SET follower.updatedAt = datetime()
      MERGE (following:User {id: $followingId})
      ON CREATE SET following.createdAt = datetime()
      SET following.updatedAt = datetime()
      MERGE (follower)-[relation:FOLLOWS]->(following)
      ON CREATE SET relation.createdAt = datetime()
      SET relation.updatedAt = datetime()
      RETURN follower {
        .id,
        .username,
        .fullName,
        .avatarUrl,
        .createdAt,
        .updatedAt
      } AS follower,
      following {
        .id,
        .username,
        .fullName,
        .avatarUrl,
        .createdAt,
        .updatedAt
      } AS following,
      relation.createdAt AS relationCreatedAt
    `;

    const result = await this._write(async (session) => session.run(query, {
      followerId: String(followerId),
      followingId: String(followingId),
    }));

    const record = result.records[0];
    return {
      follower: this._mapUser(record.get('follower')),
      following: this._mapUser(record.get('following')),
      relationship: new FollowRelationship({
        followerId: String(followerId),
        followingId: String(followingId),
        createdAt: this._mapTemporal(record.get('relationCreatedAt')),
      }),
    };
  }

  async unfollowUser(followerId, followingId) {
    const query = `
      MATCH (follower:User {id: $followerId})-[relation:FOLLOWS]->(following:User {id: $followingId})
      WITH relation
      DELETE relation
      RETURN true AS removed
    `;

    const result = await this._write(async (session) => session.run(query, {
      followerId: String(followerId),
      followingId: String(followingId),
    }));

    return result.records.length > 0;
  }

  async isFollowing(followerId, followingId) {
    const query = `
      MATCH (follower:User {id: $followerId})-[relation:FOLLOWS]->(following:User {id: $followingId})
      RETURN count(relation) > 0 AS isFollowing
    `;

    const result = await this._read(async (session) => session.run(query, {
      followerId: String(followerId),
      followingId: String(followingId),
    }));

    return result.records[0]?.get('isFollowing') === true;
  }

  async getFollowing(userId) {
    const query = `
      MATCH (user:User {id: $userId})-[relation:FOLLOWS]->(following:User)
      RETURN following {
        .id,
        .username,
        .fullName,
        .avatarUrl,
        .createdAt,
        .updatedAt
      } AS user,
      relation.createdAt AS followedAt
      ORDER BY following.username, following.id
    `;

    const result = await this._read(async (session) => session.run(query, {
      userId: String(userId),
    }));

    return result.records.map((record) => ({
      user: this._mapUser(record.get('user')),
      followedAt: this._mapTemporal(record.get('followedAt')),
    }));
  }

  async getFollowers(userId) {
    const query = `
      MATCH (user:User {id: $userId})<-[relation:FOLLOWS]-(follower:User)
      RETURN follower {
        .id,
        .username,
        .fullName,
        .avatarUrl,
        .createdAt,
        .updatedAt
      } AS user,
      relation.createdAt AS followedAt
      ORDER BY follower.username, follower.id
    `;

    const result = await this._read(async (session) => session.run(query, {
      userId: String(userId),
    }));

    return result.records.map((record) => ({
      user: this._mapUser(record.get('user')),
      followedAt: this._mapTemporal(record.get('followedAt')),
    }));
  }

  async getRecommendations(userId, limit = 10) {
    const query = `
      MATCH (me:User {id: $userId})-[:FOLLOWS]->(friend:User)-[:FOLLOWS]->(candidate:User)
      WHERE candidate.id <> $userId AND NOT (me)-[:FOLLOWS]->(candidate)
      WITH candidate, collect(DISTINCT friend.id) AS mutualConnectionIds
      RETURN candidate {
        .id,
        .username,
        .fullName,
        .avatarUrl,
        .createdAt,
        .updatedAt
      } AS user,
      size(mutualConnectionIds) AS mutualConnections,
      mutualConnectionIds
      ORDER BY mutualConnections DESC, user.username, user.id
      LIMIT $limit
    `;

    const limitValue = Number(limit) > 0 ? Number(limit) : 10;
    const result = await this._read(async (session) => session.run(query, {
      userId: String(userId),
      limit: neo4j.int(limitValue),
    }));

    return result.records.map((record) => new ProfileRecommendation({
      user: this._mapUser(record.get('user')),
      mutualConnections: record.get('mutualConnections'),
      mutualConnectionIds: record.get('mutualConnectionIds').map((value) => String(value)),
    }));
  }

  async getUserById(userId) {
    const query = `
      MATCH (user:User {id: $userId})
      RETURN user {
        .id,
        .username,
        .fullName,
        .avatarUrl,
        .createdAt,
        .updatedAt
      } AS user
    `;

    const result = await this._read(async (session) => session.run(query, {
      userId: String(userId),
    }));

    return this._mapUser(result.records[0]?.get('user'));
  }

  async _read(work) {
    const session = this.driver.session();
    try {
      return await work(session);
    } finally {
      await session.close();
    }
  }

  async _write(work) {
    const session = this.driver.session();
    try {
      return await work(session);
    } finally {
      await session.close();
    }
  }

  _mapUser(node) {
    if (!node) {
      return null;
    }

    return new UserNode({
      id: String(node.id),
      username: node.username || '',
      fullName: node.fullName || '',
      avatarUrl: node.avatarUrl || '',
      createdAt: this._mapTemporal(node.createdAt),
      updatedAt: this._mapTemporal(node.updatedAt),
    });
  }

  _mapTemporal(value) {
    if (!value) {
      return null;
    }

    if (typeof value.toString === 'function') {
      return value.toString();
    }

    return String(value);
  }
}

module.exports = FollowersRepository;