'use client';

/**
 * API Client for User Management System
 * 
 * Handles authentication, user management, task operations, and team task and messaging operations.
 * All requests automatically include JWT token from cookies.
 */
import axios from 'axios';
import Cookies from 'js-cookie';

const API_BASE_URL = 'http://localhost:8000/api';

// Create axios instance with default config
export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add JWT token to every request
api.interceptors.request.use((config) => {
  const token = Cookies.get('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid, clear it
      Cookies.remove('access_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ============================================================================
// Types
// ============================================================================

export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: 'boss' | 'employee';
  role_display: string;
  is_boss: boolean;
  is_employee: boolean;
  avatar?: string;
  avatar_url?: string;
}

export interface TaskFile {
  id: number;
  file: string;
  file_url: string;
  filename: string;
  file_type: 'image' | 'document' | 'archive' | 'other';
  file_size: number;
  file_size_formatted: string;
  file_extension: string;
  uploaded_by: number;
  uploader_name: string;
  uploaded_at: string;
  is_submission_file: boolean;
}

export interface Task {
  id: number;
  title: string;
  description: string;
  created_by: User;
  assigned_to: User;
  assigned_to_id?: number;
  status: 'pending' | 'in_progress' | 'completed' | 'submitted';
  status_display: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  priority_display: string;
  is_overdue: boolean;
  created_at: string;
  updated_at: string;
  due_date: string | null;
  submitted_at: string | null;
  submission_notes: string;
  files: TaskFile[];
  task_files: TaskFile[];
  submission_files: TaskFile[];
}

export interface TaskStats {
  total_tasks: number;
  pending: number;
  in_progress: number;
  submitted: number;
  completed: number;
  overdue?: number;
}

export interface EmployeeStats {
  id: number;
  username: string;
  full_name: string;
  task_count: number;
  completed: number;
  pending: number;
  in_progress: number;
}

export interface BossDashboardData {
  stats: TaskStats;
  employees: EmployeeStats[];
  recent_submissions: Task[];
}

export interface EmployeeDashboardData {
  stats: TaskStats;
  recent_tasks: Task[];
}

export interface CreateTaskData {
  title: string;
  description?: string;
  assigned_to: number;
  due_date?: string;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  files?: File[];
}

export interface UpdateTaskData {
  status?: 'pending' | 'in_progress' | 'completed' | 'submitted';
  submission_notes?: string;
}

export interface SubmitTaskData {
  submission_notes?: string;
  files?: File[];
}


// ============================================================================
// Auth Functions
// ============================================================================

export const register = async (userData: {
  username: string;
  email: string;
  password: string;
  first_name?: string;
  last_name?: string;
  role?: 'boss' | 'employee';
}) => {
  const response = await api.post('/register/', userData);
  return response.data as User;
};

export const login = async (username: string, password: string) => {
  const response = await api.post('/token/', { username, password });
  return response.data as { access: string; refresh: string };
};

export const logout = async (refreshToken: string) => {
  const response = await api.post('/logout/', { refresh: refreshToken });
  return response.data as { message: string };
};

export const getCurrentUser = async () => {
  const response = await api.get('/me/');
  return response.data as User;
};

export const updateProfile = async (userData: {
  first_name?: string;
  last_name?: string;
  email?: string;
}) => {
  const response = await api.patch('/me/', userData);
  return response.data as User;
};

export const changePassword = async (data: {
  old_password: string;
  new_password: string;
}) => {
  const response = await api.post('/change-password/', data);
  return response.data as { message: string };
};

export const uploadAvatar = async (file: File) => {
  const formData = new FormData();
  formData.append('avatar', file);
  
  const response = await api.post('/avatar/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data as User;
};

export const deleteAvatar = async () => {
  const response = await api.delete('/avatar/');
  return response.data as { message: string };
};

export const getAllUsers = async () => {
  const response = await api.get('/users/');
  return response.data as User[];
};

export const deleteUser = async (userId: number) => {
  const response = await api.delete(`/users/${userId}/delete/`);
  return response.data as { message: string };
};

export const getEmployees = async () => {
  const response = await api.get('/employees/');
  return response.data as User[];
};

export const getPendingEmployees = async () => {
  const response = await api.get('/employees/pending/');
  return response.data as User[];
};

export const createEmployee = async (userData: {
  username: string;
  email: string;
  password: string;
  first_name?: string;
  last_name?: string;
}) => {
  const response = await api.post('/employees/create/', userData);
  return response.data as { message: string; user: User };
};

export const approveEmployee = async (employeeId: number) => {
  const response = await api.post(`/employees/${employeeId}/approve/`);
  return response.data as { message: string; user: User };
};

export const rejectEmployee = async (employeeId: number) => {
  const response = await api.post(`/employees/${employeeId}/reject/`);
  return response.data as { message: string };
};

export const requestPasswordReset = async (email: string) => {
  const response = await api.post('/password-reset-request/', { email });
  return response.data as { message: string };
};

export const confirmPasswordReset = async (data: {
  email: string;
  token: string;
  new_password: string;
}) => {
  const response = await api.post('/password-reset-confirm/', data);
  return response.data as { message: string };
};

// ============================================================================
// Task Functions - Boss
// ============================================================================

export const createTask = async (taskData: CreateTaskData) => {
  const formData = new FormData();
  formData.append('title', taskData.title);
  if (taskData.description) formData.append('description', taskData.description);
  formData.append('assigned_to', taskData.assigned_to.toString());
  if (taskData.due_date) formData.append('due_date', taskData.due_date);
  if (taskData.priority) formData.append('priority', taskData.priority);
  
  // Append files if any
  if (taskData.files && taskData.files.length > 0) {
    taskData.files.forEach((file) => {
      formData.append('files', file);
    });
  }
  
  const response = await api.post('/tasks/create/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data as Task;
};

export const getBossTasks = async () => {
  const response = await api.get('/tasks/created/');
  return response.data as Task[];
};

export const getBossDashboard = async () => {
  const response = await api.get('/tasks/dashboard/boss/');
  return response.data as BossDashboardData;
};

export const getTaskDetail = async (taskId: number) => {
  const response = await api.get(`/tasks/${taskId}/`);
  return response.data as Task;
};

export const updateTask = async (taskId: number, taskData: Partial<CreateTaskData>) => {
  const response = await api.put(`/tasks/${taskId}/`, taskData);
  return response.data as Task;
};

export const deleteTask = async (taskId: number) => {
  await api.delete(`/tasks/${taskId}/`);
};

export const completeTask = async (taskId: number) => {
  const response = await api.put(`/tasks/${taskId}/`, { status: 'completed' });
  return response.data as Task;
};

// ============================================================================
// Task Functions - Employee
// ============================================================================

export const getEmployeeTasks = async () => {
  const response = await api.get('/tasks/assigned/');
  return response.data as Task[];
};

export const getEmployeeDashboard = async () => {
  const response = await api.get('/tasks/dashboard/employee/');
  return response.data as EmployeeDashboardData;
};

export const updateTaskStatus = async (taskId: number, data: UpdateTaskData) => {
  const response = await api.put(`/tasks/${taskId}/update/`, data);
  return response.data as Task;
};

export const submitTask = async (taskId: number, data: SubmitTaskData) => {
  const formData = new FormData();
  if (data.submission_notes) formData.append('submission_notes', data.submission_notes);
  
  // Append files if any
  if (data.files && data.files.length > 0) {
    data.files.forEach((file) => {
      formData.append('files', file);
    });
  }
  
  const response = await api.post(`/tasks/${taskId}/submit/`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data as Task;
};

export const startTask = async (taskId: number) => {
  const response = await api.put(`/tasks/${taskId}/update/`, { status: 'in_progress' });
  return response.data as Task;
};

// ============================================================================
// File Functions
// ============================================================================

export const getTaskFiles = async (taskId: number) => {
  const response = await api.get(`/tasks/${taskId}/files/`);
  return response.data as TaskFile[];
};

export const uploadTaskFiles = async (taskId: number, files: File[]) => {
  const formData = new FormData();
  files.forEach((file) => {
    formData.append('files', file);
  });
  
  const response = await api.post(`/tasks/${taskId}/files/upload/`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data as TaskFile[];
};

export const deleteTaskFile = async (fileId: number) => {
  const response = await api.delete(`/files/${fileId}/delete/`);
  return response.data as { message: string };
};


// ============================================================================
// File Utility Functions
// ============================================================================

export const getFileIcon = (fileType: string): string => {
  switch (fileType) {
    case 'image':
      return '🖼️';
    case 'document':
      return '📄';
    case 'archive':
      return '📦';
    default:
      return '📎';
  }
};

export const isImageFile = (filename: string): boolean => {
  const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'svg'];
  const ext = filename.split('.').pop()?.toLowerCase() || '';
  return imageExtensions.includes(ext);
};

export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
};

export const ALLOWED_FILE_TYPES = [
  // Images
  'image/jpeg', 'image/png', 'image/gif', 'image/bmp', 'image/webp', 'image/svg+xml',
  // Documents
  'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain', 'application/rtf', 'application/vnd.oasis.opendocument.text',
  'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'text/csv',
  // Archives
  'application/zip', 'application/x-rar-compressed', 'application/x-7z-compressed',
  'application/x-tar', 'application/gzip', 'application/x-bzip2',
];

export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
export const MAX_FILES_PER_UPLOAD = 5;

// ============================================================================
// Messaging Types
// ============================================================================

export interface Message {
  id: number;
  sender: User;
  receiver: User;
  content: string;
  file?: string;
  file_url?: string;
  file_name?: string;
  file_size?: number;
  message_type: 'text' | 'image' | 'document' | 'file';
  is_read: boolean;
  read_at: string | null;
  created_at: string;
}

export interface Conversation {
  user: User;
  unread_count: number;
  last_message: string;
  last_message_time: string | null;
}

// ============================================================================
// Messaging Functions
// ============================================================================

export const getMessages = async (userId: number) => {
  const response = await api.get('/messages/', { params: { user_id: userId } });
  return response.data as Message[];
};

export const sendMessage = async (data: {
  receiver_id: number;
  content?: string;
  file?: File;
}) => {
  const formData = new FormData();
  formData.append('receiver_id', data.receiver_id.toString());
  if (data.content) formData.append('content', data.content);
  if (data.file) formData.append('file', data.file);
  
  const response = await api.post('/messages/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data as Message;
};

export const markMessagesAsRead = async (senderId: number) => {
  const response = await api.post('/messages/mark-read/', { sender_id: senderId });
  return response.data as { message: string };
};

export const getConversations = async () => {
  const response = await api.get('/messages/conversations/');
  return response.data as Conversation[];
};

export const getUnreadMessageCount = async () => {
  const response = await api.get('/messages/unread-count/');
  return response.data as { unread_count: number };
};
