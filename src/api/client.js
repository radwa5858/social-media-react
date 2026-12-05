export const BASE_URL = 'https://route-posts.routemisr.com';

const TOKEN_KEY = 'token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

function normalizeDetails(errors) {
  if (!Array.isArray(errors)) return [];
  return errors.map((d) =>
    typeof d === 'string' ? d : d?.message || d?.msg || JSON.stringify(d)
  );
}

export async function request(path, { method = 'GET', body, auth = true } = {}) {
  const headers = {};
  const isFormData = body instanceof FormData;

  if (body && !isFormData) headers['Content-Type'] = 'application/json';

  const token = getToken();
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? (isFormData ? body : JSON.stringify(body)) : undefined,
  });

  const json = await res.json().catch(() => ({}));

  if (!res.ok || json.success === false) {
    const error = new Error(json.message || 'Something went wrong. Please try again.');
    error.status = res.status;
    error.details = normalizeDetails(json.errors);
    throw error;
  }

  return json;
}