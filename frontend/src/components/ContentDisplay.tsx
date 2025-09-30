import React, { useState, useEffect } from 'react';
import { Project } from '../App';
import { projectApi } from '../services/api';
import { DynamicStyleManager } from '../utils/dynamicStyles';

interface ContentDisplayProps {
  project: Project | null;
  onProjectUpdate: (project: Project) => void;
}

interface EditingState {
  sectionType: 'hero' | 'benefits' | 'features' | null;
  isEditing: boolean;
  instruction: string;
}

const ContentDisplay: React.FC<ContentDisplayProps> = ({
  project,
  onProjectUpdate
}) => {
  const [editingState, setEditingState] = useState<EditingState>({
    sectionType: null,
    isEditing: false,
    instruction: ''
  });

  const handleSectionEdit = async (sectionType: 'hero' | 'benefits' | 'features') => {
    if (!project || !editingState.instruction.trim()) return;

    setEditingState(prev => ({ ...prev, isEditing: true }));

    try {
      const response = await projectApi.editProject(project._id, {
        sectionType,
        elementType: 'section',
        instruction: editingState.instruction.trim()
      });

      if (response.success && response.data) {
        onProjectUpdate(response.data);
        setEditingState({
          sectionType: null,
          isEditing: false,
          instruction: ''
        });
      }
    } catch (error) {
      console.error('Edit failed:', error);
    } finally {
      setEditingState(prev => ({ ...prev, isEditing: false }));
    }
  };

  const startEditing = (sectionType: 'hero' | 'benefits' | 'features') => {
    setEditingState({
      sectionType,
      isEditing: false,
      instruction: ''
    });
  };

  const cancelEditing = () => {
    setEditingState({
      sectionType: null,
      isEditing: false,
      instruction: ''
    });
  };

  // Apply design system when project changes
  useEffect(() => {
    if (project?.designSystem) {
      DynamicStyleManager.injectDesignSystem(project.designSystem);
    } else {
      DynamicStyleManager.removeInjectedStyles();
    }

    // Cleanup when component unmounts
    return () => {
      DynamicStyleManager.removeInjectedStyles();
    };
  }, [project?.designSystem]);

  if (!project) {
    return (
      <div className="content-area">
        <div className="empty-state">
          <div className="empty-content">
            <h2>Welcome to AI Landing Page Generator</h2>
            <p>
              Start by describing your business or product in the sidebar.
              I'll generate a complete landing page with three sections:
            </p>
            <ul className="feature-list">
              <li><strong>Hero Section</strong> - Compelling headline, description, and call-to-action</li>
              <li><strong>Benefits Section</strong> - Three key benefits of your product/service</li>
              <li><strong>Features Section</strong> - Detailed list of features and capabilities</li>
            </ul>
            <p>
              After generation, you can edit individual sections or elements
              by describing what you'd like to change.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="content-area">
      <div className="generated-content">
        {project.isGenerating && (
          <div className="generating-overlay">
            <div className="generating-message">
              <h3>Generating your landing page...</h3>
              <div className="loading-spinner"></div>
            </div>
          </div>
        )}

        {project.hero && (
          <section className="hero-section">
            <div className="section-header dynamic-section-header">
              <h2>Hero Section</h2>
              <button
                className="edit-section-btn dynamic-edit-section-btn"
                onClick={() => startEditing('hero')}
                disabled={editingState.isEditing}
              >
                Edit Section
              </button>
            </div>

            {editingState.sectionType === 'hero' && (
              <div className="edit-overlay">
                <div className="edit-form">
                  <h4>Edit Hero Section</h4>
                  <textarea
                    value={editingState.instruction}
                    onChange={(e) => setEditingState(prev => ({ ...prev, instruction: e.target.value }))}
                    placeholder="e.g., Make the title more professional and change the CTA to 'Get Started Free'"
                    rows={3}
                    disabled={editingState.isEditing}
                  />
                  <div className="edit-actions">
                    <button
                      onClick={() => handleSectionEdit('hero')}
                      disabled={!editingState.instruction.trim() || editingState.isEditing}
                      className="apply-edit-btn"
                    >
                      {editingState.isEditing ? 'Applying...' : 'Apply Changes'}
                    </button>
                    <button
                      onClick={cancelEditing}
                      disabled={editingState.isEditing}
                      className="cancel-edit-btn"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="hero-content dynamic-hero-content">
              <div className="hero-text-content">
                <h1 className="hero-title dynamic-hero-title">{project.hero.title}</h1>
                <p className="hero-description dynamic-hero-description">{project.hero.description}</p>
                <button className="hero-cta dynamic-hero-cta">{project.hero.ctaText}</button>
              </div>
              <div className="hero-image-content">
                {project.hero.backgroundImage ? (
                  <img
                    src={project.hero.backgroundImage}
                    alt="Hero visual"
                    className="hero-generated-image"
                    onError={(e) => {
                      // Hide image if it fails to load
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                ) : (
                  <div className="hero-placeholder-image">
                    <div className="placeholder-content">
                      <span>🎨</span>
                      <p>Image generating...</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {project.benefits && (
          <section className="benefits-section dynamic-benefits-section">
            <div className="section-header dynamic-section-header">
              <h2>Benefits Section</h2>
              <button
                className="edit-section-btn dynamic-edit-section-btn"
                onClick={() => startEditing('benefits')}
                disabled={editingState.isEditing}
              >
                Edit Section
              </button>
            </div>

            {editingState.sectionType === 'benefits' && (
              <div className="edit-overlay">
                <div className="edit-form">
                  <h4>Edit Benefits Section</h4>
                  <textarea
                    value={editingState.instruction}
                    onChange={(e) => setEditingState(prev => ({ ...prev, instruction: e.target.value }))}
                    placeholder="e.g., Change the second benefit to focus on time-saving instead of cost"
                    rows={3}
                    disabled={editingState.isEditing}
                  />
                  <div className="edit-actions">
                    <button
                      onClick={() => handleSectionEdit('benefits')}
                      disabled={!editingState.instruction.trim() || editingState.isEditing}
                      className="apply-edit-btn"
                    >
                      {editingState.isEditing ? 'Applying...' : 'Apply Changes'}
                    </button>
                    <button
                      onClick={cancelEditing}
                      disabled={editingState.isEditing}
                      className="cancel-edit-btn"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="benefits-content">
              <h2 className="benefits-title dynamic-benefits-title">{project.benefits.title}</h2>
              <p className="benefits-description dynamic-benefits-description">{project.benefits.description}</p>
              <div className="benefits-grid">
                {project.benefits.benefits.map((benefit, index) => (
                  <div key={index} className="benefit-card dynamic-benefit-card">
                    <div className="benefit-icon">{benefit.icon}</div>
                    <h3 className="benefit-title dynamic-benefit-title">{benefit.title}</h3>
                    <p className="benefit-description dynamic-benefit-description">{benefit.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {project.features && (
          <section className="features-section dynamic-features-section">
            <div className="section-header dynamic-section-header">
              <h2>Features Section</h2>
              <button
                className="edit-section-btn dynamic-edit-section-btn"
                onClick={() => startEditing('features')}
                disabled={editingState.isEditing}
              >
                Edit Section
              </button>
            </div>

            {editingState.sectionType === 'features' && (
              <div className="edit-overlay">
                <div className="edit-form">
                  <h4>Edit Features Section</h4>
                  <textarea
                    value={editingState.instruction}
                    onChange={(e) => setEditingState(prev => ({ ...prev, instruction: e.target.value }))}
                    placeholder="e.g., Add more technical features or make the descriptions more detailed"
                    rows={3}
                    disabled={editingState.isEditing}
                  />
                  <div className="edit-actions">
                    <button
                      onClick={() => handleSectionEdit('features')}
                      disabled={!editingState.instruction.trim() || editingState.isEditing}
                      className="apply-edit-btn"
                    >
                      {editingState.isEditing ? 'Applying...' : 'Apply Changes'}
                    </button>
                    <button
                      onClick={cancelEditing}
                      disabled={editingState.isEditing}
                      className="cancel-edit-btn"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="features-content">
              <h2 className="features-title dynamic-features-title">{project.features.title}</h2>
              <p className="features-description dynamic-features-description">{project.features.description}</p>
              <ul className="features-list">
                {project.features.features.map((feature, index) => (
                  <li key={index} className="feature-item dynamic-feature-item">{feature}</li>
                ))}
              </ul>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default ContentDisplay;