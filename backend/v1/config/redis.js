import Redis from 'ioredis';

let redisClient = null;

if (process.env.REDIS_URL) {
    console.log(' Initializing Redis connection...');
    
    // Upstash provides a rediss:// URL which natively supports TLS
    redisClient = new Redis(process.env.REDIS_URL, {
        tls: process.env.REDIS_URL.startsWith('rediss://') ?  { rejectUnauthorized: process.env.NODE_ENV === 'production' }  : undefined,
        maxRetriesPerRequest: 3
    });

    redisClient.on('connect', () => {
        console.log(' Successfully connected to Redis Cache!');
    });

    redisClient.on('error', (err) => {
        console.error('Redis Connection Error:', err.message);
    });
} else {
    console.warn('No REDIS_URL found in .env. Redis caching will be bypassed.');
}

export default redisClient;
