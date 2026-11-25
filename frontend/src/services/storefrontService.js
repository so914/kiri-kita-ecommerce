import { request } from './api';

export function getAdminHomepageSettings() {
  return request('/storefront-settings');
}

export function saveHomepageSettings(payload) {
  return request('/storefront-settings', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}
