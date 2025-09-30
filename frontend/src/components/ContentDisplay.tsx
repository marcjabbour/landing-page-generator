import React, { useEffect } from 'react';
import { Project } from '../types';
import { DynamicStyleManager } from '../utils/dynamicStyles';

interface ContentDisplayProps {
  project: Project | null;
  onProjectUpdate: (project: Project) => void;
}

const ContentDisplay: React.FC<ContentDisplayProps> = ({
  project,
  onProjectUpdate
}) => {

  // Apply design system when project changes
  useEffect(() => {
    if (project) {
      DynamicStyleManager.injectProjectStyles(project);
    } else {
      DynamicStyleManager.removeInjectedStyles();
    }

    // Cleanup when component unmounts
    return () => {
      DynamicStyleManager.removeInjectedStyles();
    };
  }, [project]);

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
            <div className="features-content">
              <h2 className="features-title dynamic-features-title">{project.features.title}</h2>
              <p className="features-description dynamic-features-description">{project.features.description}</p>
              {project.features.features.length <= 10 ? (
                <ul className="features-list">
                  {project.features.features.map((feature, index) => (
                    <li key={index} className="feature-item dynamic-feature-item">{feature}</li>
                  ))}
                </ul>
              ) : (
                <div className="features-scroll-container">
                  <div className="features-scroll-track">
                    <ul className="features-list scrolling">
                      {/* Duplicate the features array to create seamless loop */}
                      {[...project.features.features, ...project.features.features].map((feature, index) => (
                        <li key={index} className="feature-item dynamic-feature-item scrolling-item">{feature}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default ContentDisplay;