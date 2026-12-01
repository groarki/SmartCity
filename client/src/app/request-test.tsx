
import React, { useState } from 'react';
import {
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { isAxiosError } from 'axios';

import {
  checkNetworkStatus,
  type NetworkStatus,
} from '../network/networkService';

import {
  getWithNetworkCheck,
  OfflineError,
} from '../services/api/networkAwareRequest';

interface TestPost {
  userId: number;
  id: number;
  title: string;
  body: string;
}

export default function RequestTestScreen() {
  const [networkStatus, setNetworkStatus] =
    useState<NetworkStatus>('unknown');

  const [message, setMessage] = useState(
    'Ready to test API requests'
  );

  const [post, setPost] = useState<TestPost | null>(
    null
  );

  const [loading, setLoading] = useState(false);

  const checkConnection = async () => {
    try {
      setLoading(true);

      const status = await checkNetworkStatus();

      setNetworkStatus(status);
      setMessage(`Network status: ${status}`);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Failed to check network status'
      );
    } finally {
      setLoading(false);
    }
  };

  const testApiRequest = async () => {
    try {
      setLoading(true);
      setPost(null);

      const status = await checkNetworkStatus();

      setNetworkStatus(status);

      const result =
        await getWithNetworkCheck<TestPost>(
          'https://jsonplaceholder.typicode.com/posts/1'
        );

      setPost(result);
      setMessage('API request successful');
    } catch (error) {
      if (error instanceof OfflineError) {
        setMessage(
          'Request blocked: device is offline'
        );
      } else if (isAxiosError(error)) {
        if (error.response) {
          setMessage(
            `Server error: ${error.response.status}`
          );
        } else {
          setMessage(
            `Network request failed: ${
              error.code ?? error.message
            }`
          );
        }
      } else {
        setMessage(
          error instanceof Error
            ? error.message
            : 'Unknown request error'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const buttonStyle = {
    padding: 17,
    borderRadius: 10,
    marginBottom: 12,
  };

  const buttonTextStyle = {
    color: '#ffffff',
    fontWeight: 'bold' as const,
    textAlign: 'center' as const,
    fontSize: 15,
  };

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
          fontSize: 26,
          fontWeight: 'bold',
          color: '#111827',
          marginBottom: 8,
        }}
      >
        API Request Test
      </Text>

      <Text
        style={{
          fontSize: 16,
          color: '#6b7280',
          marginBottom: 28,
        }}
      >
        SmartCity - Axios and Network Testing
      </Text>

      <TouchableOpacity
        disabled={loading}
        onPress={checkConnection}
        style={{
          ...buttonStyle,
          backgroundColor: '#2563eb',
          opacity: loading ? 0.6 : 1,
        }}
      >
        <Text style={buttonTextStyle}>
          CHECK NETWORK STATUS
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        disabled={loading}
        onPress={testApiRequest}
        style={{
          ...buttonStyle,
          backgroundColor: '#16a34a',
          opacity: loading ? 0.6 : 1,
        }}
      >
        <Text style={buttonTextStyle}>
          TEST API REQUEST
        </Text>
      </TouchableOpacity>

      <View
        style={{
          backgroundColor: '#ffffff',
          padding: 18,
          borderRadius: 12,
          marginTop: 15,
          marginBottom: 16,
        }}
      >
        <Text
          style={{
            fontSize: 18,
            fontWeight: 'bold',
            marginBottom: 12,
          }}
        >
          Network Information
        </Text>

        <Text>
          Network status: {networkStatus}
        </Text>

        <Text
          style={{
            marginTop: 10,
            color: '#374151',
          }}
        >
          {loading ? 'Processing...' : message}
        </Text>
      </View>

      {post && (
        <View
          style={{
            backgroundColor: '#ffffff',
            padding: 18,
            borderRadius: 12,
            marginBottom: 12,
          }}
        >
          <Text
            style={{
              fontSize: 18,
              fontWeight: 'bold',
              marginBottom: 12,
            }}
          >
            API Response
          </Text>

          <Text>Post ID: {post.id}</Text>
          <Text>User ID: {post.userId}</Text>

          <Text
            style={{
              fontWeight: 'bold',
              marginTop: 12,
            }}
          >
            {post.title}
          </Text>

          <Text style={{ marginTop: 8 }}>
            {post.body}
          </Text>
        </View>
      )}
    </ScrollView>
  );
}
