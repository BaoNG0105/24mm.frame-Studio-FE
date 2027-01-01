import api from '@/lib/axios';

const usersPath = '/users';

export async function listAdminUsers({ role, search, enabled, page = 0, size = 20, signal } = {}) {
  const params = { role, search: search?.trim() || undefined, enabled, page, size };
  const { data } = await api.get(usersPath, { params, signal });
  return data;
}

export async function getAdminUserCounts(role, { signal } = {}) {
  const [enabled, disabled] = await Promise.all([
    listAdminUsers({ role, enabled: true, size: 1, signal }),
    listAdminUsers({ role, enabled: false, size: 1, signal }),
  ]);
  return {
    total: enabled.page.totalElements + disabled.page.totalElements,
    enabled: enabled.page.totalElements,
    disabled: disabled.page.totalElements,
  };
}

export async function deleteAdminUser(userId, { signal } = {}) {
  await api.delete(`${usersPath}/${encodeURIComponent(userId)}`, { signal });
}

export async function createAdminStaff({ fullName, gender, dob, email, phone, address, password }, { signal } = {}) {
  const { data } = await api.post('/admin/staff', { fullName, gender, dob, email, phone, address, password }, { signal });
  return data;
}
