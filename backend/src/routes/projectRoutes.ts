import express from 'express';
import Project from '../models/Project';
import { AIService } from '../services/aiService';

const router = express.Router();

// Get all projects
router.get('/', async (req, res) => {
  try {
    const projects = await Project.find()
      .sort({ updatedAt: -1 })
      .limit(20);

    res.json({
      success: true,
      data: projects
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch projects',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Get single project
router.get('/:id', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    res.json({
      success: true,
      data: project
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch project',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Create new project with AI generation
router.post('/generate', async (req, res) => {
  try {
    const { prompt, title } = req.body;

    if (!prompt || !prompt.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Prompt is required'
      });
    }

    // Create project with generating status
    const project = new Project({
      title: title || `Project ${Date.now()}`,
      originalPrompt: prompt.trim(),
      isGenerating: true
    });

    await project.save();

    // Start AI generation in background
    setImmediate(async () => {
      try {
        const generatedContent = await AIService.generateInitialContent(prompt);

        project.hero = generatedContent.hero;
        project.benefits = generatedContent.benefits;
        project.features = generatedContent.features;
        project.designSystem = generatedContent.designSystem;

        // Generate hero background image if description is provided
        if (generatedContent.hero.backgroundImage) {
          const imageUrl = await AIService.generateHeroImage(generatedContent.hero.backgroundImage);
          if (imageUrl) {
            project.hero.backgroundImage = imageUrl;
          }
        }

        project.isGenerating = false;
        await project.save();
      } catch (error) {
        console.error('AI generation failed:', error);
        project.isGenerating = false;
        await project.save();
      }
    });

    res.json({
      success: true,
      data: project
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to create project',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Edit specific section
router.post('/:id/edit', async (req, res) => {
  try {
    const { sectionType, elementType, instruction } = req.body;

    if (!sectionType || !elementType || !instruction) {
      return res.status(400).json({
        success: false,
        message: 'sectionType, elementType, and instruction are required'
      });
    }

    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    if (project.isGenerating) {
      return res.status(400).json({
        success: false,
        message: 'Project is currently being generated'
      });
    }

    // Get current section content
    let currentContent;
    switch (sectionType) {
      case 'hero':
        currentContent = project.hero;
        break;
      case 'benefits':
        currentContent = project.benefits;
        break;
      case 'features':
        currentContent = project.features;
        break;
      case 'design':
        currentContent = project.designSystem;
        break;
      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid section type'
        });
    }

    if (!currentContent) {
      return res.status(400).json({
        success: false,
        message: 'Section not found'
      });
    }

    // Save edit to history
    project.editHistory.push({
      timestamp: new Date(),
      sectionType,
      elementType,
      instruction,
      previousContent: currentContent,
      newContent: null // Will be filled after AI response
    });

    // Generate new content
    const updatedContent = await AIService.editSection(
      sectionType,
      elementType,
      currentContent,
      instruction
    );

    // Update the section
    switch (sectionType) {
      case 'hero':
        project.hero = updatedContent;
        break;
      case 'benefits':
        project.benefits = updatedContent;
        break;
      case 'features':
        project.features = updatedContent;
        break;
      case 'design':
        project.designSystem = updatedContent;
        break;
    }

    // Update edit history with new content
    const lastEdit = project.editHistory[project.editHistory.length - 1];
    lastEdit.newContent = updatedContent;

    await project.save();

    res.json({
      success: true,
      data: project
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to edit project',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Delete project
router.delete('/:id', async (req, res) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    res.json({
      success: true,
      message: 'Project deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete project',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

export default router;