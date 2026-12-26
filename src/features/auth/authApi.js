import api from '@/lib/axios';

export async function login({ identifier, password }, { signal } = {}) {
  const { data } = await api.post('/auth/login', { identifier, password }, { signal });
  return data;
}

export async function register({ fullName, gender, dob, email, phone, address, password }, { signal } = {}) {
  const { data } = await api.post('/auth/register', { fullName, gender, dob, email, phone, address, password }, { signal });
  return data;
}
