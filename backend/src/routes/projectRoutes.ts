import express from 'express';
import Project from '../models/Project';
import ProjectVersion from '../models/ProjectVersion';
import EditOperation from '../models/EditOperation';
import { AIService } from '../services/aiService';

const router = express.Router();

// Function to intelligently update section styles based on design system changes
function updateSectionStylesFromDesignSystem(project: any) {
  if (!project.designSystem?.colorScheme) return;

  const { colorScheme } = project.designSystem;

  // Update design system gradient fields to ensure consistency
  colorScheme.benefitsGradientStart = colorScheme.primary;
  colorScheme.benefitsGradientEnd = colorScheme.accent;
  colorScheme.featuresGradientStart = colorScheme.secondary;
  colorScheme.featuresGradientEnd = colorScheme.primary;

  // Update Hero section style
  if (project.hero) {
    if (!project.hero.style) project.hero.style = {};
    project.hero.style.gradientStart = colorScheme.primary;
    project.hero.style.gradientEnd = colorScheme.secondary;
    project.hero.style.titleColor = '#ffffff';
    project.hero.style.textColor = 'rgba(255, 255, 255, 0.9)';
    project.hero.style.accentColor = colorScheme.accent;
  }

  // Update Benefits section style
  if (project.benefits) {
    if (!project.benefits.style) project.benefits.style = {};
    project.benefits.style.gradientStart = colorScheme.primary;
    project.benefits.style.gradientEnd = colorScheme.accent;
    project.benefits.style.titleColor = '#ffffff';
    project.benefits.style.textColor = 'rgba(255, 255, 255, 0.9)';
    project.benefits.style.accentColor = colorScheme.accent;
  }

  // Update Features section style
  if (project.features) {
    if (!project.features.style) project.features.style = {};
    project.features.style.gradientStart = colorScheme.secondary;
    project.features.style.gradientEnd = colorScheme.primary;
    project.features.style.titleColor = '#ffffff';
    project.features.style.textColor = 'rgba(255, 255, 255, 0.9)';
    project.features.style.accentColor = colorScheme.accent;
  }
}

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

// Get project metadata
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

