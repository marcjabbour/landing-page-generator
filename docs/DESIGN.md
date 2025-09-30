# AI Landing Page Generator - Design Documentation

## Table of Contents
1. [System Overview](#system-overview)
2. [Architecture Design](#architecture-design)
3. [Data Flow Diagrams](#data-flow-diagrams)
4. [Component Architecture](#component-architecture)
5. [Database Design](#database-design)
6. [API Design](#api-design)
7. [State Management](#state-management)
8. [Version Control System](#version-control-system)
9. [Chat System Integration](#chat-system-integration)
10. [AI Integration](#ai-integration)
11. [Security Considerations](#security-considerations)
12. [Performance Optimizations](#performance-optimizations)
13. [Error Handling](#error-handling)
14. [Testing Strategy](#testing-strategy)
15. [Deployment Architecture](#deployment-architecture)

---

## System Overview

The AI Landing Page Generator is a sophisticated full-stack application that combines conversational AI, real-time collaboration, and advanced version control to create an intuitive landing page creation and editing experience.

### Core Objectives
- **Simplicity**: Natural language interface for complex operations
- **Flexibility**: Granular editing with full version history
- **Reliability**: Robust error handling and data persistence
- **Scalability**: Modular architecture supporting future enhancements

### Key Innovations
1. **Chat-Integrated Version Control**: Version snapshots embedded in conversation history
2. **Branching from History**: Edit from any previous version, creating new branches
3. **Real-time AI Collaboration**: Live polling for seamless AI interaction
4. **Immutable Content Snapshots**: Complete version history with no data loss

---

## Architecture Design

### High-Level System Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│                 │    │                 │    │                 │
│    Frontend     │◄──►│    Backend      │◄──►│   External APIs │
│   (React SPA)   │    │  (Express API)  │    │   (OpenAI)      │
│                 │    │                 │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │
         │                       │
         ▼                       ▼
┌─────────────────┐    ┌─────────────────┐
│                 │    │                 │
│   Browser       │    │    MongoDB      │
│   Local State   │    │   Database      │
│                 │    │                 │
└─────────────────┘    └─────────────────┘
```

### Technology Stack

**Frontend Layer:**
- **React 18**: Component-based UI with hooks
- **TypeScript**: Type-safe development
- **CSS Modules**: Scoped styling with dynamic injection
- **Axios**: HTTP client with interceptors

**Backend Layer:**
- **Node.js + Express**: RESTful API server
- **TypeScript**: End-to-end type safety
- **Mongoose**: MongoDB ODM with schema validation
- **OpenAI SDK**: AI content generation

**Data Layer:**
- **MongoDB**: Document-based storage
- **Compound Indexing**: Optimized query performance
- **Schema Validation**: Data integrity enforcement

---

## Data Flow Diagrams

### 1. Initial Project Generation Flow

```
User Input
    │
    ▼
┌─────────────────────────────────────────────────────────────┐
│                    Frontend (InputSidebar)                  │
├─────────────────────────────────────────────────────────────┤
│ 1. handleInitialGeneration()                               │
│ 2. addChatMessage('user', prompt)                          │
│ 3. projectApi.generateProject(data)                        │
└─────────────────────┬───────────────────────────────────────┘
                      │ HTTP POST /api/projects/generate
                      ▼
┌─────────────────────────────────────────────────────────────┐
│                    Backend (projectRoutes)                  │
├─────────────────────────────────────────────────────────────┤
│ 1. Create Project (isGenerating: true)                     │
│ 2. Return immediate response                                │
│ 3. Background: AIService.generateInitialContent()          │
│ 4. Create ProjectVersion v1                                │
│ 5. Update Project (isGenerating: false)                    │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│                      Database                               │
├─────────────────────────────────────────────────────────────┤
│ Collections: projects, projectversions                     │
│ Documents: Project doc + ProjectVersion v1                 │
└─────────────────────────────────────────────────────────────┘
```

### 2. Real-time Polling Flow

```
Frontend Polling Loop
         │
         ▼
┌─────────────────────────────────────────────────────────────┐
│               pollForUpdates() Function                     │
├─────────────────────────────────────────────────────────────┤
│ Every 1 second for max 30 attempts:                        │
│ 1. GET /api/projects/:id/current                           │
│ 2. Check response.data.isGenerating                        │
│ 3. If false: stop polling, add completion message          │
│ 4. If true: continue polling                               │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│                   Backend Response                          │
├─────────────────────────────────────────────────────────────┤
│ Combined Project + ProjectVersion data:                     │
│ {                                                           │
│   _id, title, originalPrompt,                              │
│   hero: {...}, benefits: {...}, features: {...},          │
│   designSystem: {...}, isGenerating: boolean               │
│ }                                                           │
└─────────────────────────────────────────────────────────────┘
```

### 3. Edit Operation Flow

```
User Edit Request
         │
         ▼
┌─────────────────────────────────────────────────────────────┐
│                 Edit Interface                              │
├─────────────────────────────────────────────────────────────┤
│ 1. Section selection (hero/benefits/features)              │
│ 2. Edit instruction input                                  │
│ 3. handleEditProject()                                     │
└─────────────────────┬───────────────────────────────────────┘
                      │ HTTP POST /api/projects/:id/edit
                      ▼
┌─────────────────────────────────────────────────────────────┐
│               editFromVersion() Function                    │
├─────────────────────────────────────────────────────────────┤
│ 1. Retrieve base version content                           │
│ 2. AIService.editSection(content, instruction)             │
│ 3. Create new ProjectVersion (incremented version)         │
│ 4. Create EditOperation record                             │
│ 5. Update Project.currentVersionId                         │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│                  Version Tree                               │
├─────────────────────────────────────────────────────────────┤
│ v1 (generated) ──► v2 (edited) ──► v3 (edited)             │
│                └─► v4 (branch from v1)                     │
└─────────────────────────────────────────────────────────────┘
```

### 4. Version Revert Flow

```
User Clicks "Revert to this version"
         │
         ▼
┌─────────────────────────────────────────────────────────────┐
│             handleRevertToVersion()                         │
├─────────────────────────────────────────────────────────────┤
│ 1. Extract versionId from chat message                     │
│ 2. Call projectApi.revertToVersion()                       │
│ 3. Update local state (workingProject)                     │
│ 4. Add confirmation chat message                           │
└─────────────────────┬───────────────────────────────────────┘
                      │ HTTP POST /api/projects/:projectId/versions/:versionId/revert
                      ▼
┌─────────────────────────────────────────────────────────────┐
│                Revert API Handler                           │
├─────────────────────────────────────────────────────────────┤
│ 1. Validate version exists and belongs to project          │
│ 2. Update Project.currentVersionId = versionId             │
│ 3. Return combined Project + ProjectVersion data           │
│ 4. No new versions created (non-destructive)               │
└─────────────────────────────────────────────────────────────┘
```

---

## Component Architecture

### Frontend Component Hierarchy

```
App.tsx (Root)
├── Header
│   ├── Title
│   ├── Connection Status
│   └── New Project Button
├── Main Layout
│   ├── InputSidebar (Chat Interface)
│   │   ├── Chat Messages Container
│   │   │   ├── Message Components
│   │   │   ├── Revert Buttons
│   │   │   └── Edit Interface
│   │   ├── Initial Prompt Input
│   │   └── Section Selection Interface
│   └── ContentDisplay (Landing Page Preview)
│       ├── Hero Section Renderer
│       ├── Benefits Section Renderer
│       ├── Features Section Renderer
│       └── Dynamic Style Injection
```

### Component Responsibilities

#### App.tsx
- **State**: `currentProject`, `isServerConnected`
- **Responsibilities**:
  - Root application state management
  - Server health monitoring
  - Project state coordination between components

#### InputSidebar.tsx
- **State**: `chatMessages`, `editMode`, `workingProject`, `selectedSections`
- **Responsibilities**:
  - Chat interface management
  - User input handling
  - Real-time polling coordination
  - Version revert operations
  - Edit interface rendering

#### ContentDisplay.tsx
- **State**: Dynamic styles injection
- **Responsibilities**:
  - Landing page preview rendering
  - Dynamic style application
  - Design system interpretation
  - Responsive layout handling

### State Flow Patterns

```
App.tsx (Global State)
    │
    ├── currentProject ──────────────────────┐
    │                                       │
    ▼                                       ▼
InputSidebar.tsx                    ContentDisplay.tsx
    │                                       │
    ├── workingProject (local copy)         ├── Rendered Output
    ├── chatMessages (conversation)         └── Dynamic Styles
    └── onProjectUpdate() ─────────────────────┘
```

---

## Database Design

### Collection Structure

#### Projects Collection
```javascript
{
  _id: ObjectId,
  title: String,              // User-provided or auto-generated
  originalPrompt: String,     // Initial user description
  currentVersionId: String,   // Points to active ProjectVersion
  isGenerating: Boolean,      // Async generation status
  createdAt: Date,
  updatedAt: Date
}

// Indexes:
// { currentVersionId: 1 }
// { createdAt: -1 }
```

#### ProjectVersions Collection
```javascript
{
  _id: ObjectId,
  projectId: String,          // Links to parent project
  versionNumber: Number,      // Sequential: 1, 2, 3...
  parentVersionId: String,    // Enables branching

  // Complete content snapshot
  hero: {
    title: String,
    description: String,
    ctaText: String,
    ctaUrl: String,
    backgroundImage: String,
    style: { background, gradientStart, gradientEnd, textColor, titleColor, accentColor }
  },
  benefits: {
    title: String,
    description: String,
    benefits: [{
      title: String,
      description: String,
      icon: String
    }],
    style: { ... }
  },
  features: {
    title: String,
    description: String,
    features: [String],
    style: { ... }
  },
  designSystem: {
    colorScheme: {
      primary, secondary, accent, background, text, textLight,
      benefitsGradientStart, benefitsGradientEnd,
      featuresGradientStart, featuresGradientEnd
    },
    typography: {
      headingFont, bodyFont, headingFontUrl, bodyFontUrl
    },
    style: Enum['modern', 'classic', 'minimalist', 'bold', 'elegant', 'playful'],
    industry: String
  },

  commitMessage: String,      // Optional description of changes
  isGenerated: Boolean,       // true = AI generated, false = user edited
  createdAt: Date
}

// Indexes:
// { projectId: 1, versionNumber: 1 } (unique)
// { projectId: 1, createdAt: -1 }
// { parentVersionId: 1 }
```

#### EditOperations Collection
```javascript
{
  _id: ObjectId,
  projectId: String,
  fromVersionId: String,      // Source version
  toVersionId: String,        // Resulting version
  sectionType: Enum['hero', 'benefits', 'features', 'design'],
  elementType: String,        // Specific element targeted
  instruction: String,        // User's edit request
  createdBy: String,          // Optional user identifier
  createdAt: Date
}

// Indexes:
// { projectId: 1, createdAt: -1 }
// { fromVersionId: 1 }
// { toVersionId: 1 }
```

### Data Relationships

```
Project (1) ──────► ProjectVersion (many)
    │                      │
    │                      │ parentVersionId
    │                      ▼
    │               ProjectVersion (parent/child)
    │
    └──────► EditOperation (many)
                    │
                    ├── fromVersionId ──► ProjectVersion
                    └── toVersionId ────► ProjectVersion
```

### Version Tree Example

```
Project: "Coffee Shop Landing Page"
├── v1 (AI Generated) ◄─── currentVersionId
│   ├── v2 (Edit: "More modern hero")
│   │   └── v3 (Edit: "Add sustainability section")
│   └── v4 (Edit from v1: "Different color scheme")
│       └── v5 (Edit: "Update benefits")
```

---

## API Design

### RESTful Endpoint Structure

#### Project Management
```
GET    /api/health                    # Server status
POST   /api/projects/generate         # Create new project
GET    /api/projects/:id/current      # Get current version
POST   /api/projects/:id/edit         # Edit current version
```

#### Version Control
```
POST   /api/projects/:projectId/versions/:versionId/revert
GET    /api/projects/:id/versions     # List versions (future)
GET    /api/projects/:id/history      # Get edit history (future)
```

### Request/Response Schemas

#### Generate Project
```javascript
// Request
POST /api/projects/generate
{
  "prompt": "A modern coffee shop with cozy atmosphere",
  "title": "Coffee Shop Landing Page"
}

// Response
{
  "success": true,
  "data": {
    "_id": "project_id",
    "title": "Coffee Shop Landing Page",
    "originalPrompt": "A modern coffee shop...",
    "isGenerating": true,
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  }
}
```

#### Get Current Project
```javascript
// Request
GET /api/projects/:id/current

// Response (Combined Project + ProjectVersion)
{
  "success": true,
  "data": {
    "_id": "project_id",
    "title": "Coffee Shop Landing Page",
    "originalPrompt": "A modern coffee shop...",
    "currentVersionId": "version_id",
    "hero": {
      "title": "Premium Coffee Experience",
      "description": "Discover artisanal roasts...",
      "ctaText": "Visit Us Today",
      "style": { "background": "#8B4513", ... }
    },
    "benefits": { ... },
    "features": { ... },
    "designSystem": { ... },
    "isGenerating": false,
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  }
}
```

#### Edit Project
```javascript
// Request
POST /api/projects/:id/edit
{
  "sectionType": "hero",
  "elementType": "general",
  "instruction": "Make it more vibrant and energetic"
}

// Response (New version data)
{
  "success": true,
  "data": {
    // Same structure as Get Current Project
    // but with updated content and new currentVersionId
  }
}
```

#### Revert to Version
```javascript
// Request
POST /api/projects/:projectId/versions/:versionId/revert

// Response
{
  "success": true,
  "data": {
    // Same structure as Get Current Project
    // but with currentVersionId pointing to reverted version
  }
}
```

### Error Response Format
```javascript
{
  "success": false,
  "message": "Validation failed",
  "error": "Specific error details"
}
```

---

## State Management

### Frontend State Architecture

#### Global State (App.tsx)
```typescript
interface AppState {
  currentProject: Project | null;     // Main project data
  isServerConnected: boolean;         // Server health status
}
```

#### Local State (InputSidebar.tsx)
```typescript
interface SidebarState {
  // UI State
  prompt: string;                     // Initial generation input
  editInstruction: string;            // Edit request input
  editMode: boolean;                  // Show edit interface
  selectedSections: string[];         // Sections selected for editing

  // Operation State
  isGenerating: boolean;              // Initial generation in progress
  isEditing: boolean;                 // Edit operation in progress

  // Conversation State
  chatMessages: ChatMessage[];        // Complete conversation history
  workingProject: Project | null;     // Local copy for edits
}
```

#### Chat Message State
```typescript
interface ChatMessage {
  id: string;                         // Unique identifier
  type: 'user' | 'assistant';         // Message sender
  content: string;                    // Message text
  timestamp: Date;                    // When sent

  // Version Control Integration
  projectSnapshot?: Project;          // Complete project state
  showRevertButton?: boolean;         // Show revert UI
  versionId?: string;                // Target for revert
}
```

### State Synchronization Patterns

#### Project State Flow
```
User Action ──► Local State Update ──► API Call ──► Backend Processing ──► Response ──► Global State Update ──► UI Re-render
```

#### Version Revert Flow
```
Chat Button Click ──► Extract versionId ──► API Call ──► Update currentVersionId ──► Return full project ──► State Sync ──► UI Update
```

#### Real-time Polling Flow
```
Generation Start ──► Polling Timer ──► Periodic API Calls ──► Check isGenerating ──► Update State ──► Stop on Complete
```

---

## Version Control System

### Core Concepts

#### Immutable Versions
- Each `ProjectVersion` document is never modified after creation
- All content changes create new version documents
- Complete audit trail maintained automatically

#### Non-destructive Branching
- Reverting to older versions doesn't delete newer versions
- New edits from reverted state create branches
- Multiple evolution paths can coexist

#### Version Metadata
- `versionNumber`: Sequential numbering within project
- `parentVersionId`: Enables tree structure visualization
- `isGenerated`: Distinguishes AI vs user-initiated changes
- `commitMessage`: Optional description of changes

### Version Tree Operations

#### Linear Evolution
```
v1 (Generated) ──► v2 (Edit) ──► v3 (Edit) ──► v4 (Edit)
```

#### Branching from History
```
v1 (Generated) ──► v2 (Edit A) ──► v3 (Edit B)
    │
    └─────────────► v4 (Edit C) ──► v5 (Edit D)
```

#### Complex Branching
```
v1 ──► v2 ──► v3 ──► v6
 │     │      │
 │     │      └─► v7
 │     │
 │     └─── v4 ──► v5
 │
 └─────────► v8 ──► v9
```

### Implementation Details

#### Version Creation Algorithm
```typescript
async function createNewVersion(projectId: string, baseVersionId: string, content: any): Promise<ProjectVersion> {
  // 1. Get the base version
  const baseVersion = await ProjectVersion.findById(baseVersionId);

  // 2. Calculate next version number
  const maxVersion = await ProjectVersion
    .findOne({ projectId })
    .sort({ versionNumber: -1 });
  const nextVersionNumber = (maxVersion?.versionNumber || 0) + 1;

  // 3. Create new version
  const newVersion = new ProjectVersion({
    projectId,
    versionNumber: nextVersionNumber,
    parentVersionId: baseVersionId,
    ...content,
    isGenerated: false,
    commitMessage: `Edit from version ${baseVersion.versionNumber}`
  });

  return await newVersion.save();
}
```

#### Revert Implementation
```typescript
async function revertToVersion(projectId: string, targetVersionId: string): Promise<Project> {
  // 1. Validate version belongs to project
  const version = await ProjectVersion.findOne({
    _id: targetVersionId,
    projectId
  });

  if (!version) throw new Error('Version not found');

  // 2. Update project pointer (non-destructive)
  const project = await Project.findByIdAndUpdate(
    projectId,
    { currentVersionId: targetVersionId },
    { new: true }
  );

  return project;
}
```

---

## Chat System Integration

### Chat-Version Synchronization

#### Message Creation with Snapshots
```typescript
function addChatMessage(type: 'user' | 'assistant', content: string, projectSnapshot?: Project, showRevertButton?: boolean, versionId?: string) {
  const message: ChatMessage = {
    id: generateUniqueId(),
    type,
    content,
    timestamp: new Date(),
    projectSnapshot,      // Complete project state at this moment
    showRevertButton,     // Enable revert functionality
    versionId            // Target for revert operation
  };

  setChatMessages(prev => [...prev, message]);
}
```

#### Strategic Snapshot Points
1. **Generation Complete**: Full project snapshot with revert capability
2. **Edit Complete**: Updated project snapshot with revert capability
3. **Revert Confirmation**: Simple message without snapshot
4. **Error States**: Error message without snapshot

### Conversation Context Preservation

#### Chat Persistence Strategy
- Chat messages persist across reverts and edits
- Conversation history provides complete operation timeline
- Version snapshots embedded in messages enable time-travel debugging

#### Revert Button Logic
```typescript
function handleRevertToVersion(versionId: string, projectSnapshot: Project) {
  // 1. API call to revert
  const response = await projectApi.revertToVersion(currentProject._id, versionId);

  // 2. Update local state
  setWorkingProject(response.data);
  onProjectUpdate(response.data);

  // 3. Add confirmation message
  addChatMessage('assistant', 'Reverted to previous version. You can now continue editing from this point.');
}
```

### Chat Interface Components

#### Message Rendering
```typescript
function renderChatMessage(message: ChatMessage) {
  return (
    <div className={`chat-message ${message.type}`}>
      <div className="message-content">
        <span className="message-sender">
          {message.type === 'user' ? 'You' : 'AI Assistant'}
        </span>
        <p>{message.content}</p>
        {message.showRevertButton && message.versionId && (
          <button
            className="chat-action-button revert"
            onClick={() => handleRevertToVersion(message.versionId!, message.projectSnapshot!)}
          >
            Revert to this version
          </button>
        )}
      </div>
    </div>
  );
}
```

#### Edit Interface Integration
```typescript
function renderEditInterface() {
  return (
    <div className="chat-message assistant">
      <div className="message-content">
        <span className="message-sender">AI Assistant</span>
        <p>Select which sections you'd like to edit:</p>

        <div className="chat-edit-interface">
          {/* Section selection checkboxes */}
          <div className="chat-section-checkboxes">
            {workingProject?.hero && (
              <label>
                <input
                  type="checkbox"
                  checked={selectedSections.includes('hero')}
                  onChange={() => handleSectionToggle('hero')}
                />
                Hero Section
              </label>
            )}
            {/* Additional sections... */}
          </div>

          {/* Edit instruction input */}
          <textarea
            className="chat-edit-input"
            value={editInstruction}
            onChange={(e) => setEditInstruction(e.target.value)}
            placeholder="Describe what changes you'd like to make..."
          />

          {/* Action buttons */}
          <div className="chat-edit-actions">
            <button onClick={handleEditProject}>Apply Changes</button>
            <button onClick={() => setEditMode(false)}>Cancel</button>
          </div>
        </div>
      </div>
    </div>
  );
}
```

---

## AI Integration

### OpenAI Service Architecture

#### Service Configuration
```typescript
class AIService {
  private static openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
  });

  private static readonly MODEL = 'gpt-3.5-turbo';
  private static readonly MAX_TOKENS = 2000;
  private static readonly TEMPERATURE = 0.7;
}
```

#### Content Generation Pipeline

##### Initial Generation
```typescript
async function generateInitialContent(prompt: string): Promise<ProjectContent> {
  const systemPrompt = `You are an expert landing page designer. Create compelling, conversion-focused content based on the user's business description.

Output valid JSON with this exact structure:
{
  "hero": {
    "title": "Compelling headline (max 60 chars)",
    "description": "Value proposition (max 200 chars)",
    "ctaText": "Action button text (max 25 chars)"
  },
  "benefits": {
    "title": "Section title",
    "description": "Section description",
    "benefits": [
      {"title": "Benefit 1", "description": "Description", "icon": "icon-name"},
      // 3-6 benefits total
    ]
  },
  "features": {
    "title": "Features section title",
    "description": "Features description",
    "features": ["Feature 1", "Feature 2", ...] // 3-8 features
  },
  "designSystem": {
    "colorScheme": {
      "primary": "#hex", "secondary": "#hex", "accent": "#hex",
      "background": "#hex", "text": "#hex", "textLight": "#hex"
    },
    "typography": {
      "headingFont": "Font name", "bodyFont": "Font name"
    },
    "style": "modern|classic|minimalist|bold|elegant|playful",
    "industry": "Industry category"
  }
}`;

  const completion = await this.openai.chat.completions.create({
    model: this.MODEL,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: prompt }
    ],
    max_tokens: this.MAX_TOKENS,
    temperature: this.TEMPERATURE
  });

  return JSON.parse(completion.choices[0].message.content);
}
```

##### Section Editing
```typescript
async function editSection(currentContent: any, sectionType: string, instruction: string): Promise<any> {
  const editPrompt = `Modify the ${sectionType} section based on this instruction: "${instruction}"

Current content:
${JSON.stringify(currentContent, null, 2)}

Return the updated content in the same JSON format, making only the necessary changes to fulfill the instruction while maintaining consistency with the overall design.`;

  const completion = await this.openai.chat.completions.create({
    model: this.MODEL,
    messages: [
      { role: 'system', content: 'You are a landing page editor. Modify content according to user instructions while maintaining quality and consistency.' },
      { role: 'user', content: editPrompt }
    ],
    max_tokens: this.MAX_TOKENS,
    temperature: this.TEMPERATURE
  });

  return JSON.parse(completion.choices[0].message.content);
}
```

### AI Response Processing

#### Content Validation
```typescript
function validateAIResponse(content: any): boolean {
  // Schema validation
  const requiredFields = ['hero', 'benefits', 'features', 'designSystem'];
  const hasAllFields = requiredFields.every(field => content[field]);

  // Content quality checks
  const heroValid = content.hero?.title?.length <= 60 && content.hero?.description?.length <= 200;
  const benefitsValid = Array.isArray(content.benefits?.benefits) && content.benefits.benefits.length >= 3;
  const featuresValid = Array.isArray(content.features?.features) && content.features.features.length >= 3;

  return hasAllFields && heroValid && benefitsValid && featuresValid;
}
```

#### Error Recovery
```typescript
async function generateWithRetry(prompt: string, maxRetries: number = 3): Promise<ProjectContent> {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const content = await this.generateInitialContent(prompt);

      if (this.validateAIResponse(content)) {
        return content;
      }

      throw new Error('Invalid AI response structure');
    } catch (error) {
      if (attempt === maxRetries) {
        throw new Error(`AI generation failed after ${maxRetries} attempts: ${error.message}`);
      }

      // Wait before retry with exponential backoff
      await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
    }
  }
}
```

---

## Security Considerations

### Input Validation & Sanitization

#### API Request Validation
```typescript
// Input validation middleware
function validateProjectGeneration(req: Request, res: Response, next: NextFunction) {
  const { prompt, title } = req.body;

  // Validate prompt
  if (!prompt || typeof prompt !== 'string' || prompt.length > 1000) {
    return res.status(400).json({
      success: false,
      message: 'Invalid prompt: must be string with max 1000 characters'
    });
  }

  // Sanitize inputs
  req.body.prompt = prompt.trim();
  req.body.title = title?.trim() || `Landing Page - ${new Date().toLocaleDateString()}`;

  next();
}
```

#### MongoDB Injection Prevention
```typescript
// Mongoose schema validation
const ProjectSchema = new Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters'],
    validate: {
      validator: (title: string) => /^[a-zA-Z0-9\s\-_.]+$/.test(title),
      message: 'Title contains invalid characters'
    }
  },
  originalPrompt: {
    type: String,
    required: [true, 'Prompt is required'],
    trim: true,
    maxlength: [1000, 'Prompt cannot exceed 1000 characters']
  }
});
```

### API Security

#### Rate Limiting
```typescript
import rateLimit from 'express-rate-limit';

const generateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // limit each IP to 10 requests per windowMs
  message: {
    success: false,
    message: 'Too many generation requests, please try again later'
  }
});

app.use('/api/projects/generate', generateLimit);
```

#### CORS Configuration
```typescript
import cors from 'cors';

const corsOptions = {
  origin: process.env.NODE_ENV === 'production'
    ? ['https://yourdomain.com']
    : ['http://localhost:3000'],
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
};

app.use(cors(corsOptions));
```

### Data Protection

#### Environment Variables
```bash
# Required environment variables
MONGODB_URI=mongodb://localhost:27017/fullstack-app
OPENAI_API_KEY=your_openai_api_key_here
NODE_ENV=development|production
PORT=5000

# Optional security headers
HELMET_CSP_DIRECTIVES=...
SESSION_SECRET=random_session_secret
```

#### Content Security Policy
```typescript
import helmet from 'helmet';

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"], // Required for dynamic styles
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "https://api.openai.com"]
    }
  }
}));
```

---

## Performance Optimizations

### Frontend Optimizations

#### Component Memoization
```typescript
import React, { memo, useMemo, useCallback } from 'react';

