import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = typeof window !== 'undefined' ? sessionStorage.getItem('accessToken') : null;
  if (token) config.headers.Authorization = `Bearer ${token}`;

  // Strip empty/null params to avoid ?search=&sort= in URLs
  if (config.params) {
    const cleaned: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(config.params)) {
      if (v !== null && v !== undefined && v !== '') cleaned[k] = v;
    }
    config.params = cleaned;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401 && !error.config._retry) {
      error.config._retry = true;
      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) {
          const { data } = await axios.post('/api/admin/auth/refresh', { refreshToken });
          sessionStorage.setItem('accessToken', data.data?.accessToken || data.accessToken);
          error.config.headers.Authorization = `Bearer ${data.data?.accessToken || data.accessToken}`;
          return api(error.config);
        }
      } catch {
        sessionStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  },
);

export { api };
