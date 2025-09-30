import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface User {
  _id: string;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserData {
  name: string;
  email: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  count?: number;
  error?: string | string[];
}

export const userApi = {
  getUsers: async (): Promise<ApiResponse<User[]>> => {
    const response = await api.get('/users');
    return response.data;
  },

  getUser: async (id: string): Promise<ApiResponse<User>> => {
    const response = await api.get(`/users/${id}`);
    return response.data;
  },

  createUser: async (userData: CreateUserData): Promise<ApiResponse<User>> => {
    const response = await api.post('/users', userData);
    return response.data;
  },

  updateUser: async (id: string, userData: Partial<CreateUserData>): Promise<ApiResponse<User>> => {
    const response = await api.put(`/users/${id}`, userData);
    return response.data;
  },

  deleteUser: async (id: string): Promise<ApiResponse<{}>> => {
    const response = await api.delete(`/users/${id}`);
    return response.data;
  },
};

export const healthCheck = async (): Promise<{ message: string }> => {
  const response = await api.get('/health');
  return response.data;
};

interface SectionStyle {
  background?: string;
  gradientStart?: string;
  gradientEnd?: string;
  textColor?: string;
  titleColor?: string;
  accentColor?: string;
}

export interface ProjectData {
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

export interface GenerateProjectData {
  prompt: string;
  title?: string;
}

export interface EditProjectData {
  sectionType: 'hero' | 'benefits' | 'features' | 'design';
  elementType: string;
  instruction: string;
}

export const projectApi = {
  getProjects: async (): Promise<ApiResponse<ProjectData[]>> => {
    const response = await api.get('/projects');
    return response.data;
  },

  getProject: async (id: string): Promise<ApiResponse<ProjectData>> => {
    const response = await api.get(`/projects/${id}/current`);
    return response.data;
  },

  revertToVersion: async (projectId: string, versionId: string): Promise<ApiResponse<ProjectData>> => {
    const response = await api.post(`/projects/${projectId}/versions/${versionId}/revert`);
    return response.data;
  },

  generateProject: async (data: GenerateProjectData): Promise<ApiResponse<ProjectData>> => {
    const response = await api.post('/projects/generate', data);
    return response.data;
  },

  editProject: async (id: string, data: EditProjectData): Promise<ApiResponse<ProjectData>> => {
    const response = await api.post(`/projects/${id}/edit`, data);
    return response.data;
  },

  deleteProject: async (id: string): Promise<ApiResponse<{}>> => {
    const response = await api.delete(`/projects/${id}`);
    return response.data;
  },
};

export default api;