const ContentDisplay = memo(({ project, onProjectUpdate }: ContentDisplayProps) => {
  // Memoize heavy computations
  const dynamicStyles = useMemo(() => {
    if (!project?.designSystem) return '';
    return DynamicStyleManager.generateStyles(project.designSystem);
  }, [project?.designSystem]);

  // Memoize callbacks to prevent unnecessary re-renders
  const handleStyleUpdate = useCallback((newStyles: string) => {
    DynamicStyleManager.injectStyles(newStyles);
  }, []);

  return (
    <div className="content-display">
      {/* Render content */}
    </div>
  );
});
```

#### Efficient Polling
```typescript
const POLLING_CONFIG = {
  MAX_ATTEMPTS: 30,
  INTERVAL_MS: 1000,
  TIMEOUT_MS: 30000
} as const;

function pollForUpdates(projectId: string) {
  let attempts = 0;
  let timeoutId: NodeJS.Timeout;

  const poll = async () => {
    if (attempts >= POLLING_CONFIG.MAX_ATTEMPTS) {
      clearTimeout(timeoutId);
      return;
    }

    try {
      const response = await projectApi.getProject(projectId);

      if (response.success && response.data && !response.data.isGenerating) {
        clearTimeout(timeoutId);
        // Update complete
        return;
      }
    } catch (error) {
      clearTimeout(timeoutId);
      console.error('Polling failed:', error);
      return;
    }

    attempts++;
    timeoutId = setTimeout(poll, POLLING_CONFIG.INTERVAL_MS);
  };

  poll();
}
```

### Backend Optimizations

#### Database Indexing Strategy
```typescript
// Compound indexes for efficient queries
ProjectSchema.index({ currentVersionId: 1 });
ProjectSchema.index({ createdAt: -1 });

