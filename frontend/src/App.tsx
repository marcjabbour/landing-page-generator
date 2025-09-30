import React, { useState, useEffect } from 'react';
import './App.css';
import { healthCheck } from './services/api';
import InputSidebar from './components/InputSidebar';
import ContentDisplay from './components/ContentDisplay';

interface SectionStyle {
  background?: string;
  gradientStart?: string;
  gradientEnd?: string;
  textColor?: string;
  titleColor?: string;
  accentColor?: string;
}

export interface Project {
  _id: string;
  title: string;
  originalPrompt: string;
  currentVersionId?: string;
  hero?: {
    title: string;
    description: string;
    ctaText: string;
    ctaUrl?: string;
    backgroundImage?: string;
    style?: SectionStyle;
  };
  benefits?: {
    title: string;
    description: string;
    benefits: Array<{
      title: string;
      description: string;
      icon?: string;
    }>;
    style?: SectionStyle;
  };
  features?: {
    title: string;
    description: string;
    features: string[];
    style?: SectionStyle;
  };
  designSystem?: {
    colorScheme: {
      primary: string;
      secondary: string;
      accent: string;
      background: string;
      text: string;
      textLight: string;
      benefitsGradientStart: string;
      benefitsGradientEnd: string;
      featuresGradientStart: string;
      featuresGradientEnd: string;
    };
    typography: {
      headingFont: string;
      bodyFont: string;
      headingFontUrl?: string;
      bodyFontUrl?: string;
    };
    style: 'modern' | 'classic' | 'minimalist' | 'bold' | 'elegant' | 'playful';
    industry: string;
  };
  isGenerating: boolean;
  createdAt: string;
  updatedAt: string;
}

function App() {
  const [isServerConnected, setIsServerConnected] = useState(false);
  const [currentProject, setCurrentProject] = useState<Project | null>(null);

  const handleNewProject = () => {
    setCurrentProject(null);
    // The InputSidebar will handle clearing its own chat messages when currentProject becomes null
  };

  useEffect(() => {
    checkServerConnection();
  }, []);

  const checkServerConnection = async () => {
    try {
      await healthCheck();
      setIsServerConnected(true);
    } catch (error) {
      setIsServerConnected(false);
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>AI Landing Page Generator</h1>
        <div className="header-right">
          <div className="connection-status">
            Server Status:
            <span className={isServerConnected ? 'connected' : 'disconnected'}>
              {isServerConnected ? ' Connected' : ' Disconnected'}
            </span>
          </div>
          {currentProject && (
            <button
              className="header-new-project-btn"
              onClick={handleNewProject}
            >
              New Project
            </button>
          )}
        </div>
      </header>

      <main className="App-main">
        <div className="app-layout">
          <InputSidebar
            currentProject={currentProject}
            onProjectUpdate={setCurrentProject}
          />
          <ContentDisplay
            project={currentProject}
            onProjectUpdate={setCurrentProject}
          />
        </div>
      </main>
    </div>
  );
}

export default App;
