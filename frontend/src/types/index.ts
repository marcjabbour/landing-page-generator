// Shared type definitions for the frontend application

export interface SectionStyle {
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

export interface ChatMessage {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  projectSnapshot?: Project;
  showRevertButton?: boolean;
  versionId?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  count?: number;
  error?: string | string[];
}

export interface GenerateProjectData {
  prompt: string;
  title?: string;
}

export interface EditProjectData {
  sectionType: 'hero' | 'benefits' | 'features' | 'design';
  elementType: string;
  instruction: string;
}