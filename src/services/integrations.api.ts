import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers = config.headers || {};
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
});

export async function uploadTally(form: {
  client_id?: string;
  files: File[];
  duration: '1year' | '2year';
  sameTally?: boolean;
  username: string;
  password: string;
  version: string;
  username2?: string;
  password2?: string;
  version2?: string;
  company?: string;
  company2?: string;
}) {
  const fd = new FormData();
  form.files.forEach((f) => fd.append('files', f));
  fd.append('duration', form.duration);
  if (typeof form.sameTally === 'boolean') fd.append('sameTally', String(form.sameTally));
  fd.append('username', form.username);
  fd.append('password', form.password);
  fd.append('version', form.version);
  if (form.username2) fd.append('username2', form.username2);
  if (form.password2) fd.append('password2', form.password2);
  if (form.version2) fd.append('version2', form.version2);
  if (form.client_id) fd.append('client_id', form.client_id);
  if (form.company) fd.append('company', form.company);
  if (form.company2) fd.append('company2', form.company2);
  const { data } = await api.post('/integrations/tally/upload', fd, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function confirmTallyInventory(payload: { uploadId: string; applies: boolean; closingStockMonthly?: boolean }) {
  const { data } = await api.post('/integrations/tally/confirm-inventory', payload);
  return data;
}

export async function zohoConnect(credentials: {
  clientId: string;
  clientSecret: string;
  orgId: string;
  refreshToken: string;
}) {
  const { data } = await api.post('/integrations/zoho/connect', credentials);
  return data;
}

export async function zohoExtract(payload: { credentialsId?: string } = {}) {
  const { data } = await api.post('/integrations/zoho/extract', payload);
  return data;
}

export async function zohoSchedule(payload: { mode: 'automatic' | 'manual'; interval?: 'daily' | 'weekly' | 'monthly'; scheduledDate?: string | null; scheduledTime?: string }) {
  const { data } = await api.post('/integrations/zoho/schedule', payload);
  return data;
}