ProjectVersionSchema.index({ projectId: 1, versionNumber: 1 }, { unique: true });
ProjectVersionSchema.index({ projectId: 1, createdAt: -1 });
ProjectVersionSchema.index({ parentVersionId: 1 });

EditOperationSchema.index({ projectId: 1, createdAt: -1 });
EditOperationSchema.index({ fromVersionId: 1 });
EditOperationSchema.index({ toVersionId: 1 });
```

#### Response Caching
```typescript
import NodeCache from 'node-cache';

const cache = new NodeCache({ stdTTL: 300 }); // 5 minute cache

async function getCachedProject(projectId: string): Promise<any> {
  const cacheKey = `project:${projectId}`;
  const cached = cache.get(cacheKey);

  if (cached) {
    return cached;
  }

  const project = await getProjectWithVersion(projectId);
  cache.set(cacheKey, project);

  return project;
}
```

#### Async Processing
```typescript
// Background AI generation
async function generateProjectAsync(projectId: string, prompt: string) {
  try {
    // Set generation flag
    await Project.findByIdAndUpdate(projectId, { isGenerating: true });

    // Generate content asynchronously
    const content = await AIService.generateInitialContent(prompt);

    // Create version
    const version = await createNewVersion(projectId, content);

    // Update project
    await Project.findByIdAndUpdate(projectId, {
      currentVersionId: version._id,
      isGenerating: false
    });

  } catch (error) {
    // Ensure flag is cleared on error
    await Project.findByIdAndUpdate(projectId, { isGenerating: false });
    console.error('Background generation failed:', error);
  }
}
```

### Memory Management

#### Large Object Handling
```typescript
// Limit response size for large projects
function sanitizeProjectResponse(project: any): any {
  return {
    ...project,
    // Remove potentially large fields that aren't needed by frontend
    __v: undefined,
    _id: project._id.toString(),
    // Ensure design system assets are optimized
    designSystem: {
      ...project.designSystem,
      // Optimize font URLs and other assets
    }
  };
}
```

---

## Error Handling

### Frontend Error Boundaries

#### React Error Boundary
```typescript
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Application error:', error, errorInfo);
    // Log to error reporting service
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary">
          <h2>Something went wrong</h2>
          <p>Please refresh the page and try again.</p>
          {process.env.NODE_ENV === 'development' && (
            <pre>{this.state.error?.stack}</pre>
          )}
        </div>
      );
    }

    return this.props.children;
  }
}
```

#### API Error Handling
```typescript
// Centralized error handling for API calls
async function handleApiCall<T>(apiCall: () => Promise<T>): Promise<T> {
  try {
    return await apiCall();
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const message = error.response?.data?.message || error.message;
      throw new Error(`API Error: ${message}`);
    }
    throw error;
  }
}

