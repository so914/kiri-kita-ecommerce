import { request } from './api';

export function getStats(days) {
  return request(`/stats?days=${days}`);
}