// Get current project version with content
router.get('/:id/current', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    if (!project.currentVersionId) {
      // Return project metadata with empty content for generating projects
      return res.json({
        success: true,
        data: {
          _id: project._id,
          title: project.title,
          originalPrompt: project.originalPrompt,
          isGenerating: project.isGenerating,
          createdAt: project.createdAt,
          updatedAt: project.updatedAt
        }
      });
    }

    const currentVersion = await ProjectVersion.findById(project.currentVersionId);

    if (!currentVersion) {
      return res.status(404).json({
        success: false,
        message: 'Current version not found'
      });
    }

    // Combine project metadata with current version content
    const fullProject = {
      _id: project._id,
      title: project.title,
      originalPrompt: project.originalPrompt,
      hero: currentVersion.hero,
      benefits: currentVersion.benefits,
      features: currentVersion.features,
      designSystem: currentVersion.designSystem,
      isGenerating: project.isGenerating,
      createdAt: project.createdAt,
      updatedAt: project.updatedAt,
      currentVersionId: project.currentVersionId
    };

    res.json({
      success: true,
      data: fullProject
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch current project version',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Classify element type using AI
router.post('/classify-element', async (req, res) => {
  try {
    const { instruction, sectionType } = req.body;

    if (!instruction || !sectionType) {
      return res.status(400).json({
        success: false,
        message: 'instruction and sectionType are required'
      });
    }

    const elementType = await AIService.classifyElementType(instruction.trim(), sectionType);

    res.json({
      success: true,
      data: { elementType }
    });
  } catch (error) {
    console.error('Element classification failed:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to classify element type',
      error: error instanceof Error ? error.message : 'Unknown error',
      data: { elementType: 'general' } // Fallback to general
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

        // Create version object with generated content
        const versionData = {
          hero: generatedContent.hero,
          benefits: generatedContent.benefits,
          features: generatedContent.features,
          designSystem: generatedContent.designSystem
        };

        // Update section styles to match the generated design system
        updateSectionStylesFromDesignSystem(versionData);

        // Generate hero background image if description is provided
       if (generatedContent.hero.backgroundImage) {
          const imageUrl = await AIService.generateHeroImage(generatedContent.hero.backgroundImage);
          if (imageUrl) {
            versionData.hero.backgroundImage = imageUrl;
          }
        }

        // Create the first version
        const firstVersion = new ProjectVersion({
          projectId: String(project._id as any),
          versionNumber: 1,
          hero: versionData.hero,
          benefits: versionData.benefits,
          features: versionData.features,
          designSystem: versionData.designSystem,
          commitMessage: 'Initial AI generation',
          isGenerated: true
        });

        await firstVersion.save();

        // Update project to point to the first version
        project.currentVersionId = String(firstVersion._id as any);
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

// Edit from current version (maintains compatibility)
router.post('/:id/edit', async (req, res) => {
  try {
    const { sectionType, elementType, instruction } = req.body;
    console.log('Edit request:', { sectionType, elementType, instruction: instruction.substring(0, 50) + '...' });

    if (!sectionType || !elementType || !instruction) {
      return res.status(400).json({
        success: false,
        message: 'sectionType, elementType, and instruction are required'
      });
    }

    // Validate elementType
    const validElementTypes = ['general', 'title', 'description', 'cta', 'image', 'style', 'benefits-list', 'features-list'];
    if (!validElementTypes.includes(elementType)) {
      return res.status(400).json({
        success: false,
        message: `Invalid elementType. Must be one of: ${validElementTypes.join(', ')}`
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

    if (!project.currentVersionId) {
      return res.status(400).json({
        success: false,
        message: 'Project has no current version'
      });
    }

    // Use the version-based edit route
    return await editFromVersion(req.params.id, project.currentVersionId, req.body, res);
  } catch (error) {
    console.error('Edit project error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to edit project',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Edit from specific version
router.post('/:id/versions/:versionId/edit', async (req, res) => {
  try {
    return await editFromVersion(req.params.id, req.params.versionId, req.body, res);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to edit from version',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Helper function to edit from a specific version
async function editFromVersion(projectId: string, baseVersionId: string, editData: any, res: any) {
  const { sectionType, elementType, instruction } = editData;

  if (!sectionType || !elementType || !instruction) {
    return res.status(400).json({
      success: false,
      message: 'sectionType, elementType, and instruction are required'
    });
  }

  // Validate elementType
  const validElementTypes = ['general', 'title', 'description', 'cta', 'image', 'style', 'benefits-list', 'features-list'];
  if (!validElementTypes.includes(elementType)) {
    return res.status(400).json({
      success: false,
      message: `Invalid elementType. Must be one of: ${validElementTypes.join(', ')}`
    });
  }

  const project = await Project.findById(projectId);
  const baseVersion = await ProjectVersion.findById(baseVersionId);

  if (!project) {
    return res.status(404).json({
      success: false,
      message: 'Project not found'
    });
  }

  if (!baseVersion) {
    return res.status(404).json({
      success: false,
      message: 'Base version not found'
    });
  }

  if (project.isGenerating) {
    return res.status(400).json({
      success: false,
      message: 'Project is currently being generated'
    });
  }

  // Get current section content from base version
  let currentContent;
  switch (sectionType) {
    case 'hero':
      currentContent = baseVersion.hero;
      break;
    case 'benefits':
      currentContent = baseVersion.benefits;
      break;
    case 'features':
      currentContent = baseVersion.features;
      break;
    case 'design':
      currentContent = baseVersion.designSystem;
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
      message: 'Section not found in base version'
    });
  }

  // Generate new content using AI
  const updatedContent = await AIService.editSection(
    sectionType,
    elementType,
    currentContent,
    instruction
  );

  // Get next version number
  const latestVersion = await ProjectVersion.findOne({ projectId })
    .sort({ versionNumber: -1 });
  const nextVersionNumber = latestVersion ? latestVersion.versionNumber + 1 : 1;

  // Create new version with updated content
  const newVersionData = {
    projectId,
    versionNumber: nextVersionNumber,
    parentVersionId: baseVersionId,
    hero: baseVersion.hero,
    benefits: baseVersion.benefits,
    features: baseVersion.features,
    designSystem: baseVersion.designSystem,
    commitMessage: `Edit ${sectionType}: ${instruction.substring(0, 50)}${instruction.length > 50 ? '...' : ''}`,
    isGenerated: false
  };

  // Update the specific section with AI-generated content
  switch (sectionType) {
    case 'hero':
      newVersionData.hero = updatedContent;
      break;
    case 'benefits':
      newVersionData.benefits = updatedContent;
      break;
    case 'features':
      newVersionData.features = updatedContent;
      break;
    case 'design':
      newVersionData.designSystem = updatedContent;
      // Update section styles to match new design system
      updateSectionStylesFromDesignSystem(newVersionData);
      break;
  }

  const newVersion = new ProjectVersion(newVersionData);
  await newVersion.save();

  // Create edit operation record
  const editOperation = new EditOperation({
    projectId,
    fromVersionId: baseVersionId,
    toVersionId: String(newVersion._id as any),
    sectionType,
    elementType,
    instruction
  });
  await editOperation.save();

  // Update project current version
  project.currentVersionId = String(newVersion._id as any);
  await project.save();

  // Return combined project data
  const fullProject = {
    _id: project._id,
    title: project.title,
    originalPrompt: project.originalPrompt,
    hero: newVersion.hero,
    benefits: newVersion.benefits,
    features: newVersion.features,
    designSystem: newVersion.designSystem,
    isGenerating: project.isGenerating,
    createdAt: project.createdAt,
    updatedAt: project.updatedAt,
    currentVersionId: project.currentVersionId
  };

  res.json({
    success: true,
    data: fullProject
  });
}

// Get all versions for a project
router.get('/:id/versions', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    const versions = await ProjectVersion.find({ projectId: req.params.id })
      .sort({ versionNumber: 1 })
      .select('_id versionNumber parentVersionId commitMessage isGenerated createdAt');

    res.json({
      success: true,
      data: {
        project: {
          _id: project._id,
          title: project.title,
          currentVersionId: project.currentVersionId
        },
        versions
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch project versions',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Get specific version content
router.get('/:id/versions/:versionId', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    const version = await ProjectVersion.findById(req.params.versionId);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    if (!version || version.projectId !== req.params.id) {
      return res.status(404).json({
        success: false,
        message: 'Version not found'
      });
    }

    // Combine project metadata with version content
    const fullProject = {
      _id: project._id,
      title: project.title,
      originalPrompt: project.originalPrompt,
      hero: version.hero,
      benefits: version.benefits,
      features: version.features,
      designSystem: version.designSystem,
      isGenerating: project.isGenerating,
      createdAt: project.createdAt,
      updatedAt: project.updatedAt
    };

    res.json({
      success: true,
      data: fullProject
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch version',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Revert to specific version
router.post('/:id/versions/:versionId/revert', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    const version = await ProjectVersion.findById(req.params.versionId);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    if (!version || version.projectId !== req.params.id) {
      return res.status(404).json({
        success: false,
        message: 'Version not found'
      });
    }

    // Update project's current version
    project.currentVersionId = req.params.versionId;
    await project.save();

    // Combine project metadata with reverted version content
    const fullProject = {
      _id: project._id,
      title: project.title,
      originalPrompt: project.originalPrompt,
      hero: version.hero,
      benefits: version.benefits,
      features: version.features,
      designSystem: version.designSystem,
      isGenerating: project.isGenerating,
      createdAt: project.createdAt,
      updatedAt: project.updatedAt
    };

    res.json({
      success: true,
      data: fullProject,
      message: `Reverted to version ${version.versionNumber}`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to revert to version',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Get project history (edit operations)
router.get('/:id/history', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    const versions = await ProjectVersion.find({ projectId: req.params.id })
      .sort({ versionNumber: 1 })
      .select('_id versionNumber parentVersionId commitMessage isGenerated createdAt');

    const editOperations = await EditOperation.find({ projectId: req.params.id })
      .sort({ createdAt: 1 });

    res.json({
      success: true,
      data: {
        project: {
          _id: project._id,
          title: project.title,
          currentVersionId: project.currentVersionId
        },
        versions,
        editOperations
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch project history',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Delete project (also deletes all versions and edit operations)
router.delete('/:id', async (req, res) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    // Delete all associated versions and edit operations
    await ProjectVersion.deleteMany({ projectId: req.params.id });
    await EditOperation.deleteMany({ projectId: req.params.id });

    res.json({
      success: true,
      message: 'Project and all versions deleted successfully'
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