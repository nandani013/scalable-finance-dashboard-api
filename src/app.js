const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const errorHandler = require('./middlewares/errorHandler');
const routes = require('./routes');
const rateLimiter = require('./middlewares/rateLimiter');
const morgan = require('./middlewares/morgan');
const xss = require('xss');
const swaggerUi = require('swagger-ui-express');
const swaggerSpecs = require('./config/swagger');

const app = express();

/**
 * Advanced Security Middleware (Express 5 Compatible)
 * Prevents XSS and NoSQL Injection without modifying read-only getters
 */
const securitySanitizer = (req, res, next) => {
  const sanitize = (obj) => {
    if (typeof obj !== 'object' || obj === null) return;
    
    Object.keys(obj).forEach(key => {
      // 1. NoSQL Injection Protection (Remove keys starting with $)
      if (key.startsWith('$')) {
        delete obj[key];
        return;
      }

      // 2. XSS Protection for Strings
      if (typeof obj[key] === 'string') {
        obj[key] = xss(obj[key]);
      } else if (typeof obj[key] === 'object') {
        sanitize(obj[key]);
      }
    });
  };

  if (req.body) sanitize(req.body);
  if (req.params) sanitize(req.params);
  // Note: We avoid touching req.query directly because it's a getter in Express 5
  
  next();
};

// Swagger documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpecs));

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Apply security sanitizer
app.use(securitySanitizer);





// HTTP request logging
app.use(morgan.successHandler);
app.use(morgan.errorHandler);

// Secure HTTP headers
app.use(helmet());

// Enable CORS for all routes (configured for production-readiness)
app.use(cors({
  origin: process.env.NODE_ENV === 'production' ? process.env.FRONTEND_URL : '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));


// Apply rate limiter to all API routes
app.use('/api/v1', rateLimiter);

// Mount routes
app.use('/api/v1', routes);

// Catch-all route for unhandled requests
app.use((req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
});

// Error handling middleware
app.use(errorHandler);

module.exports = app;
