import { request } from './api';

function post(path, payload, token) {
  return request(path, {
    method: 'POST',
    token,
    body: JSON.stringify(payload),
  });
}

export function registerCustomer(payload) {
  return post('/auth/register', payload);
}

export function verifyEmailCode(payload) {
  return post('/auth/verify-email', payload);
}

export function resendEmailCode(payload) {
  return post('/auth/resend-email-code', payload);
}

export function loginCustomer(payload) {
  return post('/auth/login', payload);
}

export function verifyLoginCode(payload) {
  return post('/auth/verify-login', payload);
}

export function resendLoginCode(payload) {
  return post('/auth/resend-login-code', payload);
}

export function getMe(token) {
  return request('/auth/me', { token });
}

export function getShopProducts() {
  return request('/store/products');
}

export function getPublicHomepageSettings() {
  return request('/store/homepage-settings');
}

export function subscribeNewsletter(payload) {
  return post('/store/newsletter', payload);
}

export function getShopProduct(id) {
  return request(`/store/products/${id}`);
}

export function saveReview(token, id, payload) {
  return post(`/store/products/${id}/review`, payload, token);
}

export function deleteReview(token, id) {
  return request(`/store/products/${id}/review`, {
    method: 'DELETE',
    token,
  });
}

export function placeOrder(token, payload) {
  return post('/store/orders', payload, token);
}

export function getMyOrders(token) {
  return request('/store/orders', { token });
}

export function getOrderPaymentStatus(token, orderId) {
  return request(`/store/orders/${orderId}/payment-status`, { token });
}
