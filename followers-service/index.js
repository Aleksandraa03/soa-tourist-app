require('dotenv').config();

const express = require('express');
const cors = require('cors');
const neo4j = require('neo4j-driver');

const FollowersRepository = require('./src/repository/followersRepository');
const FollowersService = require('./src/service/followersService');
const { createFollowersRouter } = require('./src/handler/followersHandler');

function getEnv(name, fallback) {
  const value = process.env[name];
  return value && value.trim() !== '' ? value : fallback;
}

function createNeo4jDriver() {
  const uri = getEnv('NEO4J_URI', 'bolt://localhost:7687');
  const username = getEnv('NEO4J_USERNAME', 'neo4j');
  const password = getEnv('NEO4J_PASSWORD', 'password');

  return neo4j.driver(uri, neo4j.auth.basic(username, password));
}

async function main() {
  const driver = createNeo4jDriver();
  const repository = new FollowersRepository(driver);
  const service = new FollowersService(repository);

  const app = express();
  app.use(cors());
  app.use(express.json());
  app.use('/api/followers', createFollowersRouter(service));

  app.get('/health', (req, res) => {
    res.json({ status: 'ok', service: 'followers-service' });
  });

  app.use((err, req, res, next) => {
    const statusCode = err.statusCode || 500;
    res.status(statusCode).json({
      error: err.message || 'Unexpected error',
    });
  });

  const port = getEnv('PORT', '3004');

  const server = app.listen(port, () => {
    console.log(`Followers service running on port ${port}`);
  });

  const shutdown = async () => {
    server.close(async () => {
      await driver.close();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((error) => {
  console.error('Failed to start followers service:', error);
  process.exit(1);
});