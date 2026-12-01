
import React, { useState } from 'react';
import {
  ScrollView,
  Text,
  View,
} from 'react-native';

import TestButton from '../components/testing/TestButton';

import {
  enqueueRequest,
  getQueuedRequests,
  removeQueuedRequest,
  incrementRetryCount,
  type QueuedRequest,
} from '../services/api/offlineQueue';

export default function OfflineQueueTestScreen() {
  const [requests, setRequests] = useState<QueuedRequest[]>([]);
  const [message, setMessage] = useState(
    'Ready to test persistent offline queue'
  );
  const [loading, setLoading] = useState(false);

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
      const queue = await refreshQueue();

      setMessage(
        `${result}. Queue size: ${queue.length}`
      );
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Unknown queue error'
      );
    } finally {
      setLoading(false);
    }
  };

  const addTestRequest = () =>
    runAction(async () => {
      const item = await enqueueRequest({
        method: 'POST',
        url: '/test/offline-parking-report',
        data: {
          parkingOsmId: 'way/test-001',
          status: 'available',
          testOnly: true,
        },
      });

      return `Queued request ${item.id}`;
    });

  const readQueue = () =>
    runAction(async () => 'Queue loaded');

  const retryFirst = () =>
    runAction(async () => {
      const queue = await getQueuedRequests();

      if (queue.length === 0) {
        return 'Queue is empty';
      }

      await incrementRetryCount(queue[0].id);
      return 'Retry counter increased';
    });

  const removeFirst = () =>
    runAction(async () => {
      const queue = await getQueuedRequests();

      if (queue.length === 0) {
        return 'Queue is empty';
      }

      await removeQueuedRequest(queue[0].id);
      return 'First request removed';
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
        Offline Queue Test
      </Text>

      <Text
        style={{
          color: '#6b7280',
          marginBottom: 24,
        }}
      >
        SmartCity - Persistent Request Queue
      </Text>

      <TestButton
        title="ADD TEST REQUEST"
        color="#2563eb"
        onPress={addTestRequest}
        disabled={loading}
      />

      <TestButton
        title="READ SAVED QUEUE"
        color="#2563eb"
        onPress={readQueue}
        disabled={loading}
      />

      <TestButton
        title="INCREASE RETRY COUNT"
        color="#7c3aed"
        onPress={retryFirst}
        disabled={loading}
      />

      <TestButton
        title="REMOVE FIRST REQUEST"
        color="#dc2626"
        onPress={removeFirst}
        disabled={loading}
      />

      <Text
        style={{
          marginTop: 16,
          marginBottom: 12,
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
            borderRadius: 12,
            padding: 16,
            marginBottom: 12,
          }}
        >
          <Text style={{ fontWeight: 'bold' }}>
            {request.method} {request.url}
          </Text>

          <Text>Request ID: {request.id}</Text>
          <Text>Created: {request.createdAt}</Text>
          <Text>Retry count: {request.retryCount}</Text>
          <Text>
            Data: {JSON.stringify(request.data)}
          </Text>
        </View>
      ))}
    </ScrollView>
  );
}
