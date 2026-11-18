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

export function uploadInspirationMedia(files) {
  const body = new FormData();
  files.forEach((file) => body.append('media', file));
  return request('/storefront-settings/media', {
    method: 'POST',
    body,
  });
}

export function deleteInspirationMedia(id) {
  return request(`/storefront-settings/media/${id}`, {
    method: 'DELETE',
  });
}
