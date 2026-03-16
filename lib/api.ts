const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

interface ApiOptions extends RequestInit {
  token?: string;
}

class ApiClient {
  private baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  private async request<T>(
    endpoint: string,
    options: ApiOptions = {}
  ): Promise<T> {
    const { token, ...fetchOptions } = options;

    const url = `${this.baseURL}${endpoint}`;
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...fetchOptions.headers,
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(url, {
        ...fetchOptions,
        headers,
      });

      // Handle 401 - Token expired
      if (response.status === 401 || response.status === 403) {
        // Clear auth and redirect to login
        if (typeof window !== 'undefined') {
          localStorage.removeItem('auth_token');
          localStorage.removeItem('auth_username');
          window.location.href = '/login';
        }
        throw new Error('Session expired. Please login again.');
      }

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.message || `API error: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('[API] Request failed:', endpoint, error);
      throw error;
    }
  }

  async get<T>(endpoint: string, token?: string): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'GET',
      token,
    });
  }

  async post<T>(
    endpoint: string,
    data?: any,
    token?: string
  ): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
      token,
    });
  }

  async put<T>(
    endpoint: string,
    data?: any,
    token?: string
  ): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
      token,
    });
  }

  async delete<T>(endpoint: string, token?: string): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'DELETE',
      token,
    });
  }
}

const apiClient = new ApiClient(API_BASE_URL);

// Auth endpoints
export const authApi = {
  login: (username: string, password: string) =>
    apiClient.post<{ token: string }>('/api/auth/login', {
      username,
      password,
    }),
};

// Setup endpoints
export const setupApi = {
  // Cities
  createCity: (data: any, token: string) =>
    apiClient.post('/api/cities', data, token),
  getCities: (token: string) =>
    apiClient.get('/api/cities', token),

  // Customers
  createCustomer: (data: any, token: string) =>
    apiClient.post('/api/customers', data, token),
  getCustomers: (token: string) =>
    apiClient.get('/api/customers', token),

  // Users
  createUser: (data: any, token: string) =>
    apiClient.post('/api/users', data, token),
  getUsers: (token: string) =>
    apiClient.get('/api/users', token),

  // Roles
  createRole: (data: any, token: string) =>
    apiClient.post('/api/roles', data, token),
  getRoles: (token: string) =>
    apiClient.get('/api/roles', token),
};

export default apiClient;
