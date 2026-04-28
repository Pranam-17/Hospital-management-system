import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../api';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const isRegisterParam = queryParams.get('register') === 'true';

  const [isRegister, setIsRegister] = useState(isRegisterParam);
  const [role, setRole] = useState('patient');
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', age: '', contact: '', specialization: '', availableDays: ''
  });
  const [error, setError] = useState('');

  useEffect(() => {
    setIsRegister(isRegisterParam);
  }, [isRegisterParam]);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (isRegister) {
        await api.post('/auth/register', { ...formData, role });
        setIsRegister(false); // Switch to login after register
        alert('Registration successful! Please login.');
      } else {
        const res = await api.post('/auth/login', { email: formData.email, password: formData.password, role });
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.user));
        
        if (role === 'patient') navigate('/patient-dashboard');
        else if (role === 'doctor') navigate('/doctor-dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'An error occurred');
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-background">
      <div className="card w-full max-w-md">
        <h2 className="text-2xl font-bold text-center mb-6">{isRegister ? 'Register' : 'Login'}</h2>
        
        {error && <div className="bg-error text-white p-3 rounded mb-4 text-sm">{error}</div>}

        <div className="flex gap-2 mb-6">
          <button 
            className={`flex-1 py-2 rounded font-medium ${role === 'patient' ? 'bg-primary text-white' : 'bg-gray-200'}`} 
            onClick={() => setRole('patient')}>Patient
          </button>
          <button 
            className={`flex-1 py-2 rounded font-medium ${role === 'doctor' ? 'bg-primary text-white' : 'bg-gray-200'}`} 
            onClick={() => setRole('doctor')}>Doctor
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {isRegister && (
            <input type="text" name="name" placeholder="Full Name" value={formData.name} onChange={handleChange} required />
          )}
          
          <input type="email" name="email" placeholder="Email Address" value={formData.email} onChange={handleChange} required />
          <input type="password" name="password" placeholder="Password" value={formData.password} onChange={handleChange} required />

          {isRegister && role === 'patient' && (
            <>
              <input type="number" name="age" placeholder="Age" value={formData.age} onChange={handleChange} />
              <input type="text" name="contact" placeholder="Contact Number" value={formData.contact} onChange={handleChange} />
            </>
          )}

          {isRegister && role === 'doctor' && (
            <>
              <input type="text" name="specialization" placeholder="Specialization (e.g. Cardiology)" value={formData.specialization} onChange={handleChange} />
              <input type="text" name="availableDays" placeholder="Available Days (e.g. Mon, Wed, Fri)" value={formData.availableDays} onChange={handleChange} />
            </>
          )}

          <button type="submit" className="btn btn-primary mt-2">{isRegister ? 'Create Account' : 'Sign In'}</button>
        </form>

        <p className="text-center mt-6 text-sm text-muted">
          {isRegister ? 'Already have an account?' : "Don't have an account?"}
          <button className="text-primary font-medium ml-1" onClick={() => setIsRegister(!isRegister)}>
            {isRegister ? 'Login here' : 'Register here'}
          </button>
        </p>
      </div>
    </div>
  );
};

export default Login;