// Usage in components
async function handleEditProject() {
  try {
    setIsEditing(true);

    const response = await handleApiCall(() =>
      projectApi.editProject(workingProject._id, editData)
    );

    if (response.success) {
      // Handle success
    } else {
      addChatMessage('assistant', 'Edit failed. Please try again.');
    }
  } catch (error) {
    addChatMessage('assistant', `Error: ${error.message}`);
  } finally {
    setIsEditing(false);
  }
}
```

### Backend Error Handling

#### Global Error Handler
```typescript
function errorHandler(error: Error, req: Request, res: Response, next: NextFunction) {
  console.error('Server error:', error);

  // Validation errors
  if (error.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      error: Object.values((error as any).errors).map((e: any) => e.message)
    });
  }

  // MongoDB errors
  if (error.name === 'MongoError' || error.name === 'MongooseError') {
    return res.status(500).json({
      success: false,
      message: 'Database error',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }

  // OpenAI API errors
  if (error.message.includes('OpenAI')) {
    return res.status(503).json({
      success: false,
      message: 'AI service temporarily unavailable',
      error: 'Please try again in a few moments'
    });
  }

  // Default error
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
  });
}
```

#### Graceful Degradation
```typescript
// Fallback content for AI failures
const FALLBACK_CONTENT = {
  hero: {
    title: "Welcome to Our Landing Page",
    description: "We're working on something amazing. Please try again in a moment.",
    ctaText: "Learn More"
  },
  benefits: {
    title: "Why Choose Us",
    description: "We provide exceptional value and service.",
    benefits: [
      { title: "Quality", description: "High-quality solutions" },
      { title: "Reliability", description: "Dependable service" },
      { title: "Support", description: "24/7 customer support" }
    ]
  },
  features: {
    title: "Features",
    description: "Everything you need to succeed.",
    features: ["Feature 1", "Feature 2", "Feature 3"]
  }
};

