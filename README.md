# Scalable Finance Dashboard API

This is a production-ready, highly-scalable backend API for a Finance Dashboard. It uses Node.js, Express, MongoDB (via Mongoose), and Redis.

## Features Enforced

- **Architecture**: Domain-Driven / Modular MVC Structure (Controller-Service-Model).
- **Security**: Hardened via `helmet`, `cors`, and `joi` input validation protocols. Handled natively with a Redis sliding-window Rate Limiter (100 req/min).
- **Background Jobs**: Asynchronous resilient execution built on top of `bullmq` with 3-retry exponential backoff logic.
- **Logging**: Clean HTTP transaction logs configured using `morgan` and structured file/console logging utilizing `winston`.
- **Global Error Handling**: Failsafes built natively to trap Mongo parsing errors and Joi validation dumps, preventing stack-leaks in production.

## Environment Configurations

Copy over `.env.example` to `.env` and configure:

```
NODE_ENV=development
PORT=3000
MONGO_URI=mongodb://localhost:27017/finance_db
REDIS_HOST=127.0.0.1
REDIS_PORT=6379
```

**Starting the application:**
```bash
npm install
npm run dev
```

---

## API Documentation

### Finance Module

**1. Create a Financial Record**
- **Route**: `POST /api/v1/finance`
- **Description**: Add a new income or expense log.
- **Body**:
  ```json
  {
    "userId": "MongoDB_Object_ID",
    "type": "income",      // 'income' or 'expense'
    "amount": 5000,
    "category": "Salary"
  }
  ```

**2. List User Records**
- **Route**: `GET /api/v1/finance/user/:userId`
- **Description**: Retrieves all recorded entries sorted from newest to oldest.

**3. Fetch Summary**
- **Route**: `GET /api/v1/finance/summary/:userId`
- **Description**: Compiles your database rows to compute total Income vs Expenses.

---

### Jobs Module

**1. Trigger Dummy Email**
- **Route**: `POST /api/v1/jobs/email`
- **Description**: Safely enqueues a background email process into BullMQ.
- **Body**:
  ```json
  {
    "to": "test@example.com",
    "subject": "Hello Production",
    "message": "Welcome aboard!"
  }
  ```

**2. Query Last Run Status**
- **Route**: `GET /api/v1/jobs/:jobId`
- **Description**: Retrieve active job details, returning memory status (pending/completed/failed) or extracting the fail trace directly from Redis.

---

### Responses Example

**Success Response (200 OK)**
```json
{
  "success": true,
  "data": { ... }
}
```

**Error Response (400 Bad Request)**
```json
{
  "code": 400,
  "message": "Duplicate field value entered"
}
```
