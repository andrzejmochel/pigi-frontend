const API_URL = import.meta.env.REACT_APP_API_URL;

export class ApiError extends Error {
  constructor(status, message, options) {
    super(message ?? `Żądanie nie powiodło się (status ${status})`, options);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request(path, init) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, init);
  } catch (e) {
    throw new ApiError(0, undefined, { cause: e });
  }
  if (!response.ok) {
    throw new ApiError(response.status);
  }
  try {
    return await response.json();
  } catch (e) {
    throw new ApiError(0, undefined, { cause: e });
  }
}

export function getOrder(id) {
  return request(`/order/${encodeURIComponent(id)}`);
}

export function registerOrder(registration) {
  return request('/registration', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(registration),
  });
}

export function getOrderStatus(registrationId) {
  return request(`/order/registrations/${encodeURIComponent(registrationId)}/status`);
}

export function getMailConfirmation(token) {
  return request(`/order/confirmations/${encodeURIComponent(token)}`);
}

export function confirmMail(token) {
  return request(`/order/confirmations/${encodeURIComponent(token)}`, { method: 'POST' });
}
