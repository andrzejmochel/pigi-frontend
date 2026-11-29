const API_URL = import.meta.env.REACT_APP_API_URL;

export class ApiError extends Error {
  constructor(status, message) {
    super(message ?? `Żądanie nie powiodło się (status ${status})`);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request(path, init) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, init);
  } catch {
    throw new ApiError(0);
  }
  if (!response.ok) {
    throw new ApiError(response.status);
  }
  try {
    return await response.json();
  } catch {
    throw new ApiError(0);
  }
}

export function getOrder(id) {
  return request(`/order/${id}`);
}

export function registerOrder(registration) {
  return request('/registration', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(registration),
  });
}
