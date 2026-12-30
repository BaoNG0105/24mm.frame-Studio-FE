import api from '@/lib/axios';

export async function listPublicServices({ page = 0, size = 20, signal } = {}) {
  const { data } = await api.get('/services', { params: { page, size }, signal });
  return data;
}

export async function getPublicService(serviceId, { signal } = {}) {
  const { data } = await api.get(`/services/${encodeURIComponent(serviceId)}`, { signal });
  return data;
}
