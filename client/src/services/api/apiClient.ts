
import { create, type AxiosError } from 'axios';

export const apiClient = create({
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.response.use(
  (response) => {
    return response;
  },

  (error: AxiosError) => {
    if (error.response) {
      console.error(
        'Server error:',
        error.response.status
      );
    } else if (
      error.code === 'ECONNABORTED' ||
      error.code === 'ETIMEDOUT'
    ) {
      console.error('Request timed out');
    } else if (error.code === 'ERR_NETWORK') {
      console.error('Network connection error');
    } else {
      console.error('Request failed:', error.message);
    }

    return Promise.reject(error);
  }
);
