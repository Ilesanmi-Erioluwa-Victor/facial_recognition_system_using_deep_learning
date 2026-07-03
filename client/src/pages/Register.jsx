import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import RegisterForm from '../components/RegisterForm';
import api from '../api/axiosInstance';
import { useToast } from '../context/ToastContext';

export default function Register() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { addToast } = useToast();

  const handleRegister = async (formData) => {
    setLoading(true);
    try {
      await api.post('/api/auth/register', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      addToast('Registration successful!', 'success');
      navigate('/verify');
    } catch (err) {
      addToast(err.response?.data?.message || 'Registration failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-text-primary">Face Registration</h1>
        <p className="text-text-secondary text-sm mt-1">
          Capture your face photo and fill in your details to register.
        </p>
      </div>
      <RegisterForm onSubmit={handleRegister} loading={loading} />
    </div>
  );
}
