import React, { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';

// API Base URL
const API_URL = 'http://localhost:3000';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user starts typing
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate form
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      const response = await axios.post(`${API_URL}/register`, {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: 'user' // Default role
      });
      
      console.log('Registration successful:', response.data);
      
      if (response.data.status) {
        // Store user data
        localStorage.setItem('user', JSON.stringify(response.data.data));
        
        // Redirect to dashboard
        alert('Registration successful! Welcome ' + response.data.data.name);
        navigate('/dashboard');
      }
    } catch (err) {
      console.error('Registration error:', err);
      
      if (err.response?.status === 409) {
        setError('User with this email already exists');
      } else if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else if (err.request) {
        setError('No response from server. Please check your connection.');
      } else {
        setError('Failed to register. Please try again later.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='d-flex justify-content-center align-items-center vh-100 LoginPage'>
      <div className='p-3 LoginForm'>
        <div className="text-center mb-2">
          <i className="fas fa-user-plus fa-2x mb-1" style={{ color: '#3498db' }}></i>
          <h2>Register</h2>
        </div>
        
        {error && (
          <div className="alert alert-danger py-1" role="alert">
            <i className="fas fa-exclamation-circle me-2"></i>
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit}>
          <div className="mb-2">
            <label htmlFor="name" className="form-label">Full Name</label>
            <div className="input-group">
              <span className="input-group-text">
                <i className="fas fa-user"></i>
              </span>
              <input 
                type="text" 
                id="name"
                name="name" 
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                className="form-control"
                required
              />
            </div>
          </div>
          
          <div className="mb-2">
            <label htmlFor="email" className="form-label">Email Address</label>
            <div className="input-group">
              <span className="input-group-text">
                <i className="fas fa-envelope"></i>
              </span>
              <input 
                type="email" 
                id="email"
                name="email" 
                value={formData.email}
                onChange={handleChange}
                autoComplete="off" 
                placeholder="Enter your email"
                className="form-control"
                required
              />
            </div>
          </div>
          
          <div className="mb-2">
            <label htmlFor="password" className="form-label">Password</label>
            <div className="input-group">
              <span className="input-group-text">
                <i className="fas fa-lock"></i>
              </span>
              <input 
                type="password" 
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Create a password"
                className="form-control"
                required
              />
            </div>
            <small className="text-muted">Must be at least 6 characters</small>
          </div>
          
          <div className="mb-3">
            <label htmlFor="confirmPassword" className="form-label">Confirm Password</label>
            <div className="input-group">
              <span className="input-group-text">
                <i className="fas fa-lock"></i>
              </span>
              <input 
                type="password" 
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm your password"
                className="form-control"
                required
              />
            </div>
          </div>
          
          <button 
            type="submit" 
            className="btn btn-primary w-100"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                Registering...
              </>
            ) : (
              <>Register</>
            )}
          </button>
        </form>
        
        <div className="text-center mt-2">
          <p className="mb-0 small">Already have an account? <Link to="/login" className="text-decoration-none">Login</Link></p>
        </div>
      </div>
    </div>
  );
}

export default Register; 