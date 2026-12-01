
import { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

import {
  checkNetworkStatus,
  subscribeToNetworkChanges,
  NetworkStatus,
} from '../network/networkService';

export default function NetworkTestScreen() {
  const [status, setStatus] =
    useState<NetworkStatus>('unknown');

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    checkNetworkStatus()
      .then((result) => {
        if (active) {
          setStatus(result);
          setLoading(false);
        }
      })
      .catch((error) => {
        console.error('NetInfo error:', error);
        if (active) setLoading(false);
      });

    const unsubscribe = subscribeToNetworkChanges(
      (newStatus) => {
        if (active) {
          setStatus(newStatus);
          setLoading(false);
        }
      }
    );

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>
        SmartCity Network Test
      </Text>

      {loading ? (
        <ActivityIndicator size="large" />
      ) : (
        <>
          <Text style={styles.label}>
            Current network status:
          </Text>

          <Text style={styles.status}>
            {status.toUpperCase()}
          </Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#f5f7fa',
  },
  heading: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    marginBottom: 12,
  },
  status: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#2563eb',
  },
});
