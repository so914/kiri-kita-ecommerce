import { request } from './api';

function toBody(payload) {
  return payload instanceof FormData ? payload : JSON.stringify(payload);
}

export function getProducts() {
  return request('/products');
}

export function getProductById(id) {
  return request(`/products/${id}`);
}

export function createProduct(payload) {
  return request('/products', {
    method: 'POST',
    body: toBody(payload),
  });
}

export function updateProduct(id, payload) {
  return request(`/products/${id}`, {
    method: 'PUT',
    body: toBody(payload),
  });
}

export function deleteProduct(id) {
  return request(`/products/${id}`, {
    method: 'DELETE',
  });
}
