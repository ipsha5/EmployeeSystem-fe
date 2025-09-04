import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useOutletContext } from 'react-router-dom';

// API Base URL
const API_URL = 'http://localhost:3000';

const AdminList = () => {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useOutletContext();
  
  // New admin form
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirm_password: ''
  });
  const [formErrors, setFormErrors] = useState({});
  
  useEffect(() => {
    fetchAdmins();
  }, []);
  
  const fetchAdmins = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/auth/admins`, { withCredentials: true });
      
      if (response.data.status) {
        setAdmins(response.data.data);
      } else {
        setError('Failed to load admin data.');
      }
    } catch (err) {
      console.error('Failed to fetch admins:', err);
      setError('Failed to load admin data. Please try again later.');
    } finally {
      setLoading(false);
    }
  };
  
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    
    // Clear validation error when field is edited
    if (formErrors[name]) {
      setFormErrors({
        ...formErrors,
        [name]: null
      });
    }
  };
  
  const validateForm = () => {
    const errors = {};
    
    if (!formData.name.trim()) errors.name = 'Name is required';
    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Email is invalid';
    }
    
    if (!formData.password) {
      errors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }
    
    if (formData.password !== formData.confirm_password) {
      errors.confirm_password = 'Passwords do not match';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    try {
      const response = await axios.post(
        `${API_URL}/auth/register`, 
        {
          name: formData.name,
          email: formData.email,
          password: formData.password
        },
        { withCredentials: true }
      );
      
      if (response.data.status) {
        // Success
        fetchAdmins(); // Refresh admin list
        resetForm();
        setShowForm(false);
        alert('Admin added successfully!');
      } else {
        alert(response.data.message || 'Failed to add admin');
      }
    } catch (err) {
      console.error('Failed to add admin:', err);
      alert(`Failed to add admin. ${err.response?.data?.message || 'Please try again.'}`);
    }
  };
  
  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      password: '',
      confirm_password: ''
    });
    setFormErrors({});
  };
  
  const handleDeleteAdmin = async (id) => {
    // Prevent deleting yourself
    if (id === user.id) {
      alert("You cannot delete your own account.");
      return;
    }
    
    if (!window.confirm('Are you sure you want to delete this admin?')) {
      return;
    }
    
    try {
      const response = await axios.delete(`${API_URL}/auth/delete-admin/${id}`, { withCredentials: true });
      
      if (response.data.status) {
        setAdmins(admins.filter(admin => admin.id !== id));
        alert('Admin deleted successfully');
      } else {
        alert(response.data.message || 'Failed to delete admin');
      }
    } catch (err) {
      console.error('Delete error:', err);
      alert('Failed to delete admin. Please try again.');
    }
  };
  
  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }
  
  return (
    <>
      <div className="page-header">
        <h1>Admin Management</h1>
        <small>Manage system administrators</small>
      </div>
      
      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}
      
      {/* Admin Form */}
      {showForm && (
        <div className="modal-overlay">
          <div className="employee-form-container" style={{ maxWidth: '500px' }}>
            <div className="form-header">
              <h2>Add New Admin</h2>
              <button className="close-btn" onClick={() => setShowForm(false)}>×</button>
            </div>
            
            <form onSubmit={handleSubmit} className="employee-form">
              <div className="form-section">
                <div className="form-group">
                  <label htmlFor="name">Full Name *</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className={formErrors.name ? 'error' : ''}
                  />
                  {formErrors.name && <div className="error-message">{formErrors.name}</div>}
                </div>
                
                <div className="form-group">
                  <label htmlFor="email">Email Address *</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className={formErrors.email ? 'error' : ''}
                  />
                  {formErrors.email && <div className="error-message">{formErrors.email}</div>}
                </div>
                
                <div className="form-group">
                  <label htmlFor="password">Password *</label>
                  <input
                    type="password"
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    className={formErrors.password ? 'error' : ''}
                  />
                  {formErrors.password && <div className="error-message">{formErrors.password}</div>}
                </div>
                
                <div className="form-group">
                  <label htmlFor="confirm_password">Confirm Password *</label>
                  <input
                    type="password"
                    id="confirm_password"
                    name="confirm_password"
                    value={formData.confirm_password}
                    onChange={handleInputChange}
                    className={formErrors.confirm_password ? 'error' : ''}
                  />
                  {formErrors.confirm_password && <div className="error-message">{formErrors.confirm_password}</div>}
                </div>
              </div>
              
              <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Add Admin
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      
      {/* Admin Table */}
      <div className="employee-table-container">
        <div className="table-header">
          <h2>Administrators</h2>
          <div className="table-actions">
            <button className="add-employee-btn" onClick={() => setShowForm(true)}>
              <span className="icon">➕</span> Add Admin
            </button>
          </div>
        </div>
        
        <div className="table-responsive">
          <table className="employee-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {admins.length > 0 ? (
                admins.map(admin => (
                  <tr key={admin.id}>
                    <td>#{admin.id}</td>
                    <td>
                      <div className="employee-name">
                        <div className="avatar" style={{backgroundColor: '#3498db'}}>{admin.name.charAt(0)}</div>
                        <span>{admin.name}</span>
                        {admin.id === user.id && (
                          <span className="current-user-badge">You</span>
                        )}
                      </div>
                    </td>
                    <td>{admin.email}</td>
                    <td>
                      <span className="role-badge">Administrator</span>
                    </td>
                    <td className="actions">
                      <button 
                        className="action-btn delete-btn" 
                        title="Delete"
                        onClick={() => handleDeleteAdmin(admin.id)}
                        disabled={admin.id === user.id}
                      >
                        🗑️
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="no-data">
                    No administrators found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};

export default AdminList; 