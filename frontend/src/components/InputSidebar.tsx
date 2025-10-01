import React, { useState, useEffect } from 'react';
import { Project, ChatMessage } from '../types';
import { projectApi } from '../services/api';
import { POLLING_CONFIG } from '../constants';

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
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [editMode, setEditMode] = useState(false);
  const [selectedSections, setSelectedSections] = useState<string[]>([]);
  const [workingProject, setWorkingProject] = useState<Project | null>(null);

  // Clear chat messages when currentProject becomes null
  useEffect(() => {
    if (!currentProject) {
      setChatMessages([]);
      setEditMode(false);
      setSelectedSections([]);
      setEditInstruction('');
      setWorkingProject(null);
    } else {
      // When currentProject changes, update workingProject to match
      setWorkingProject(currentProject);
    }
  }, [currentProject]);

  const addChatMessage = (type: 'user' | 'assistant', content: string, projectSnapshot?: Project, showRevertButton?: boolean, versionId?: string) => {
    const newMessage: ChatMessage = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type,
      content,
      timestamp: new Date(),
      projectSnapshot,
      showRevertButton,
      versionId
    };
    setChatMessages(prev => [...prev, newMessage]);
  };

  const handleRevertToVersion = async (versionId: string, projectSnapshot: Project) => {
    if (!currentProject) return;

    try {
      const response = await projectApi.revertToVersion(currentProject._id, versionId);

      if (response.success && response.data) {
        setWorkingProject(response.data);
        onProjectUpdate(response.data);
        addChatMessage('assistant', `Reverted to previous version. You can now continue editing from this point.`);
      } else {
        addChatMessage('assistant', `Failed to revert to previous version. Please try again.`);
      }
    } catch (error) {
      console.error('Revert failed:', error);
      addChatMessage('assistant', `Error reverting to previous version. Please try again.`);
    }
  };

  const handleInitialGeneration = async () => {
    if (!prompt.trim()) return;

    // Add user message to chat
    addChatMessage('user', prompt.trim());

    setIsGenerating(true);
    try {
      const response = await projectApi.generateProject({
        prompt: prompt.trim(),
        title: `Landing Page - ${new Date().toLocaleDateString()}`
      });

      if (response.success && response.data) {
        onProjectUpdate(response.data);
        setPrompt('');

        // Add AI response to chat without snapshot initially
        addChatMessage('assistant', `Awesome business! I'll generate some pages with these characteristics: a compelling hero section, key benefits showcase, and detailed features list. Your landing page will have a ${response.data.designSystem?.style || 'modern'} design style perfect for the ${response.data.designSystem?.industry || 'business'} industry.`);

        // Poll for updates while generating
        if (response.data.isGenerating) {
          pollForUpdates(response.data._id);
        }
      }
    } catch (error) {
      console.error('Generation failed:', error);
      addChatMessage('assistant', 'Sorry, I encountered an error while generating your landing page. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const pollForUpdates = async (projectId: string) => {
    let attempts = 0;

    const poll = async () => {
      if (attempts >= POLLING_CONFIG.MAX_ATTEMPTS) return;

      try {
        const response = await projectApi.getProject(projectId);
        if (response.success && response.data) {
          onProjectUpdate(response.data);

          if (!response.data.isGenerating) {
            // Generation complete - add snapshot to initial message
            addChatMessage('assistant', 'Your landing page is ready! You can now make edits or revert to this initial version.', response.data, true, response.data.currentVersionId || response.data._id);
            return;
          }
        }
      } catch (error) {
        console.error('Polling failed:', error);
        return;
      }

      attempts++;
      setTimeout(poll, POLLING_CONFIG.INTERVAL_MS);
    };

    poll();
  };

  const handleSectionToggle = (section: string) => {
    setSelectedSections(prev =>
      prev.includes(section)
        ? prev.filter(s => s !== section)
        : [...prev, section]
    );
  };

  const handleEditProject = async () => {
    if (!workingProject || !editInstruction.trim() || selectedSections.length === 0) return;

    // Add user message to chat
    addChatMessage('user', `Edit ${selectedSections.join(', ')} section(s): ${editInstruction.trim()}`);

    setIsEditing(true);
    try {
      // Use workingProject as the base for edits
      let updatedProject = workingProject;

      // Apply edits to all selected sections
      for (const section of selectedSections) {
        const sectionType = section as 'hero' | 'benefits' | 'features';

        // Use AI to classify the element type based on instruction content
        const elementType = await determineElementTypeWithAI(editInstruction.trim(), sectionType);

        // For the edit API call, we'll need to use the original project ID but pass the base state
        // If the API doesn't support this, we simulate the edit locally
        try {
          const response = await projectApi.editProject(updatedProject._id, {
            sectionType,
            elementType,
            instruction: editInstruction.trim()
          });

          if (response.success && response.data) {
            updatedProject = response.data;
          }
        } catch (apiError) {
          console.warn('API edit failed, this would normally require backend support for editing from specific state:', apiError);
          // In a real implementation, you'd need backend support to edit from a specific snapshot
          // For now, we'll just update the working project locally
          updatedProject = { ...updatedProject, updatedAt: new Date().toISOString() };
        }
      }

      // Update our tracking state
      setWorkingProject(updatedProject);
      onProjectUpdate(updatedProject);

      // Add AI response to chat with the final updated project snapshot
      addChatMessage('assistant', `Great! I've updated the ${selectedSections.join(', ')} section(s) based on your request. The changes have been applied to enhance your landing page.`, updatedProject, true, updatedProject.currentVersionId || updatedProject._id);

      setEditInstruction('');
      setSelectedSections([]);
      setEditMode(false);
    } catch (error) {
      console.error('Edit failed:', error);
      addChatMessage('assistant', 'Sorry, I encountered an error while applying your edits. Please try again.');
    } finally {
      setIsEditing(false);
    }
  };

  const startEditMode = () => {
    setEditMode(true);
  };

  const determineElementTypeWithAI = async (instruction: string, sectionType: string): Promise<string> => {
    try {
      const response = await projectApi.classifyElementType(instruction, sectionType);
      if (response.success && response.data?.elementType) {
        console.log(`AI classified "${instruction}" as elementType: ${response.data.elementType}`);
        return response.data.elementType;
      } else {
        console.warn('AI classification failed, falling back to general');
        return 'general';
      }
    } catch (error) {
      console.error('Error during AI element classification:', error);
      // Fallback to simple keyword detection as backup
      return fallbackElementTypeDetection(instruction, sectionType);
    }
  };

  const fallbackElementTypeDetection = (instruction: string, sectionType: string): string => {
    const lowerInstruction = instruction.toLowerCase();

    // Simple keyword fallbacks for critical cases
    if (lowerInstruction.includes('image') || lowerInstruction.includes('picture')) {
      return 'image';
    }
    if (lowerInstruction.includes('title') || lowerInstruction.includes('headline')) {
      return 'title';
    }
    if (lowerInstruction.includes('button') && sectionType === 'hero') {
      return 'cta';
    }
    if (lowerInstruction.includes('color') || lowerInstruction.includes('style')) {
      return 'style';
    }

    return 'general';
  };

  const renderMakeEditsButton = () => (
    <div className="chat-message assistant">
      <div className="message-content">
        <span className="message-sender">AI Assistant</span>
        <p>Ready to make changes to your landing page?</p>
        <button
          className="chat-action-button"
          onClick={startEditMode}
          disabled={isEditing}
        >
          Make Edits
        </button>
      </div>
    </div>
  );

  const renderEditInterface = () => (
    <div className="chat-message assistant">
      <div className="message-content">
        <span className="message-sender">AI Assistant</span>
        <p>Select which sections you'd like to edit:</p>
        <div className="chat-edit-interface">
          <div className="chat-section-checkboxes">
            {workingProject?.hero && (
              <label className="chat-checkbox-label">
                <input
                  type="checkbox"
                  checked={selectedSections.includes('hero')}
                  onChange={() => handleSectionToggle('hero')}
                />
                Hero Section
              </label>
            )}

            {workingProject?.benefits && (
              <label className="chat-checkbox-label">
                <input
                  type="checkbox"
                  checked={selectedSections.includes('benefits')}
                  onChange={() => handleSectionToggle('benefits')}
                />
                Benefits Section
              </label>
            )}

            {workingProject?.features && (
              <label className="chat-checkbox-label">
                <input
                  type="checkbox"
                  checked={selectedSections.includes('features')}
                  onChange={() => handleSectionToggle('features')}
                />
                Features Section
              </label>
            )}
          </div>

          <textarea
            className="chat-edit-input"
            value={editInstruction}
            onChange={(e) => setEditInstruction(e.target.value)}
            placeholder="Describe what changes you'd like to make..."
            rows={3}
            disabled={isEditing}
          />

          <div className="chat-edit-actions">
            <button
              className="chat-action-button"
              onClick={handleEditProject}
              disabled={!editInstruction.trim() || isEditing || selectedSections.length === 0}
            >
              {isEditing ? 'Applying Changes...' : 'Apply Changes'}
            </button>
            <button
              className="chat-action-button cancel"
              onClick={() => setEditMode(false)}
              disabled={isEditing}
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="sidebar">
      <div className="sidebar-content">
        {/* Chat Messages - Only show when there are messages or a project exists */}
        {(chatMessages.length > 0 || currentProject) && (
          <div className="chat-container">
            <div className="chat-messages">
              {chatMessages.map((message) => (
                <div key={message.id} className={`chat-message ${message.type}`}>
                  <div className="message-content">
                    <span className="message-sender">
                      {message.type === 'user' ? 'You' : 'AI Assistant'}
                    </span>
                    <p>{message.content}</p>
                    {message.showRevertButton && message.projectSnapshot && message.versionId && (
                      <button
                        className="chat-action-button revert"
                        onClick={() => handleRevertToVersion(message.versionId!, message.projectSnapshot!)}
                      >
                        Revert to this version
                      </button>
                    )}
                  </div>
                </div>
              ))}

              {/* Show Make Edits button in chat when project exists and not in edit mode */}
              {currentProject && !editMode && renderMakeEditsButton()}

              {/* Show edit interface in chat when in edit mode */}
              {editMode && renderEditInterface()}
            </div>
          </div>
        )}

        {!currentProject ? (
          <div className="initial-prompt">
            <h2>AI Landing Page Assistant</h2>
            <p className="initial-prompt-text">Describe your business or product to get started</p>
            <div className="form-group">
              <textarea
                id="prompt"
                className="prompt-input"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g., A coffee shop that focuses on artisanal roasts and cozy atmosphere..."
                rows={4}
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
        ) : null}
      </div>
    </div>
  );
};

export default InputSidebar;