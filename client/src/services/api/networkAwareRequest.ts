
import { isAxiosError } from 'axios';

import { apiClient } from './apiClient';

import {
  checkNetworkStatus,
} from '../../network/networkService';

export class OfflineError extends Error {
  constructor() {
    super('No internet connection');
    this.name = 'OfflineError';
  }
}

export async function getWithNetworkCheck<T>(
  url: string
): Promise<T> {
  const status = await checkNetworkStatus();

  console.log('Network status before request:', status);

  if (status === 'offline') {
    console.log('Request blocked: device is offline');
    throw new OfflineError();
  }

  try {
    const response = await apiClient.get<T>(url);

    console.log('API request successful');

    return response.data;
  } catch (error) {
    if (isAxiosError(error)) {
      if (!error.response) {
        console.log(
          'Request failed without an HTTP response:',
          error.code
        );
      } else {
        console.log(
          'Server returned HTTP status:',
          error.response.status
        );
      }
    }

    throw error;
  }
}
