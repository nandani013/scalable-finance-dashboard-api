# 📊 Scalable Finance Dashboard API

[![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Redis](https://img.shields.io/badge/Redis-DC382D?style=for-the-badge&logo=redis&logoColor=white)](https://redis.io/)

A production-ready, highly-scalable backend API for a Finance Management Dashboard. Built with a focus on performance, security, and automated background processing.

## 🚀 Professional Features

- **Automated Recurring Transactions**: Uses **BullMQ & Redis** to automatically process recurring income/expenses (e.g., Salary, Rent) in the background.
- **Advanced Finance Analytics**: Real-time spending insights including **Month-over-Month (MoM) growth**, top category identification, and historical trends using MongoDB Aggregation Pipelines.
- **Smart Budgeting & Alerts**: Category-specific budget limits with automated **"Over Budget"** detection and alerting.
- **Production-Grade Pagination**: Robust filtering, sorting, and pagination (limit/page) for handling large-scale financial datasets.
- **Security Hardened**: 
    - **XSS & NoSQL Injection Protection**: Automated input sanitization.
    - **Rate Limiting**: Custom Redis-based sliding window protection.
    - **JWT Authentication**: Secure stateless authentication flow.
- **Clean Architecture**: Domain-driven MVC structure with centralized error handling via the `catchAsync` pattern.
- **Live Documentation**: Interactive API testing suite built with **Swagger UI**.

## 🛠️ Technology Stack

- **Runtime**: Node.js / Express
- **Database**: MongoDB (Mongoose)
- **Queue & Cache**: Redis / BullMQ
- **Security**: Helmet, CORS, XSS-Clean, JWT
- **Documentation**: Swagger UI / OpenAPI 3.0
- **Logging**: Winston & Morgan

## ⚙️ Installation & Setup

1. **Clone the repository**:
   ```bash
   git clone https://github.com/nandani013/scalable-finance-dashboard-api.git
   cd scalable-finance-dashboard-api
   ```

2. **Configure Environment Variables**:
   Create a `.env` file in the root directory:
   ```env
   PORT=3000
   NODE_ENV=development
   MONGO_URI=mongodb://localhost:27017/scalable-finance-db
   REDIS_HOST=127.0.0.1
   REDIS_PORT=6379
   JWT_SECRET=your_super_secret_key
   JWT_EXPIRE=30d
   ```

3. **Install Dependencies**:
   ```bash
   npm install
   ```

4. **Run the Application**:
   ```bash
   # Development mode (with nodemon)
   npm run dev
   ```

## 📖 API Usage

Access the interactive documentation at:
`http://localhost:3000/api-docs`

### Key Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/v1/auth/login` | Authenticate & receive JWT |
| `GET` | `/api/v1/finance` | Get paginated financial records |
| `POST` | `/api/v1/finance` | Add a new income/expense |
| `GET` | `/api/v1/finance/summary` | Get balance & budget alerts |
| `GET` | `/api/v1/finance/analytics` | Deep spending insights |
| `POST` | `/api/v1/recurring` | Create automated payment rules |

## 🏗️ Architecture

The project follows a modular **Controller-Service-Model** structure:
- **Controllers**: Handle HTTP requests and responses.
- **Services**: Contain business logic and database interactions.
- **Models**: Define data schemas and validation.
- **Workers**: Handle asynchronous background tasks via BullMQ.

---
Built with ❤️ for performance and scalability.