async function generateWithFallback(prompt: string): Promise<any> {
  try {
    return await AIService.generateInitialContent(prompt);
  } catch (error) {
    console.warn('AI generation failed, using fallback content:', error);
    return {
      ...FALLBACK_CONTENT,
      designSystem: getDefaultDesignSystem()
    };
  }
}
```

---

## Testing Strategy

### Frontend Testing

#### Component Testing with React Testing Library
```typescript
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { InputSidebar } from '../components/InputSidebar';

describe('InputSidebar', () => {
  const mockProps = {
    currentProject: null,
    onProjectUpdate: jest.fn()
  };

  test('renders initial prompt interface when no project', () => {
    render(<InputSidebar {...mockProps} />);

    expect(screen.getByText('AI Landing Page Assistant')).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/describe your business/i)).toBeInTheDocument();
    expect(screen.getByText('Generate Landing Page')).toBeInTheDocument();
  });

  test('handles project generation flow', async () => {
    const mockGenerate = jest.spyOn(projectApi, 'generateProject').mockResolvedValue({
      success: true,
      data: mockProject
    });

    render(<InputSidebar {...mockProps} />);

    const input = screen.getByPlaceholderText(/describe your business/i);
    const button = screen.getByText('Generate Landing Page');

    fireEvent.change(input, { target: { value: 'Coffee shop' } });
    fireEvent.click(button);

    await waitFor(() => {
      expect(mockGenerate).toHaveBeenCalledWith({
        prompt: 'Coffee shop',
        title: expect.stringMatching(/Landing Page/)
      });
    });
  });

  test('displays chat messages correctly', () => {
    const propsWithProject = {
      ...mockProps,
      currentProject: mockProject
    };

    render(<InputSidebar {...propsWithProject} />);

    // Should show chat interface
    expect(screen.getByText('Make Edits')).toBeInTheDocument();
  });
});
```

#### Integration Testing
```typescript
describe('Chat Integration Tests', () => {
  test('complete generation and edit flow', async () => {
    const { rerender } = render(<App />);

    // Initial generation
    const promptInput = screen.getByPlaceholderText(/describe your business/i);
    fireEvent.change(promptInput, { target: { value: 'Coffee shop' } });
    fireEvent.click(screen.getByText('Generate Landing Page'));

    // Wait for generation to complete
    await waitFor(() => {
      expect(screen.getByText(/your landing page is ready/i)).toBeInTheDocument();
    });

    // Start edit process
    fireEvent.click(screen.getByText('Make Edits'));

    // Select hero section
    fireEvent.click(screen.getByLabelText('Hero Section'));

    // Enter edit instruction
    const editInput = screen.getByPlaceholderText(/describe what changes/i);
    fireEvent.change(editInput, { target: { value: 'Make it more modern' } });

    // Apply changes
    fireEvent.click(screen.getByText('Apply Changes'));

    // Verify edit completion
    await waitFor(() => {
      expect(screen.getByText(/updated the hero section/i)).toBeInTheDocument();
    });
  });
});
```

### Backend Testing

#### Unit Testing with Jest
```typescript
describe('AIService', () => {
  describe('generateInitialContent', () => {
    test('generates valid content structure', async () => {
      const mockResponse = {
        choices: [{
          message: {
            content: JSON.stringify({
              hero: { title: 'Test', description: 'Test desc', ctaText: 'Test CTA' },
              benefits: { title: 'Benefits', description: 'Desc', benefits: [] },
              features: { title: 'Features', description: 'Desc', features: [] },
              designSystem: { colorScheme: {}, typography: {}, style: 'modern', industry: 'test' }
            })
          }
        }]
      };

      jest.spyOn(AIService['openai'].chat.completions, 'create').mockResolvedValue(mockResponse);

      const result = await AIService.generateInitialContent('Test prompt');

      expect(result).toHaveProperty('hero');
      expect(result).toHaveProperty('benefits');
      expect(result).toHaveProperty('features');
      expect(result).toHaveProperty('designSystem');
    });

    test('handles API errors gracefully', async () => {
      jest.spyOn(AIService['openai'].chat.completions, 'create').mockRejectedValue(new Error('API Error'));

      await expect(AIService.generateInitialContent('Test')).rejects.toThrow('API Error');
    });
  });
});
```

#### API Testing with Supertest
```typescript
import request from 'supertest';
import app from '../server';

