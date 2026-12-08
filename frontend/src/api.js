const BASE = import.meta.env.VITE_API_URL;

export async function api(path, { method = 'GET', body, token } = {}) {
  const res = await fetch(`${BASE}/api/v1${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` })
    },
    body: body && JSON.stringify(body)
  });
  const data = await res.json();
  if (!res.ok) {
    const error = new Error(data.errors?.join(', ') || data.message);
    error.status = res.status;
    throw error;
  }
  return data;
}
