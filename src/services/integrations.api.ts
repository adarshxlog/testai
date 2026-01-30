//@ts-nocheck
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    // Ensure headers object exists and merge Authorization header
    config.headers = config.headers || {};
    // Remove 'Bearer ' prefix if it exists, then add it back
    const cleanToken = token.replace('Bearer ', '');
    config.headers['Authorization'] = `Bearer ${cleanToken}`;
  }
  // For FormData, don't set Content-Type - let axios set it automatically with boundary
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  }
  return config;
});
const ZOHO_SCHEDULER_BASE_URL = import.meta.env.VITE_ZOHO_SCHEDULER_URL;
const ZOHO_SCHEDULER_API_KEY = import.meta.env.VITE_ZOHO_SCHEDULER_API_KEY;
interface TallyConfigPayload {
  client_id?: string;
  software_type: string; // "tally"
  details: {
      period_in_years: 1 | 2;
      single_tally: boolean;
      zip_files: {
          current_year: string; 
          previous_year?: string; 
      };
      credentials: {
          current_year: {
              username: string;
              password: string;
              company: string;
              tally: { release: string; version: string; others: boolean; };
          };
          previous_year?: {
              username: string;
              password: string;
              company: string;
              tally: { release: string; version: string; others: boolean; };
          };
      };
      
      inventory_module_is_valid?: boolean | null;
      closing_stock_entries_included?: boolean | null;
  };
}

interface TallyUploadPayload {
    config: TallyConfigPayload; // The structured JSON object
    files: File[]; // The file objects
}




interface TallyUploadPayload {
    config: TallyConfigPayload; // The structured JSON object
    files: File[]; // The file objects
}

interface ZohoConfigPayload {
  client_id: string;
  software_type: string; // "zoho"
  details: {
    connection_details: {
      client_id: string;
      client_secret: string;
      org_id: string;
      redirect_url: string;
      refresh_token: string;
    };
    data_refresh: {
      type: 'auto' | 'manual';
      frequency: 'daily' | 'weekly' | 'monthly' | null;
    };
  };
  upload_by: string;
}

export async function uploadTally(payload: TallyUploadPayload) {
  const fd = new FormData();
  payload.files.forEach((f) => fd.append('files', f));
  fd.append('config', JSON.stringify(payload.config));

  const { data } = await api.post('/integrations/tally/upload', fd, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function confirmTallyInventory(payload: { 
    uploadId: string; 
    inventory_module_is_valid: boolean; 
    closing_stock_entries_included?: boolean | null; 
}) {
  const { data } = await api.post('/integrations/tally/confirm-inventory', payload);
  return data;
}



// New Tally Upload API with S3 and Tally Gateway integration
export interface TallyUploadResponse {
  step1: {
    success: boolean;
    s3Uri?: string;
    message: string;
  };
  step2: {
    instanceId: string;
    updated_config: any;
  };
}

export async function uploadTallyToS3AndGateway(formData: FormData): Promise<TallyUploadResponse> {
  // Don't set Content-Type manually - axios will set it automatically with boundary for FormData
  // This ensures the Authorization header from the interceptor is preserved
  const { data } = await api.post('/file-upload/tally', formData, {
    timeout: 120000, // 2 minutes timeout for file upload and processing
  });
  return data;
}

export async function zohoConnect(credentials: {
  clientId: string;
  clientSecret: string;
  orgId: string;
  refreshToken: string;
  redirectUrl: string; 
}) {
  const { data } = await api.post('/integrations/zoho/connect', credentials);
  return data;
}

export async function zohoExtract(payload: ZohoConfigPayload) {
  const { data } = await api.post('/integrations/zoho/extract', payload);
  return data;
}

export async function zohoSchedule(payload: ZohoConfigPayload) {
  const { data } = await api.post('/integrations/zoho/schedule', payload);
  return data;
}


export async function zohoSchedulerConnect(payload: ZohoConfigPayload) {
  const { data } = await axios.post(
    `${ZOHO_SCHEDULER_BASE_URL}/connect`,
    payload,
    {
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ZOHO_SCHEDULER_API_KEY,
        accept: 'application/json',
      },
    },
  );

  return data;
}

export async function zohoSchedulerTestConnection(payload: ZohoConfigPayload) {
  const { data } = await axios.post(
    `${ZOHO_SCHEDULER_BASE_URL}/test-connection`,
    payload,
    {
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ZOHO_SCHEDULER_API_KEY,
        accept: 'application/json',
      },
    },
  );

  return data;
}

export async function checkClientExists(clientId: string) {
  const { data } = await axios.get(
    `${ZOHO_SCHEDULER_BASE_URL}/client/${clientId}`,
    {
      headers: {
        'x-api-key': ZOHO_SCHEDULER_API_KEY,
        accept: 'application/json',
      },
    },
  );

  return data;
}

