import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, TextField, Button, Typography, Alert, Snackbar } from '@mui/material';
import { useForm } from '@mantine/form';
import axios from 'axios';

interface FormValues {
  currentPassword?: string;
  newPassword: string;
  confirmPassword: string;
}

interface NotificationState {
  show: boolean;
  type: string;
  message: string;
}

interface ResetPasswordProps {
  isForgotPassword?: boolean;
}

const validatePassword = (password: string) => {
  const errors = [];
  
  if (password.length < 8) errors.push("At least 8 characters");
  if (!/[A-Z]/.test(password)) errors.push("At least one uppercase letter");
  if (!/\d/.test(password)) errors.push("At least one number");
  if (!/[!@#$%^&*]/.test(password)) errors.push("At least one special character");
  
  return errors.length ? errors : null;
};

export default function ResetPassword({ isForgotPassword = false }: ResetPasswordProps) {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState<NotificationState>({
    show: false,
    type: "",
    message: "",
  });

  const form = useForm<FormValues>({
    initialValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
    validate: {
      currentPassword: (value) => !isForgotPassword && !value ? 'Current password is required' : null,
      newPassword: (value) => validatePassword(value),
      confirmPassword: (value, values) =>
        value !== values.newPassword ? 'Passwords did not match' : null,
    },
  });

  const handleSubmit = async (values: FormValues) => {
    setIsLoading(true);
    try {
      if (isForgotPassword) {
        const response = await axios.post(`${API_BASE_URL}/auth/update-password`, {
          token,
          newPassword: values.newPassword,
        });
        showNotification('success', response.data.message);
        setTimeout(() => navigate('/signin'), 2000);
      } else {
        const email = localStorage.getItem('email');
        const response = await axios.post(`${API_BASE_URL}/auth/reset-password`, {
          email,
          oldPassword: values.currentPassword,
          newPassword: values.newPassword,
        });
        showNotification('success', response.data.message);
        setTimeout(() => navigate('/signin'), 2000);
      }
    } catch (err) {
      const errorMessage = axios.isAxiosError(err) && err.response?.data?.message 
        ? err.response.data.message 
        : 'An unexpected error occurred';
      showNotification('error', errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const showNotification = (type: string, message: string) => {
    setNotification({ show: true, type, message });
    setTimeout(() => {
      setNotification({ show: false, type: "", message: "" });
    }, 3000);
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        width: '100vw',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(to bottom right, #bbdefb, #b2ebf2)',
        margin: 0,
        padding: 0,
        boxSizing: 'border-box',
        overflow: 'hidden'
      }}
    >
      <Box
        sx={{
          width: '400px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 4,
          p: 4,
          borderRadius: 2,
          backdropFilter: 'blur(8px)',
          background: 'linear-gradient(to bottom right, rgba(227, 242, 253, 0.8), rgba(255, 255, 255, 0.8))',
          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
        }}
      >
        <Typography
          component="h1"
          sx={{
            fontSize: '2.5rem',
            fontWeight: 'bold',
            color: '#1f2937',
            textAlign: 'center'
          }}
        >
          Projas Conv-BI
        </Typography>

        <Typography
          sx={{
            color: '#4b5563',
            fontSize: '1.125rem',
            textAlign: 'center',
            width: '100%',
            px: 2
          }}
        >
          Reset Password
        </Typography>

        <Box component="form" onSubmit={form.onSubmit(handleSubmit)} sx={{ width: '100%' }}>
          {!isForgotPassword && (
            <TextField
              margin="normal"
              required
              fullWidth
              type="password"
              label="Current Password"
              {...form.getInputProps("currentPassword")}
              sx={{
                '& .MuiOutlinedInput-root': {
                  height: '50px',
                  '& fieldset': {
                    borderColor: '#2563eb',
                  },
                  '&:hover fieldset': {
                    borderColor: '#2563eb',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: '#2563eb',
                  }
                }
              }}
            />
          )}

          <TextField
            margin="normal"
            required
            fullWidth
            type="password"
            label="New Password"
            {...form.getInputProps("newPassword")}
            sx={{
              '& .MuiOutlinedInput-root': {
                height: '50px',
                '& fieldset': {
                  borderColor: '#2563eb',
                },
                '&:hover fieldset': {
                  borderColor: '#2563eb',
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#2563eb',
                }
              }
            }}
          />

          <TextField
            margin="normal"
            required
            fullWidth
            type="password"
            label="Confirm New Password"
            {...form.getInputProps("confirmPassword")}
            sx={{
              '& .MuiOutlinedInput-root': {
                height: '50px',
                '& fieldset': {
                  borderColor: '#2563eb',
                },
                '&:hover fieldset': {
                  borderColor: '#2563eb',
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#2563eb',
                }
              }
            }}
          />

          {form.errors.newPassword && (
            <Box sx={{ mt: 2 }}>
              <Typography color="textSecondary" variant="body2">
                Your password must contain:
              </Typography>
              {Array.isArray(form.errors.newPassword) && form.errors.newPassword.map((error, index) => (
                <Typography key={index} color="error" variant="body2">
                  • {error}
                </Typography>
              ))}
            </Box>
          )}

          <Button
            type="submit"
            fullWidth
            variant="contained"
            disabled={isLoading}
            sx={{
              mt: 3,
              mb: 2,
              bgcolor: '#2563eb',
              height: '50px',
              fontSize: '1rem',
              '&:hover': {
                bgcolor: '#1e40af'
              }
            }}
          >
            Reset Password
          </Button>

          <Button
            fullWidth
            variant="outlined"
            onClick={() => navigate('/signin')}
            sx={{
              color: '#2563eb',
              borderColor: '#2563eb',
              height: '50px',
              fontSize: '1rem',
              '&:hover': {
                borderColor: '#1e40af',
                color: '#1e40af'
              }
            }}
          >
            Back to Sign In
          </Button>
        </Box>
      </Box>

      <Snackbar
        open={notification.show}
        autoHideDuration={6000}
        onClose={() => setNotification({ ...notification, show: false })}
      >
        <Alert 
          onClose={() => setNotification({ ...notification, show: false })} 
          severity={notification.type === 'success' ? 'success' : 'error'}
          sx={{
            width: '100%',
            textAlign: 'center',
            '& .MuiAlert-message': {
              fontSize: '0.875rem'
            }
          }}
        >
          {notification.message}
        </Alert>
      </Snackbar>
    </Box>
  );
} 