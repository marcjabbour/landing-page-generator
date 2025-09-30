import React, { useState } from 'react';
import { Project } from '../App';
import { projectApi } from '../services/api';

interface InputSidebarProps {
  currentProject: Project | null;
  onProjectUpdate: (project: Project | null) => void;
}

const InputSidebar: React.FC<InputSidebarProps> = ({
  currentProject,
  onProjectUpdate
}) => {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [editInstruction, setEditInstruction] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  const handleInitialGeneration = async () => {
    if (!prompt.trim()) return;

    setIsGenerating(true);
    try {
      const response = await projectApi.generateProject({
        prompt: prompt.trim(),
        title: `Landing Page - ${new Date().toLocaleDateString()}`
      });

      if (response.success && response.data) {
        onProjectUpdate(response.data);
        setPrompt('');

        // Poll for updates while generating
        if (response.data.isGenerating) {
          pollForUpdates(response.data._id);
        }
      }
    } catch (error) {
      console.error('Generation failed:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const pollForUpdates = async (projectId: string) => {
    const maxAttempts = 30; // 30 seconds max
    let attempts = 0;

    const poll = async () => {
      if (attempts >= maxAttempts) return;

      try {
        const response = await projectApi.getProject(projectId);
        if (response.success && response.data) {
          onProjectUpdate(response.data);

          if (!response.data.isGenerating) {
            return; // Generation complete
          }
        }
      } catch (error) {
        console.error('Polling failed:', error);
        return;
      }

      attempts++;
      setTimeout(poll, 1000); // Poll every second
    };

    poll();
  };

  const handleEditProject = async () => {
    if (!currentProject || !editInstruction.trim()) return;

    setIsEditing(true);
    try {
      // Determine section type based on instruction content
      let sectionType: 'hero' | 'benefits' | 'features' | 'design' = 'hero';
      const instruction = editInstruction.toLowerCase();

      if (instruction.includes('color') || instruction.includes('font') || instruction.includes('style') || instruction.includes('design')) {
        sectionType = 'design';
      } else if (instruction.includes('benefit')) {
        sectionType = 'benefits';
      } else if (instruction.includes('feature')) {
        sectionType = 'features';
      }

      const response = await projectApi.editProject(currentProject._id, {
        sectionType,
        elementType: 'general',
        instruction: editInstruction.trim()
      });

      if (response.success && response.data) {
        onProjectUpdate(response.data);
        setEditInstruction('');
      }
    } catch (error) {
      console.error('Edit failed:', error);
    } finally {
      setIsEditing(false);
    }
  };

  return (
    <div className="sidebar">
      <div className="sidebar-content">
        <h2>Create Landing Page</h2>

        {!currentProject ? (
          <div className="initial-prompt">
            <div className="form-group">
              <label htmlFor="prompt">
                Describe your business or product:
              </label>
              <textarea
                id="prompt"
                className="prompt-input"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g., A landing page for my coffee shop that focuses on artisanal roasts and cozy atmosphere..."
                rows={5}
                disabled={isGenerating}
              />
            </div>

            <button
              className="generate-btn"
              onClick={handleInitialGeneration}
              disabled={!prompt.trim() || isGenerating}
            >
              {isGenerating ? 'Generating...' : 'Generate Landing Page'}
            </button>
          </div>
        ) : (
          <div className="editing-mode">
            <div className="project-info">
              <h3>{currentProject.title}</h3>
              <p className="original-prompt">
                "{currentProject.originalPrompt}"
              </p>
              {currentProject.designSystem && (
                <div className="design-info">
                  <p><strong>Style:</strong> {currentProject.designSystem.style}</p>
                  <p><strong>Industry:</strong> {currentProject.designSystem.industry}</p>
                  <div className="color-preview">
                    <span
                      className="color-swatch"
                      style={{ backgroundColor: currentProject.designSystem.colorScheme.primary }}
                      title="Primary Color"
                    ></span>
                    <span
                      className="color-swatch"
                      style={{ backgroundColor: currentProject.designSystem.colorScheme.secondary }}
                      title="Secondary Color"
                    ></span>
                    <span
                      className="color-swatch"
                      style={{ backgroundColor: currentProject.designSystem.colorScheme.accent }}
                      title="Accent Color"
                    ></span>
                  </div>
                </div>
              )}
            </div>

            <div className="edit-section">
              <h4>Make Changes</h4>
              <div className="form-group">
                <textarea
                  className="edit-input"
                  value={editInstruction}
                  onChange={(e) => setEditInstruction(e.target.value)}
                  placeholder="e.g., Make the hero title more professional, change the color scheme to be more corporate, or use a more playful font..."
                  rows={3}
                  disabled={isEditing}
                />
              </div>
              <button
                className="edit-btn"
                onClick={handleEditProject}
                disabled={!editInstruction.trim() || isEditing}
              >
                {isEditing ? 'Applying Changes...' : 'Apply Changes'}
              </button>
            </div>

            <div className="project-actions">
              <button
                className="new-project-btn"
                onClick={() => onProjectUpdate(null)}
              >
                New Project
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default InputSidebar;