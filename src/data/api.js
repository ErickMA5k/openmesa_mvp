import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = (
  process.env.EXPO_PUBLIC_API_URL || 'https://openmesa-api.duckdns.org'
).replace(/\/+$/, '');
export const CHAVE_TOKEN = '@openmesa:access-token';

async function apiRequest(method, path, body, { authenticated = true } = {}) {
  const token = authenticated ? await AsyncStorage.getItem(CHAVE_TOKEN) : null;
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
  } catch {
    throw new Error('Não foi possível conectar ao servidor.');
  }

  const responseBody = await response.json().catch(() => null);
  if (!response.ok) {
    const message = Array.isArray(responseBody?.message)
      ? responseBody.message.join(' ')
      : responseBody?.message;
    const error = new Error(message || `O servidor respondeu com HTTP ${response.status}.`);
    error.status = response.status;
    throw error;
  }

  return responseBody;
}

export const apiGet = (path) => apiRequest('GET', path);
export const apiPost = (path, body, options) => apiRequest('POST', path, body, options);
export const apiPatch = (path, body) => apiRequest('PATCH', path, body);
export const apiDelete = (path) => apiRequest('DELETE', path);
export const apiPostPublic = (path, body) =>
  apiRequest('POST', path, body, { authenticated: false });
