import { useState } from 'react';
import { 
  Box, 
  Button, 
  TextField, 
  Typography, 
  Alert, 
  Snackbar 
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function ForgotPassword() {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState({ show: false, message: '', type: 'success' });
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/auth/forgot-password`, {
        email: email
      });
      setNotification({
        show: true,
        message: response.data.message || 'Reset link sent successfully!',
        type: 'success'
      });
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.data) {
        setNotification({
          show: true,
          message: err.response.data.message || 'An error occurred',
          type: 'error'
        });
      } else {
        setNotification({
          show: true,
          message: 'An unexpected error occurred',
          type: 'error'
        });
      }
    } finally {
      setIsLoading(false);
    }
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
          Forgot Password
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
          Enter your email to receive reset instructions
        </Typography>

        <Box component="form" onSubmit={handleSubmit} sx={{ width: '100%' }}>
          <TextField
            margin="normal"
            required
            fullWidth
            id="email"
            label="Email Address"
            name="email"
            autoComplete="email"
            autoFocus
            value={email}
            onChange={(e) => setEmail(e.target.value)}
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
            Send Reset Link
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
            Back to Login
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