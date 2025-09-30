# AI Landing Page Generator - Setup Guide

## Prerequisites
- Node.js (v16 or higher)
- MongoDB (local installation or MongoDB Atlas)
- OpenAI API Key

## Setup Instructions

### 1. Install Dependencies
```bash
# Install root dependencies
npm run install-all

# Or install individually:
cd backend && npm install
cd ../frontend && npm install
```

### 2. Environment Configuration
Update `backend/.env` with your configuration:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/fullstack-app
NODE_ENV=development
OPENAI_API_KEY=your_openai_api_key_here
```

### 3. Start MongoDB
Make sure MongoDB is running on your system:
```bash
# macOS with Homebrew
brew services start mongodb-community

# Or start manually
mongod
```

### 4. Start the Application
```bash
# Start both frontend and backend
npm run dev

# Or start individually:
npm run server  # Backend on http://localhost:5000
npm run client  # Frontend on http://localhost:3000
```

## Features Implemented

### ✅ Core Functionality
- **Two-column layout** - Sidebar for input, content area for generated pages
- **AI-powered generation** - Creates Hero, Benefits, and Features sections
- **Selective editing** - Edit individual sections without regenerating everything
- **Real-time updates** - Polling for generation status
- **Responsive design** - Works on desktop and mobile

### ✅ Technical Features
- **TypeScript** throughout frontend and backend
- **MongoDB** for project storage and edit history
- **OpenAI API** integration with structured prompts
- **RESTful API** with proper error handling
- **React components** with state management

## Usage

1. **Create a new landing page**:
   - Enter a description like "A landing page for my coffee shop"
   - Click "Generate Landing Page"
   - Wait for AI to generate all three sections

2. **Edit sections**:
   - Click "Edit Section" on any section
   - Enter specific instructions like "Make the title more professional"
   - Only that section will be regenerated

3. **Start over**:
   - Click "New Project" to create a fresh landing page

## API Endpoints

- `POST /api/projects/generate` - Generate new project
- `GET /api/projects/:id` - Get project details
- `POST /api/projects/:id/edit` - Edit specific section
- `GET /api/projects` - List all projects
- `DELETE /api/projects/:id` - Delete project

## Next Steps (Optional Enhancements)

- Add project saving/loading functionality
- Implement export to HTML/CSS
- Add more section types (testimonials, pricing, etc.)
- Add image generation for hero sections
- Implement user authentication
- Add project templates