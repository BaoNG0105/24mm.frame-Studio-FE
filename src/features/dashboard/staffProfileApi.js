import api from '@/lib/axios';

export async function listPublicStaff({ signal } = {}) {
  const staff = [];
  let page = 0;
  let totalPages;

  do {
    const { data } = await api.get('/staff', { params: { page, size: 100 }, signal });
    staff.push(...data.content);
    totalPages = data.page.totalPages;
    page += 1;
  } while (page < totalPages);

  return staff;
}

export async function getStaffProfile(staffId, { signal } = {}) {
  const { data } = await api.get(`/staff/${encodeURIComponent(staffId)}`, { signal });
  return data;
}

export async function updateMyStaffProfile(fields, { signal } = {}) {
  const { data } = await api.put('/staff/me/profile', fields, { signal });
  return data;
}
