import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, TextField, Button, Typography, Alert, Snackbar } from '@mui/material';
import { useForm } from '@mantine/form';
import axios from 'axios';

interface FormValues {
  emailOtp: string;
  password: string;
  confirmPassword: string;
}

interface NotificationState {
  show: boolean;
  type: string;
  message: string;
}

export default function ActivateAccount() {
  const { token } = useParams<{ token: string }>();
  console.log("ActivateAccount component rendered, token:", token);
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState<NotificationState>({
    show: false,
    type: "",
    message: "",
  });

  const form = useForm<FormValues>({
    initialValues: {
      emailOtp: "",
      password: "",
      confirmPassword: "",
    },
    validate: {
      emailOtp: (value) => (value.length === 6 ? null : 'OTP must be 6 digits'),
      password: (value) => (value.length < 8 ? 'Password must be at least 8 characters' : null),
      confirmPassword: (value, values) =>
        value !== values.password ? 'Passwords did not match' : null,
    },
  });

  const handleSubmit = async (values: FormValues) => {
    if (!token) {
      showNotification('error', 'Invalid activation link');
      return;
    }

    setIsLoading(true);
    try {
      const response = await axios.post('http://localhost:3001/auth/activate', {
        token,
        emailOtp: values.emailOtp,
        password: values.password,
      });
      
      showNotification('success', response.data.message);
      setTimeout(() => {
        navigate('/signin');
      }, 2000);
    } catch (err) {
      const errorMessage = axios.isAxiosError(err) && err.response?.data?.message 
        ? err.response.data.message 
        : 'An unexpected error occurred';
      showNotification('error', errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const showNotification = (type: string, message: string, delay = 3000) => {
    setNotification({ show: true, type, message });
    setTimeout(() => {
      setNotification({ show: false, type: "", message: "" });
    }, delay);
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
          Activate your account
        </Typography>

        <Box component="form" onSubmit={form.onSubmit(handleSubmit)} sx={{ width: '100%' }}>
          <TextField
            margin="normal"
            required
            fullWidth
            label="Enter 6-digit OTP"
            {...form.getInputProps("emailOtp")}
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
            label="Create Password"
            {...form.getInputProps("password")}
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
            label="Confirm Password"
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
            Activate Account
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
