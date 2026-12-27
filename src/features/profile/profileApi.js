import api from '@/lib/axios';

const userPath = (userId) => `/users/${encodeURIComponent(userId)}`;

export async function getUserById(userId, { signal } = {}) {
  const { data } = await api.get(userPath(userId), { signal });
  return data;
}

export async function updateUserById(userId, { fullName, gender, dob, address, avatarUrl }, { signal } = {}) {
  const { data } = await api.put(userPath(userId), { fullName, gender, dob, address, avatarUrl }, { signal });
  return data;
}

export async function updateUserStatus(userId, enabled, { signal } = {}) {
  await api.patch(`${userPath(userId)}/status`, { enabled }, { signal });
}