describe('Project API', () => {
  describe('POST /api/projects/generate', () => {
    test('creates project successfully', async () => {
      const response = await request(app)
        .post('/api/projects/generate')
        .send({
          prompt: 'A coffee shop landing page',
          title: 'Test Project'
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('_id');
      expect(response.body.data.title).toBe('Test Project');
      expect(response.body.data.isGenerating).toBe(true);
    });

    test('validates required fields', async () => {
      const response = await request(app)
        .post('/api/projects/generate')
        .send({})
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toMatch(/validation/i);
    });
  });

  describe('POST /api/projects/:id/edit', () => {
    test('creates new version on edit', async () => {
      // First create a project
      const createResponse = await request(app)
        .post('/api/projects/generate')
        .send({ prompt: 'Test', title: 'Test' });

      const projectId = createResponse.body.data._id;

      // Wait for generation to complete (in real test, mock this)
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Edit the project
      const editResponse = await request(app)
        .post(`/api/projects/${projectId}/edit`)
        .send({
          sectionType: 'hero',
          elementType: 'general',
          instruction: 'Make it more modern'
        })
        .expect(200);

      expect(editResponse.body.success).toBe(true);
      expect(editResponse.body.data).toHaveProperty('hero');
    });
  });
});
```

### End-to-End Testing

#### Cypress Tests
```typescript
describe('Landing Page Generator E2E', () => {
  beforeEach(() => {
    cy.visit('/');
    cy.intercept('GET', '/api/health').as('healthCheck');
    cy.wait('@healthCheck');
  });

  it('completes full generation and edit cycle', () => {
    // Generate initial project
    cy.get('[data-testid="prompt-input"]').type('A modern coffee shop with cozy atmosphere');
    cy.get('[data-testid="generate-button"]').click();

    // Wait for generation to complete
    cy.contains('Your landing page is ready!', { timeout: 30000 }).should('be.visible');

    // Verify content is displayed
    cy.get('[data-testid="hero-section"]').should('be.visible');
    cy.get('[data-testid="benefits-section"]').should('be.visible');
    cy.get('[data-testid="features-section"]').should('be.visible');

    // Start edit process
    cy.contains('Make Edits').click();

    // Select hero section for editing
    cy.get('[data-testid="hero-checkbox"]').check();

    // Enter edit instruction
    cy.get('[data-testid="edit-instruction"]').type('Make the hero section more vibrant and energetic');

    // Apply changes
    cy.get('[data-testid="apply-changes"]').click();

    // Verify edit completion
    cy.contains('Updated the hero section', { timeout: 15000 }).should('be.visible');

    // Test revert functionality
    cy.get('[data-testid="revert-button"]').first().click();
    cy.contains('Reverted to previous version').should('be.visible');
  });

  it('handles errors gracefully', () => {
    // Mock API error
    cy.intercept('POST', '/api/projects/generate', { forceNetworkError: true }).as('generateError');

    cy.get('[data-testid="prompt-input"]').type('Test prompt');
    cy.get('[data-testid="generate-button"]').click();

    cy.wait('@generateError');
    cy.contains('encountered an error').should('be.visible');
  });
});
```

---

## Deployment Architecture

### Development Environment

#### Local Development Setup
```bash
# Prerequisites
node -v  # v18+
npm -v   # v8+
mongod --version  # v5+

# Environment setup
git clone <repository>
cd fullstack-app

# Backend setup
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and OpenAI API key
npm run dev

# Frontend setup (new terminal)
cd frontend
npm install
npm start
```

#### Docker Development Environment
```dockerfile
# docker-compose.yml
version: '3.8'
services:
  mongodb:
    image: mongo:5
    ports:
      - "27017:27017"
    volumes:
      - mongodb_data:/data/db
    environment:
      MONGO_INITDB_DATABASE: fullstack-app

  backend:
    build: ./backend
    ports:
      - "5000:5000"
    environment:
      MONGODB_URI: mongodb://mongodb:27017/fullstack-app
      OPENAI_API_KEY: ${OPENAI_API_KEY}
    depends_on:
      - mongodb
    volumes:
      - ./backend:/app
      - /app/node_modules

  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    environment:
      REACT_APP_API_URL: http://localhost:5000/api
    volumes:
      - ./frontend:/app
      - /app/node_modules

volumes:
  mongodb_data:
```

### Production Deployment

#### Backend Deployment (Node.js)
```dockerfile
# backend/Dockerfile
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./
RUN npm ci --only=production

# Copy source code
COPY . .

# Build TypeScript
RUN npm run build

# Create non-root user
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nodejs -u 1001
USER nodejs

EXPOSE 5000

CMD ["npm", "start"]
```

#### Frontend Deployment (Static Build)
```dockerfile
# frontend/Dockerfile
FROM node:18-alpine as builder

WORKDIR /app
COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# Production serve
FROM nginx:alpine
COPY --from=builder /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

#### Kubernetes Deployment
```yaml
# k8s/deployment.yml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: fullstack-app-backend
spec:
  replicas: 3
  selector:
    matchLabels:
      app: fullstack-app-backend
  template:
    metadata:
      labels:
        app: fullstack-app-backend
    spec:
      containers:
      - name: backend
        image: fullstack-app-backend:latest
        ports:
        - containerPort: 5000
        env:
        - name: MONGODB_URI
          valueFrom:
            secretKeyRef:
              name: app-secrets
              key: mongodb-uri
        - name: OPENAI_API_KEY
          valueFrom:
            secretKeyRef:
              name: app-secrets
              key: openai-api-key
        resources:
          limits:
            memory: "512Mi"
            cpu: "500m"
          requests:
            memory: "256Mi"
            cpu: "250m"

---
apiVersion: v1
kind: Service
metadata:
  name: fullstack-app-backend-service
spec:
  selector:
    app: fullstack-app-backend
  ports:
  - protocol: TCP
    port: 80
    targetPort: 5000
  type: LoadBalancer
```

### Cloud Infrastructure

#### AWS Architecture
```
┌─────────────────────────────────────────────────────────────┐
│                        AWS Cloud                            │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐     │
│  │   Route 53  │    │     ALB     │    │  CloudFront │     │
│  │   (DNS)     │    │ (Load Bal.) │    │    (CDN)    │     │
│  └─────────────┘    └─────────────┘    └─────────────┘     │
│         │                   │                   │          │
│         └───────────────────┼───────────────────┘          │
│                             │                              │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                   ECS Cluster                       │   │
│  │  ┌─────────────┐    ┌─────────────┐                │   │
│  │  │   Backend   │    │   Backend   │                │   │
│  │  │  Service    │    │  Service    │                │   │
│  │  │   (Task)    │    │   (Task)    │                │   │
│  │  └─────────────┘    └─────────────┘                │   │
│  └─────────────────────────────────────────────────────┘   │
│                             │                              │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                 DocumentDB                          │   │
│  │               (MongoDB)                             │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

#### Environment Configuration
```bash
# Production environment variables
NODE_ENV=production
PORT=5000

# Database
MONGODB_URI=mongodb+srv://cluster.mongodb.net/fullstack-app

# External APIs
OPENAI_API_KEY=sk-...

# Security
CORS_ORIGIN=https://yourdomain.com
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Monitoring
LOG_LEVEL=info
SENTRY_DSN=https://...
```

### Monitoring & Logging

#### Application Monitoring
```typescript
import winston from 'winston';
import * as Sentry from '@sentry/node';

// Configure logging
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' }),
    new winston.transports.Console({
      format: winston.format.simple()
    })
  ]
});

