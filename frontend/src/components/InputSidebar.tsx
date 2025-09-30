import React, { useState, useEffect } from 'react';
import { Project } from '../App';
import { projectApi } from '../services/api';

interface ChatMessage {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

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

  // Clear chat messages when currentProject becomes null
  useEffect(() => {
    if (!currentProject) {
      setChatMessages([]);
      setEditMode(false);
      setSelectedSections([]);
      setEditInstruction('');
    }
  }, [currentProject]);

  const addChatMessage = (type: 'user' | 'assistant', content: string) => {
    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      type,
      content,
      timestamp: new Date()
    };
    setChatMessages(prev => [...prev, newMessage]);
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

        // Add AI response to chat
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

  const handleSectionToggle = (section: string) => {
    setSelectedSections(prev =>
      prev.includes(section)
        ? prev.filter(s => s !== section)
        : [...prev, section]
    );
  };

  const handleEditProject = async () => {
    if (!currentProject || !editInstruction.trim() || selectedSections.length === 0) return;

    // Add user message to chat
    addChatMessage('user', `Edit ${selectedSections.join(', ')} section(s): ${editInstruction.trim()}`);

    setIsEditing(true);
    try {
      // Apply edits to all selected sections
      for (const section of selectedSections) {
        const sectionType = section as 'hero' | 'benefits' | 'features';

        const response = await projectApi.editProject(currentProject._id, {
          sectionType,
          elementType: 'general',
          instruction: editInstruction.trim()
        });

        if (response.success && response.data) {
          onProjectUpdate(response.data);
        }
      }

      // Add AI response to chat
      addChatMessage('assistant', `Great! I've updated the ${selectedSections.join(', ')} section(s) based on your request. The changes have been applied to enhance your landing page.`);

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
            {currentProject?.hero && (
              <label className="chat-checkbox-label">
                <input
                  type="checkbox"
                  checked={selectedSections.includes('hero')}
                  onChange={() => handleSectionToggle('hero')}
                />
                Hero Section
              </label>
            )}

            {currentProject?.benefits && (
              <label className="chat-checkbox-label">
                <input
                  type="checkbox"
                  checked={selectedSections.includes('benefits')}
                  onChange={() => handleSectionToggle('benefits')}
                />
                Benefits Section
              </label>
            )}

            {currentProject?.features && (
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