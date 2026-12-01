
import NetInfo, {
  NetInfoState,
} from '@react-native-community/netinfo';

export type NetworkStatus =
  | 'online'
  | 'offline'
  | 'unknown';

export function getNetworkStatus(
  state: NetInfoState
): NetworkStatus {
  if (state.isConnected === false) {
    return 'offline';
  }

  if (
    state.isConnected === true &&
    state.isInternetReachable === true
  ) {
    return 'online';
  }

  if (state.isInternetReachable === false) {
    return 'offline';
  }

  return 'unknown';
}

export async function checkNetworkStatus() {
  const state = await NetInfo.fetch();

  return getNetworkStatus(state);
}

export function subscribeToNetworkChanges(
  callback: (status: NetworkStatus) => void
) {
  return NetInfo.addEventListener((state) => {
    callback(getNetworkStatus(state));
  });
}
