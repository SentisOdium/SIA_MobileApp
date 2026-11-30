import { Platform } from 'react-native';
import { LoginResponse, RegisterStudentData, User } from '../types/auth';
import { ClassItem, ClassCurriculum, LearningMaterial } from '../types/curriculum';

// Smart default: 10.0.2.2 for Android emulator, 127.0.0.1 for Web/iOS simulator
export const DEFAULT_SERVER_URL = Platform.select({
  android: 'http://10.0.2.2:5000',
  default: 'http://127.0.0.1:5000',
});

// Common LAN IP discovered on local network
export const LAN_SERVER_URL = 'http://192.168.101.72:5000';

let activeBaseUrl = DEFAULT_SERVER_URL;

export const setApiBaseUrl = (url: string) => {
  // Strip trailing slashes
  activeBaseUrl = url.trim().replace(/\/+$/, '');
};

export const getApiBaseUrl = () => activeBaseUrl;

export class ApiError extends Error {
  statusCode: number;
  constructor(message: string, statusCode: number = 500) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
  }
}

export const checkHealth = async (customUrl?: string): Promise<{ status: string; db: string }> => {
  const url = `${customUrl ? customUrl.trim().replace(/\/+$/, '') : activeBaseUrl}/health`;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 4000);

  try {
    const res = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    const json = await res.json();
    if (!res.ok) {
      throw new ApiError(json.message || 'Server returned error', res.status);
    }
    return json;
  } catch (err: any) {
    clearTimeout(timeoutId);
    if (err.name === 'AbortError') {
      throw new ApiError('Connection timed out. Check server address.', 408);
    }
    throw new ApiError(err.message || 'Could not connect to backend', 503);
  }
};

export const loginUser = async (username: string, password: string): Promise<User> => {
  const url = `${activeBaseUrl}/api/auth/login`;

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username: username.trim(), password }),
    });

    const json = await res.json();

    if (!res.ok) {
      const errMsg = json.error || json.message || 'Authentication failed';
      throw new ApiError(errMsg, res.status);
    }

    const payload = json as LoginResponse;
    if (!payload.data) {
      throw new ApiError('Malformed response from server', 500);
    }

    return payload.data;
  } catch (err: any) {
    if (err instanceof ApiError) throw err;
    throw new ApiError(err.message || 'Network error occurred during login', 500);
  }
};

export const registerStudent = async (data: RegisterStudentData): Promise<any> => {
  const url = `${activeBaseUrl}/api/students`;

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    const json = await res.json();

    if (!res.ok) {
      const errMsg = json.error || json.message || 'Registration failed';
      throw new ApiError(errMsg, res.status);
    }

    return json.data;
  } catch (err: any) {
    if (err instanceof ApiError) throw err;
    throw new ApiError(err.message || 'Network error occurred during registration', 500);
  }
};

export const fetchClasses = async (): Promise<ClassItem[]> => {
  const url = `${activeBaseUrl}/api/classes`;

  try {
    const res = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const json = await res.json();
    if (!res.ok) {
      throw new ApiError(json.error || json.message || 'Failed to fetch classes', res.status);
    }

    return json.data || [];
  } catch (err: any) {
    if (err instanceof ApiError) throw err;
    throw new ApiError(err.message || 'Could not load enrolled classes', 500);
  }
};

export const fetchClassCurriculum = async (classId: number): Promise<ClassCurriculum> => {
  const url = `${activeBaseUrl}/api/classes/${classId}/curriculum`;

  try {
    const res = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const json = await res.json();
    if (!res.ok) {
      throw new ApiError(json.error || json.message || 'Failed to fetch class curriculum', res.status);
    }

    return json.data;
  } catch (err: any) {
    if (err instanceof ApiError) throw err;
    throw new ApiError(err.message || 'Could not load class curriculum', 500);
  }
};

export const fetchMaterialSlides = async (
  fileOrId: string
): Promise<{ deck: string; slide_count: number; slides: string[] }> => {
  const cleanKey = fileOrId.replace(/\.(pdf|pptx)$/i, '');
  const url = `${activeBaseUrl}/api/materials/${cleanKey}/slides`;

  try {
    const res = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const json = await res.json();
    if (!res.ok) {
      throw new ApiError(json.error || json.message || 'Failed to fetch slides', res.status);
    }

    return json.data;
  } catch (err: any) {
    if (err instanceof ApiError) throw err;
    throw new ApiError(err.message || 'Could not load presentation slides', 500);
  }
};

export const updateLearningMaterial = async (
  materialId: number,
  data: Partial<LearningMaterial>
): Promise<LearningMaterial> => {
  const url = `${activeBaseUrl}/api/materials/${materialId}`;

  try {
    const res = await fetch(url, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    const json = await res.json();
    if (!res.ok) {
      throw new ApiError(json.error || json.message || 'Failed to update material', res.status);
    }

    return json.data;
  } catch (err: any) {
    if (err instanceof ApiError) throw err;
    throw new ApiError(err.message || 'Network error occurred while updating material', 500);
  }
};
