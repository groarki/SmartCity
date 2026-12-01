
import { apiClient } from './apiClient';

export async function testApiError() {
  try {
    await apiClient.get(
      'https://jsonplaceholder.typicode.com/invalid-endpoint'
    );
  } catch {
    console.log('Test completed: error was caught.');
  }
}

export async function testTimeout() {
  try {
    await apiClient.get(
      'https://jsonplaceholder.typicode.com/posts/1',
      { timeout: 1 }
    );
  } catch {
    console.log('Timeout test: error was caught.');
  }
}
