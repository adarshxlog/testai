import { useState } from 'react';
import { 
  Box, 
  Button, 
  TextField, 
  Typography, 
  Alert, 
  Snackbar,
  Link
} from '@mui/material';
import axios from 'axios';
import { Link as RouterLink, useNavigate } from 'react-router-dom';

interface SignInResponse {
  statusCode: number;
  message: string;
  data?: {
    guid: string;
    email: string;
    passwordUpdatedAt: string;
    role: string;
    accessToken: string;
    refreshToken: string;
  };
}

interface SignInProps {
  onLogin: () => void;
}

export default function SignIn({ onLogin }: SignInProps) {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showNotification, setShowNotification] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await axios.post<SignInResponse>(`${API_BASE_URL}/auth/signin`, {
        email,
        password,
      });

      if (response.data.statusCode === 200 && response.data.data) {
        // Store user data in localStorage
        console.log("Response data : ",response.data.data);
        const { accessToken,email,guid, role, passwordUpdatedAt,refreshToken  } = response.data.data;
        console.log("Token : ",accessToken);
        console.log("Refresh Token : ",refreshToken);
        const passwordUpdatedDate = new Date(passwordUpdatedAt);
        const currentDate = new Date();
        const daysDifference = Math.floor(
          (currentDate.getTime() - passwordUpdatedDate.getTime()) / (1000 * 60 * 60 * 24)
        );

        const passwordExpirationTime = Number(import.meta.env.VITE_PASSWORD_EXPIRATION_TIME);

        if (daysDifference >= passwordExpirationTime) {
          // Store necessary data before redirecting
          localStorage.setItem('token', accessToken);
          localStorage.setItem('refreshToken', refreshToken);
          localStorage.setItem('email', email);
          localStorage.setItem('guid', guid);
          navigate('/reset-password');
          return;
        }

        localStorage.setItem('token', accessToken);
        localStorage.setItem('refreshToken', refreshToken);
        localStorage.setItem('role', role);
        localStorage.setItem('passwordUpdatedAt', passwordUpdatedAt);
        localStorage.setItem('email', email);
        localStorage.setItem('guid', guid);
        
        setError('');
        setShowNotification(true);

        onLogin();
        navigate('/dashboard');
      }
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.data) {
        setError(err.response.data.message);
        setShowNotification(true);
      } else {
        setError('An unexpected error occurred');
        setShowNotification(true);
      }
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
        margin: 0,       // Added
        padding: 0,      // Added
        boxSizing: 'border-box', // Added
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
          Please login to continue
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
          <TextField
            margin="normal"
            required
            fullWidth
            name="password"
            label="Password"
            type="password"
            id="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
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
          
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
            <Link
              component={RouterLink}
              to="/forgot-password"
              sx={{
                fontSize: '0.875rem',
                color: '#2563eb',
                '&:hover': {
                  color: '#1e40af'
                }
              }}
            >
              Forgot Password?
            </Link>
          </Box>

          <Button
            type="submit"
            fullWidth
            variant="contained"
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
            Sign In
          </Button>

          <Button
            fullWidth
            variant="outlined"
            onClick={() => navigate('/signup')}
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
            Sign Up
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
          {error || "Logged in successfully!"}
        </Alert>
      </Snackbar>
    </Box>
  );
}
