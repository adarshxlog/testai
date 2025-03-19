import { useState } from 'react';
import { 
  Box, 
  Button, 
  TextField, 
  Typography, 
  Alert, 
  Snackbar,
} from '@mui/material';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function SignUp() {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [notificationMessage, setNotificationMessage] = useState('');
  const [showNotification, setShowNotification] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/auth/signup`, {
        email
      });
      
      setError('');
      setNotificationMessage(response.data.message);
      setShowNotification(true);
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.data) {
        setError('error');
        setNotificationMessage(err.response.data.message);
        setShowNotification(true);
      } else {
        setError('error');
        setNotificationMessage('An unexpected error occurred');
        setShowNotification(true);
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
          Enter your email to create account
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
            Register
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
        open={showNotification}
        autoHideDuration={6000}
        onClose={() => setShowNotification(false)}
      >
        <Alert 
          onClose={() => setShowNotification(false)} 
          severity={error ? "error" : "success"}
          sx={{
            width: '100%',
            textAlign: 'center',
            '& .MuiAlert-message': {
              fontSize: '0.875rem'
            }
          }}
        >
          {notificationMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
} 