// Configure error tracking
Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV
});

// Health check endpoint
app.get('/health', (req, res) => {
  const healthcheck = {
    uptime: process.uptime(),
    message: 'OK',
    timestamp: Date.now(),
    mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  };

  res.status(200).json(healthcheck);
});
```

#### Performance Metrics
```typescript
import prometheus from 'prom-client';

// Create metrics
const httpRequestDuration = new prometheus.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status']
});

const aiGenerationDuration = new prometheus.Histogram({
  name: 'ai_generation_duration_seconds',
  help: 'Duration of AI content generation in seconds'
});

// Middleware to track HTTP metrics
app.use((req, res, next) => {
  const start = Date.now();

  res.on('finish', () => {
    const duration = (Date.now() - start) / 1000;
    httpRequestDuration
      .labels(req.method, req.route?.path || req.path, res.statusCode.toString())
      .observe(duration);
  });

  next();
});

// Metrics endpoint
app.get('/metrics', (req, res) => {
  res.set('Content-Type', prometheus.register.contentType);
  res.end(prometheus.register.metrics());
});
```

---

This comprehensive design documentation provides a complete technical blueprint for understanding, maintaining, and extending the AI Landing Page Generator application. Each section includes practical implementation details, code examples, and architectural decisions that shape the system's behavior and capabilities.