interface JWTPayload {
  role?: string;
  email?: string;
  guid?: string;
  exp?: number;
  [key: string]: any;
}

export const decodeJWT = (token: string): JWTPayload | null => {
  try {
    const cleanToken = token.replace('Bearer ', '');
    const base64Url = cleanToken.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error('Error decoding JWT:', error);
    return null;
  }
};

export const getUserRoleFromToken = (): string | null => {
  const token = localStorage.getItem('token');
  if (!token) return null;
  
  const payload = decodeJWT(token);
  return payload?.role || null;
};

export const getUserEmailFromToken = (): string | null => {
  const token = localStorage.getItem('token');
  if (!token) return null;
  
  const payload = decodeJWT(token);
  return payload?.email || null;
};

export const getUserGuidFromToken = (): string | null => {
  const token = localStorage.getItem('token');
  if (!token) return null;
  
  const payload = decodeJWT(token);
  return payload?.guid || null;
};