import axios from 'axios';
import { ApiResponse, Project as ProjectData, GenerateProjectData, EditProjectData } from '../types';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const healthCheck = async (): Promise<{ message: string }> => {
  const response = await api.get('/health');
  return response.data;
};

export const projectApi = {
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

  classifyElementType: async (instruction: string, sectionType: string): Promise<ApiResponse<{ elementType: string }>> => {
    const response = await api.post('/projects/classify-element', { instruction, sectionType });
    return response.data;
  },
};

export default api;