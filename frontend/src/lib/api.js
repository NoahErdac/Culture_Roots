// All calls to the Flask backend live here, so pages never build URLs themselves.
const BASE = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request(path, { method = 'GET', body, token } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  // Ignored by the backend today; ready for when moderation routes require a token
  if (token) headers['X-Admin-Token'] = token;

  let response;
  try {
    response = await fetch(`${BASE}/api${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('Cannot reach the server. Is the backend running?', 0);
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    // Non-JSON response; fall through to the status check
  }

  if (!response.ok) {
    throw new ApiError((data && data.error) || `Request failed (${response.status})`, response.status);
  }
  return data;
}

// Approved countries, each with latitude/longitude, three narratives and map URLs
export const getCountries = () => request('/countries');

// The backend has no single-country endpoint yet, so pick it out of the list.
export async function getCountry(id) {
  const countries = await getCountries();
  const match = countries.find((c) => String(c.id) === String(id));
  if (!match) throw new ApiError('Country not found.', 404);
  return match;
}

export const submitEntry = (payload) => request('/submit', { method: 'POST', body: payload });

export const getPending = (token) => request('/admin/pending', { token });

export const reviewEntry = (id, status, token) =>
  request(`/admin/review/${id}`, { method: 'PUT', body: { status }, token });
