
import {
  checkNetworkStatus,
  subscribeToNetworkChanges,
} from '../../network/networkService';

import {
  getQueuedRequests,
  incrementRetryCount,
  removeQueuedRequest,
  type QueuedRequest,
} from './offlineQueue';

export type RequestSender = (
  request: QueuedRequest
) => Promise<void>;

export interface SyncResult {
  sent: number;
  remaining: number;
  status: 'completed' | 'offline' | 'failed' | 'busy';
}

let syncing = false;

export async function syncOfflineQueue(
  sendRequest: RequestSender
): Promise<SyncResult> {
  if (syncing) {
    return {
      sent: 0,
      remaining: (await getQueuedRequests()).length,
      status: 'busy',
    };
  }

  syncing = true;
  let sent = 0;

  try {
    const networkStatus = await checkNetworkStatus();

    if (networkStatus !== 'online') {
      return {
        sent: 0,
        remaining: (await getQueuedRequests()).length,
        status: 'offline',
      };
    }

    const queue = await getQueuedRequests();

    for (const request of queue) {
      // Never send placeholder test requests to a real server.
      if (
        request.url.startsWith('/test/') ||
        (request.data !== null &&
          typeof request.data === 'object' &&
          !Array.isArray(request.data) &&
          'testOnly' in request.data &&
          request.data.testOnly === true)
      ) {
        continue;
      }

      if ((await checkNetworkStatus()) !== 'online') {
        return {
          sent,
          remaining: (await getQueuedRequests()).length,
          status: 'offline',
        };
      }

      try {
        await sendRequest(request);
      } catch (error) {
        await incrementRetryCount(request.id);

        console.error(
          'Failed to synchronize request:',
          request.id,
          error
        );

        return {
          sent,
          remaining: (await getQueuedRequests()).length,
          status: 'failed',
        };
      }

      await removeQueuedRequest(request.id);
      sent += 1;
    }

    return {
      sent,
      remaining: (await getQueuedRequests()).length,
      status: 'completed',
    };
  } finally {
    syncing = false;
  }
}

export function startOfflineSync(
  sendRequest: RequestSender
): () => void {
  let previousStatus: string | null = null;

  const unsubscribe = subscribeToNetworkChanges(
    (status) => {
      if (
        status === 'online' &&
        previousStatus !== 'online'
      ) {
        void syncOfflineQueue(sendRequest).catch(
          (error) => {
            console.error('Automatic sync failed:', error);
          }
        );
      }

      previousStatus = status;
    }
  );

  return unsubscribe;
}
