const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001';
const apiBase = API_BASE_URL === '/' ? '' : API_BASE_URL;

export async function request(path, options = {}) {
  const { token, headers, body, ...rest } = options;
  const isForm = body instanceof FormData;
  const bearer = token ?? localStorage.getItem('shop_token');

  const response = await fetch(`${apiBase}${path}`, {
    ...rest,
    body,
    headers: {
      ...(isForm ? {} : { 'Content-Type': 'application/json' }),
      ...(bearer ? { Authorization: `Bearer ${bearer}` } : {}),
      ...(headers || {}),
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401 && ['SESSION_EXPIRED', 'SESSION_INVALID', 'AUTH_REQUIRED'].includes(data?.code)) {
      window.dispatchEvent(new Event('auth-expired'));
    }
    const error = new Error(data?.message || 'Request failed');
    error.data = data;
    error.status = response.status;
    error.code = data?.code;
    throw error;
  }

  return data;
}

export function imageUrl(path) {
  if (typeof path !== 'string' || path.length > 64 || !/^\/uploads\/[a-f0-9-]+\.(jpg|png|webp)$/.test(path)) return '';
  try {
    const url = new URL(`${apiBase}${path}`, window.location.origin);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
}

export { API_BASE_URL };
