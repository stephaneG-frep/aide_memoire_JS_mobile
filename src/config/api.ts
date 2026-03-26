import Constants from 'expo-constants';

export function getDefaultBackendUrl() {
  const hostUri = Constants.expoConfig?.hostUri || '';
  const host = hostUri.split(':')[0];
  if (!host) return 'http://localhost:8787';
  return `http://${host}:8787`;
}
