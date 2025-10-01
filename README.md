# AI Landing Page Generator

A full-stack application that uses AI to generate and iteratively edit landing pages through a conversational chat interface with sophisticated version control.

![Landing Page](./assets/landing-page-1.png)
![Landing Page](./assets/landing-page-2.png)

## 🚀 Features

- **AI-Powered Generation**: Create complete landing pages from simple text descriptions
- **Conversational Editing**: Chat-based interface for making targeted edits to specific sections
- **Advanced Version Control**: Branch from any previous version with full history preservation
- **Real-time Updates**: Live polling for AI generation progress
- **Dark Mode UI**: Modern chat interface with green accent colors
- **Section-based Editing**: Granular control over hero, benefits, and features sections
- **Design System Integration**: Consistent styling with customizable color schemes and typography

## 🏗️ Architecture

### Frontend (React + TypeScript)
- **Framework**: React 18 with TypeScript
- **Styling**: CSS with dynamic style injection
- **State Management**: React hooks with centralized type definitions
- **Real-time Updates**: Polling-based synchronization
- **UI Components**: Custom chat interface, content display, section editors

### Backend (Node.js + Express + MongoDB)
- **Runtime**: Node.js with Express framework
- **Database**: MongoDB with Mongoose ODM
- **AI Integration**: OpenAI GPT-3.5-turbo for content generation
- **Architecture**: RESTful API with version-based data modeling

### Key Technologies
- **Frontend**: React, TypeScript, Axios, CSS
- **Backend**: Express, Mongoose, OpenAI API, TypeScript
- **Database**: MongoDB with advanced indexing
- **AI**: OpenAI GPT-3.5-turbo for content generation and editing

## 📁 Project Structure

```
fullstack-app/
├── frontend/                 # React frontend application
│   ├── src/
│   │   ├── components/      # React components
│   │   │   ├── InputSidebar.tsx    # Chat interface
│   │   │   └── ContentDisplay.tsx   # Landing page preview
│   │   ├── services/        # API integration
│   │   ├── types/          # TypeScript definitions
│   │   ├── constants/      # Application constants
│   │   └── utils/          # Utility functions
│   └── public/             # Static assets
├── backend/                 # Node.js backend application
│   ├── src/
│   │   ├── models/         # MongoDB schemas
│   │   │   ├── Project.ts         # Project metadata
│   │   │   ├── ProjectVersion.ts  # Content versions
│   │   │   ├── EditOperation.ts   # Edit history
│   │   │   └── schemas/          # Shared schema definitions
│   │   ├── routes/         # Express route handlers
│   │   ├── services/       # Business logic (AI service)
│   │   ├── config/         # Database configuration
│   │   ├── middleware/     # Express middleware
│   │   └── utils/          # Backend utilities
│   └── package.json
└── docs/                   # Documentation
```

## 🛠️ Installation & Setup

### Prerequisites
- Node.js 18+ and npm
- MongoDB (local or cloud instance)
- OpenAI API key

### Environment Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd fullstack-app
   ```

2. **Backend Setup**
   ```bash
   cd backend
   npm install

   # Create .env file
   echo "MONGODB_URI=mongodb://localhost:27017/fullstack-app" > .env
   echo "OPENAI_API_KEY=your_openai_api_key_here" >> .env
   echo "PORT=5000" >> .env
   ```

3. **Frontend Setup**
   ```bash
   cd ../frontend
   npm install

   # Create .env file (optional)
   echo "REACT_APP_API_URL=http://localhost:5000/api" > .env
   ```

### Running the Application

1. **Start MongoDB** (if running locally)
   ```bash
   mongod
   ```

2. **Start Backend Server**
   ```bash
   cd backend
   npm run dev
   ```
   Server runs on: http://localhost:5000

3. **Start Frontend Application**
   ```bash
   cd frontend
   npm start
   ```
   Application runs on: http://localhost:3000

## 🎯 Usage

### Creating Your First Landing Page

1. **Initial Generation**
   - Enter a description of your business/product in the text area
   - Click "Generate Landing Page"
   - Watch real-time generation progress
   - Review the generated landing page

2. **Making Edits**
   - Click "Make Edits" in the chat interface
   - Select sections to modify (Hero, Benefits, Features)
   - Describe your desired changes
   - Click "Apply Changes"

3. **Version Management**
   - Use "Revert to this version" buttons in chat messages
   - Create branches by editing from previous versions
   - Maintain full conversation and version history

### Example Prompts

**Initial Generation:**
```
"A modern coffee shop that specializes in artisanal roasts, cozy atmosphere,
and remote work-friendly environment. Target audience is coffee enthusiasts
and digital nomads."
```

**Edit Examples:**
```
"Make the hero section more vibrant and energetic"
"Add a section about our sustainability practices"
"Update the color scheme to be more earthy and warm"
```

## 🔧 API Documentation

### Core Endpoints

#### Project Management
- `POST /api/projects/generate` - Create new project from prompt
- `GET /api/projects/:id/current` - Get current project version
- `POST /api/projects/:id/edit` - Edit current version

#### Version Control
- `POST /api/projects/:projectId/versions/:versionId/revert` - Revert to specific version
- `GET /api/projects/:id/versions` - List all versions (future endpoint)

#### Health Check
- `GET /api/health` - Server status check

### Request/Response Examples

**Generate Project:**
```javascript
POST /api/projects/generate
{
  "prompt": "A coffee shop landing page",
  "title": "Coffee Shop - 2024"
}
```

**Edit Project:**
```javascript
POST /api/projects/:id/edit
{
  "sectionType": "hero",
  "elementType": "general",
  "instruction": "Make it more modern and vibrant"
}
```

## 🏛️ Data Models

### Project
Stores project metadata and current version pointer.
```typescript
interface Project {
  _id: string;
  title: string;
  originalPrompt: string;
  currentVersionId?: string;
  isGenerating: boolean;
  createdAt: string;
  updatedAt: string;
}
```

### ProjectVersion
Immutable content snapshots with full landing page data.
```typescript
interface ProjectVersion {
  _id: string;
  projectId: string;
  versionNumber: number;
  parentVersionId?: string;
  hero?: HeroSection;
  benefits?: BenefitsSection;
  features?: FeaturesSection;
  designSystem?: DesignSystem;
  commitMessage?: string;
  isGenerated: boolean;
  createdAt: Date;
}
```

### EditOperation
Audit trail of all edit operations between versions.
```typescript
interface EditOperation {
  _id: string;
  projectId: string;
  fromVersionId: string;
  toVersionId: string;
  sectionType: 'hero' | 'benefits' | 'features' | 'design';
  elementType: string;
  instruction: string;
  createdAt: Date;
}
```

## 🧪 Development

### Running Tests
```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

### Code Quality
```bash
# Linting
npm run lint

# Type checking
npm run typecheck
```

### Building for Production
```bash
# Frontend build
cd frontend
npm run build

# Backend is production-ready with npm start
cd backend
npm start
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support, please open an issue in the GitHub repository or contact the development team.

---

**Built with ❤️ using React, Node.js, MongoDB, and OpenAI**