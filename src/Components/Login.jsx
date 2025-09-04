import React, { useState } from 'react';  // Add useState import
import './style.css';  // Ensure this path is correct and contains your background styling
import axios from 'axios'
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const [values, setValues] = useState({
       email: '',
       password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
       
  const handleSubmit = (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    
    console.log('Attempting login with:', values);
    
    axios.post('http://localhost:3000/auth/adminlogin', values, {
      withCredentials: true
    })
      .then(result => {
        console.log('Login response:', result.data);
        if(result.data.loginStatus) {
          localStorage.setItem('user', JSON.stringify(result.data.user));
          alert('Login successful!');
          navigate('/dashboard');
        } else {
          setError(result.data.Error || 'Login failed');
        }
      })
      .catch(err => {
        console.error('Login error:', err);
        setError('Server error. Please try again later.');
      })
      .finally(() => {
        setLoading(false);
      });
  }

  return (
    <div className="d-flex justify-content-center align-items-center vh-100 loginPage">
      <div className="p-3 rounded border loginForm">
        <div className="text-center mb-3">
          <h2>Login</h2>
          <p className="text-muted small mb-0">Employee Management System</p>
        </div>
        
        {error && (
          <div className="alert alert-danger py-2">
            <i className="fas fa-exclamation-circle me-2"></i>
            {error}
          </div>
        )}
        
        <div className="alert alert-info py-2 small">
          <strong>Test Account:</strong> admin@example.com / admin123
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="email"><strong>Email:</strong></label>
            <input
              type="email"
              name="email"
              autoComplete="off"
              placeholder="Enter Email"
              onChange={(e) => setValues({...values, email: e.target.value})} 
              className="form-control rounded-0"
              value={values.email}
              required
            />
          </div>

          <div className="mb-3">
            <label htmlFor="password"><strong>Password:</strong></label>
            <input
              type="password"
              name="password"
              placeholder="Enter Password"
              onChange={(e) => setValues({...values, password: e.target.value})} 
              className="form-control rounded-0"
              value={values.password}
              required
            />
          </div>

          <button 
            type="submit"
            className="btn btn-success w-100 rounded-0 mb-2"
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Log in'}
          </button>

          <div className="mb-1">
            <input
              type="checkbox"
              name="remember"
              id="remember"
              className="me-2"
            />
            <label htmlFor="remember">Remember me</label>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
