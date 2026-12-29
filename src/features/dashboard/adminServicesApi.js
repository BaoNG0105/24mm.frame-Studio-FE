import api from '@/lib/axios';

const adminPath = '/admin/services';

function appendImages(formData, files) {
  for (const file of files) formData.append('files', file);
}

export async function listAdminServices({ page = 0, size = 20, search, active, minPrice, maxPrice, signal } = {}) {
  const params = { page, size, search: search?.trim() || undefined, active, minPrice, maxPrice };
  const { data } = await api.get(adminPath, { params, signal });
  return data;
}

export async function getAdminServiceCounts({ signal } = {}) {
  const [active, inactive] = await Promise.all([
    listAdminServices({ size: 1, active: true, signal }),
    listAdminServices({ size: 1, active: false, signal }),
  ]);
  const activeCount = active.page.totalElements;
  const inactiveCount = inactive.page.totalElements;
  return { total: activeCount + inactiveCount, active: activeCount, inactive: inactiveCount };
}

export async function getAdminService(serviceId, { signal } = {}) {
  const id = serviceId.toLowerCase();
  const { data } = await api.get(`${adminPath}/${encodeURIComponent(id)}`, { signal });
  return data;
}

export async function createAdminService(fields, { files = [], signal } = {}) {
  const formData = new FormData();
  formData.append('service', new Blob([JSON.stringify(fields)], { type: 'application/json' }));
  appendImages(formData, files);
  const { data } = await api.postForm(adminPath, formData, { signal });
  return data;
}

export async function updateAdminService(id, fields, { signal } = {}) {
  const { data } = await api.put(`${adminPath}/${encodeURIComponent(id)}`, fields, { signal });
  return data;
}

export async function updateAdminServiceImages(id, files, { signal } = {}) {
  const formData = new FormData();
  appendImages(formData, files);
  const { data } = await api.putForm(`${adminPath}/${encodeURIComponent(id)}/images`, formData, { signal });
  return data;
}

export async function updateAdminServiceStatus(id, active, { signal } = {}) {
  await api.patch(`${adminPath}/${encodeURIComponent(id)}/status`, { active }, { signal });
}

export async function deleteAdminService(id, { signal } = {}) {
  await api.delete(`${adminPath}/${encodeURIComponent(id)}`, { signal });
}
