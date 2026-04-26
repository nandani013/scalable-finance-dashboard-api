const { createClient } = require('redis');
const logger = require('../config/logger');

class PubSubService {
  constructor() {
    this.publisher = createClient({
      socket: {
        host: process.env.REDIS_HOST,
        port: process.env.REDIS_PORT
      }
    });
    this.subscriber = createClient({
      socket: {
        host: process.env.REDIS_HOST,
        port: process.env.REDIS_PORT
      }
    });

    this.publisher.on('error', (err) => logger.error('Redis Publisher Error', err));
    this.subscriber.on('error', (err) => logger.error('Redis Subscriber Error', err));
  }

  async connect() {
    await this.publisher.connect();
    await this.subscriber.connect();
    logger.info('PubSub Service Connected');
  }

  async publish(channel, message) {
    const payload = typeof message === 'string' ? message : JSON.stringify(message);
    await this.publisher.publish(channel, payload);
    logger.info(`Message published to channel: ${channel}`);
  }

  async subscribe(channel, callback) {
    await this.subscriber.subscribe(channel, (message) => {
      try {
        const payload = JSON.parse(message);
        callback(payload);
      } catch (e) {
        callback(message);
      }
    });
    logger.info(`Subscribed to channel: ${channel}`);
  }
}

module.exports = new PubSubService();
