# Fullstack App

A simple fullstack application boilerplate with React frontend, Node.js/TypeScript backend, and MongoDB database.

## Tech Stack

- **Frontend**: React with TypeScript
- **Backend**: Node.js with Express and TypeScript
- **Database**: MongoDB with Mongoose
- **Development**: Concurrently for running both servers

## Features

- User management (Create, Read, Update, Delete)
- RESTful API
- TypeScript throughout
- Responsive design
- Real-time server connection status
- Form validation
- Error handling

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn

## Installation

1. Clone/navigate to the project directory:
   ```bash
   cd fullstack-app
   ```

2. Install all dependencies:
   ```bash
   npm run install-all
   ```

3. Set up environment variables:
   ```bash
   # Backend
   cp backend/.env.example backend/.env
   ```
   Edit `backend/.env` and configure your MongoDB connection string if needed.

4. Start MongoDB (if running locally):
   ```bash
   # On macOS with Homebrew
   brew services start mongodb-community

   # On Ubuntu
   sudo systemctl start mongod

   # Or use MongoDB Atlas for cloud database
   ```

## Development

Run both frontend and backend concurrently:
```bash
npm run dev
```

This will start:
- Backend server on http://localhost:5000
- Frontend development server on http://localhost:3000

### Individual Commands

Run only the backend:
```bash
npm run server
```

Run only the frontend:
```bash
npm run client
```

## API Endpoints

- `GET /api/health` - Health check
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `POST /api/users` - Create new user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Example API Usage

Create a user:
```bash
curl -X POST http://localhost:5000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name": "John Doe", "email": "john@example.com"}'
```

## Project Structure

```
fullstack-app/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── database.ts
│   │   ├── middleware/
│   │   │   └── errorHandler.ts
│   │   ├── models/
│   │   │   └── User.ts
│   │   ├── routes/
│   │   │   └── userRoutes.ts
│   │   └── server.ts
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── UserForm.tsx
│   │   │   └── UserList.tsx
│   │   ├── services/
│   │   │   └── api.ts
│   │   ├── App.tsx
│   │   ├── App.css
│   │   └── index.tsx
│   ├── .env
│   └── package.json
├── package.json
└── README.md
```

## Building for Production

1. Build the frontend:
   ```bash
   npm run build
   ```

2. Build the backend:
   ```bash
   cd backend && npm run build
   ```

3. Start the production server:
   ```bash
   npm start
   ```

## Environment Variables

### Backend (.env)
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/fullstack-app
NODE_ENV=development
```

### Frontend (.env)
```
REACT_APP_API_URL=http://localhost:5000/api
```

## Extending the Application

This boilerplate provides a solid foundation for building larger applications. Consider adding:

- Authentication & Authorization
- More data models and relationships
- File upload functionality
- Real-time features with WebSockets
- Unit and integration tests
- Docker containerization
- CI/CD pipeline
- API documentation with Swagger
- Logging and monitoring
- Rate limiting and security middleware

## License

MIT