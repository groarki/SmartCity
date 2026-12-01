
import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  Text,
  View,
} from 'react-native';

import TestButton from '../components/testing/TestButton';

import {
  enqueueRequest,
  getQueuedRequests,
  type QueuedRequest,
} from '../services/api/offlineQueue';

import {
  syncOfflineQueue,
  startOfflineSync,
} from '../services/api/syncService';

export default function SyncTestScreen() {
  const [requests, setRequests] = useState<QueuedRequest[]>([]);
  const [message, setMessage] = useState(
    'Ready to test offline synchronization'
  );
  const [loading, setLoading] = useState(false);

  // Simulated server: no real HTTP requests are sent.
  const mockSender = async (request: QueuedRequest) => {
    if (request.url !== '/mock/offline-sync') {
      throw new Error(
        'Unexpected request: ' + request.url
      );
    }

    console.log(
      'AUTO SYNC: mock request processed:',
      request.id
    );
  };

  // Automatically synchronize when internet becomes available.
  useEffect(() => {
    const unsubscribe = startOfflineSync(mockSender);

    return () => {
      unsubscribe();
    };
  }, []);

  const refreshQueue = async () => {
    const queue = await getQueuedRequests();
    setRequests(queue);
    return queue;
  };

  const runAction = async (
    action: () => Promise<string>
  ) => {
    if (loading) return;

    setLoading(true);

    try {
      const result = await action();
      await refreshQueue();
      setMessage(result);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Unknown error'
      );
    } finally {
      setLoading(false);
    }
  };

  const addRequest = () =>
    runAction(async () => {
      await enqueueRequest({
        method: 'POST',
        url: '/mock/offline-sync',
        data: {
          parkingOsmId: 'way/test-001',
          action: 'update',
        },
      });

      return 'Mock request added to queue';
    });

  const readQueue = () =>
    runAction(async () => 'Queue loaded');

  const simulateFailure = () =>
    runAction(async () => {
      const result = await syncOfflineQueue(
        async (request) => {
          if (request.url === '/mock/offline-sync') {
            throw new Error('Simulated server failure');
          }

          throw new Error(
            'Unexpected request: ' + request.url
          );
        }
      );

      return (
        `Failure test: ${result.status}. ` +
        `Sent: ${result.sent}, ` +
        `Remaining: ${result.remaining}`
      );
    });

  const simulateSuccess = () =>
    runAction(async () => {
      const result = await syncOfflineQueue(mockSender);

      return (
        `Success test: ${result.status}. ` +
        `Sent: ${result.sent}, ` +
        `Remaining: ${result.remaining}`
      );
    });

  return (
    <ScrollView
      style={{
        flex: 1,
        backgroundColor: '#f3f4f9',
      }}
      contentContainerStyle={{
        padding: 20,
        paddingTop: 35,
        paddingBottom: 50,
      }}
    >
      <Text
        style={{
          fontSize: 25,
          fontWeight: 'bold',
          marginBottom: 8,
        }}
      >
        Offline Sync Test
      </Text>

      <Text
        style={{
          color: '#6b7280',
          marginBottom: 24,
        }}
      >
        SmartCity - Simulated Synchronization
      </Text>

      <TestButton
        title="ADD MOCK REQUEST"
        color="#2563eb"
        onPress={addRequest}
        disabled={loading}
      />

      <TestButton
        title="READ QUEUE"
        color="#2563eb"
        onPress={readQueue}
        disabled={loading}
      />

      <TestButton
        title="SIMULATE FAILURE"
        color="#dc2626"
        onPress={simulateFailure}
        disabled={loading}
      />

      <TestButton
        title="SIMULATE SUCCESS"
        color="#16a34a"
        onPress={simulateSuccess}
        disabled={loading}
      />

      <Text
        style={{
          marginTop: 16,
          marginBottom: 16,
        }}
      >
        {loading ? 'Processing...' : message}
      </Text>

      <Text
        style={{
          fontSize: 21,
          fontWeight: 'bold',
          marginBottom: 16,
        }}
      >
        Queued requests: {requests.length}
      </Text>

      {requests.map((request) => (
        <View
          key={request.id}
          style={{
            backgroundColor: '#ffffff',
            padding: 16,
            borderRadius: 12,
            marginBottom: 12,
          }}
        >
          <Text style={{ fontWeight: 'bold' }}>
            {request.method} {request.url}
          </Text>

          <Text>Request ID: {request.id}</Text>
          <Text>Retry count: {request.retryCount}</Text>
          <Text>Created: {request.createdAt}</Text>
        </View>
      ))}
    </ScrollView>
  );
}
