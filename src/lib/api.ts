import { projectId, publicAnonKey } from '../utils/supabase/info';

const API_BASE = `https://${projectId}.supabase.co/functions/v1/make-server-b176720a`;

export async function apiRequest(endpoint: string, options: RequestInit = {}) {
  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${publicAnonKey}`,
        ...options.headers,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('API Error:', { endpoint, status: response.status, data });
      throw new Error(data.error || 'Request failed');
    }

    return data;
  } catch (error) {
    console.error('API Request Error:', { endpoint, error });
    throw error;
  }
}

export async function signup(email: string, password: string, name: string) {
  return apiRequest('/signup', {
    method: 'POST',
    body: JSON.stringify({ email, password, name }),
  });
}

export async function uploadComponent(
  component: {
    title: string;
    description: string;
    category: string;
    tags: string[];
    code: string;
    previewImage?: string;
  },
  accessToken: string
) {
  return apiRequest('/upload-component', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(component),
  });
}

export async function getComponents() {
  return apiRequest('/components');
}

export async function getComponent(id: string) {
  return apiRequest(`/component/${id}`);
}

export async function getUserComponents(userId: string) {
  return apiRequest(`/user-components/${userId}`);
}

export async function updateComponent(
  id: string,
  component: {
    title: string;
    description: string;
    category: string;
    tags: string[];
    code: string;
    previewImage?: string;
  },
  accessToken: string
) {
  return apiRequest(`/component/${id}`, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(component),
  });
}

export async function deleteComponent(id: string, accessToken: string) {
  return apiRequest(`/component/${id}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
}

export async function getUserProfile(userId: string) {
  return apiRequest(`/profile/${userId}`);
}