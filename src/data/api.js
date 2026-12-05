import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = (
  process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000'
).replace(/\/+$/, '');
export const CHAVE_TOKEN = '@openmesa:access-token';

async function apiRequest(method, path, body) {
  const token = await AsyncStorage.getItem(CHAVE_TOKEN);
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
    throw new Error(message || `O servidor respondeu com HTTP ${response.status}.`);
  }

  return responseBody;
}

export const apiGet = (path) => apiRequest('GET', path);
export const apiPost = (path, body) => apiRequest('POST', path, body);
export const apiPatch = (path, body) => apiRequest('PATCH', path, body);
export const apiDelete = (path) => apiRequest('DELETE', path);