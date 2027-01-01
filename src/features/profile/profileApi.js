import api from '@/lib/axios';

const userPath = (userId) => `/users/${encodeURIComponent(userId)}`;

export async function getUserById(userId, { signal } = {}) {
  const { data } = await api.get(userPath(userId), { signal });
  return data;
}

export async function updateUserById(userId, { fullName, gender, dob, address }, { signal } = {}) {
  const { data } = await api.put(userPath(userId), { fullName, gender, dob, address }, { signal });
  return data;
}

export async function updateUserAvatar(userId, file, { signal } = {}) {
  const formData = new FormData();
  formData.append('file', file);
  const { data } = await api.putForm(`${userPath(userId)}/avatar`, formData, { signal });
  return data;
}

export async function deleteUserAvatar(userId, { signal } = {}) {
  await api.delete(`${userPath(userId)}/avatar`, { signal });
}

export async function updateUserStatus(userId, enabled, { signal } = {}) {
  await api.patch(`${userPath(userId)}/status`, { enabled }, { signal });
}
