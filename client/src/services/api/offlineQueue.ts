
import AsyncStorage from '@react-native-async-storage/async-storage';

const QUEUE_STORAGE_KEY = '@smartcity/offline-request-queue/v1';

export type QueuedRequestMethod =
  | 'POST'
  | 'PUT'
  | 'PATCH'
  | 'DELETE';

export interface QueuedRequest {
  id: string;
  method: QueuedRequestMethod;
  url: string;
  data?: unknown;
  createdAt: string;
  retryCount: number;
}

export type NewQueuedRequest = Pick<
  QueuedRequest,
  'method' | 'url' | 'data'
>;

// Prevent simultaneous updates from overwriting each other.
let pendingOperation: Promise<unknown> = Promise.resolve();
let nextRequestNumber = 0;

function runSequentially<T>(
  operation: () => Promise<T>
): Promise<T> {
  const result = pendingOperation.then(operation, operation);

  pendingOperation = result.then(
    () => undefined,
    () => undefined
  );

  return result;
}

async function readQueue(): Promise<QueuedRequest[]> {
  const stored = await AsyncStorage.getItem(
    QUEUE_STORAGE_KEY
  );

  if (stored === null) {
    return [];
  }

  const parsed: unknown = JSON.parse(stored);

  if (!Array.isArray(parsed)) {
    throw new Error('Invalid offline queue format');
  }

  return parsed as QueuedRequest[];
}

async function saveQueue(
  requests: QueuedRequest[]
): Promise<void> {
  await AsyncStorage.setItem(
    QUEUE_STORAGE_KEY,
    JSON.stringify(requests)
  );
}

export function getQueuedRequests(): Promise<QueuedRequest[]> {
  return runSequentially(() => readQueue());
}

export function enqueueRequest(
  request: NewQueuedRequest
): Promise<QueuedRequest> {
  return runSequentially(async () => {
    if (
      !['POST', 'PUT', 'PATCH', 'DELETE'].includes(
        request.method
      ) ||
      !request.url.trim()
    ) {
      throw new Error('Invalid request for offline queue');
    }

    const queue = await readQueue();

    nextRequestNumber += 1;

    const queuedRequest: QueuedRequest = {
      id:
        `${Date.now()}-${nextRequestNumber}-` +
        Math.random().toString(36).slice(2),
      method: request.method,
      url: request.url,
      data: request.data,
      createdAt: new Date().toISOString(),
      retryCount: 0,
    };

    await saveQueue([...queue, queuedRequest]);

    return queuedRequest;
  });
}

export function removeQueuedRequest(
  id: string
): Promise<void> {
  return runSequentially(async () => {
    const queue = await readQueue();

    await saveQueue(
      queue.filter((request) => request.id !== id)
    );
  });
}

export function incrementRetryCount(
  id: string
): Promise<void> {
  return runSequentially(async () => {
    const queue = await readQueue();

    const updatedQueue = queue.map((request) =>
      request.id === id
        ? {
            ...request,
            retryCount: request.retryCount + 1,
          }
        : request
    );

    await saveQueue(updatedQueue);
  });
}

export function getQueueSize(): Promise<number> {
  return runSequentially(async () => {
    const queue = await readQueue();
    return queue.length;
  });
}
