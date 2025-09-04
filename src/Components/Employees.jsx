import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useOutletContext } from 'react-router-dom';

// API Base URL
const API_URL = 'http://localhost:3000';

// Sample department data (replace with API call)
const departments = [
  { id: 1, name: 'Engineering', color: '#3498db' },
  { id: 2, name: 'Sales', color: '#2ecc71' },
  { id: 3, name: 'Marketing', color: '#9b59b6' },
  { id: 4, name: 'Finance', color: '#f39c12' },
  { id: 5, name: 'Human Resources', color: '#e74c3c' },
  { id: 6, name: 'Creative', color: '#1abc9c' },
  { id: 7, name: 'Legal', color: '#34495e' }
];

// Sample positions data (replace with API call)
const positions = [
  'Manager',
  'Developer',
  'Designer',
  'Analyst',
  'Sales Representative',
  'Marketing Specialist',
  'HR Coordinator',
  'Accountant',
  'Legal Advisor'
];

// Employment types
const employmentTypes = [
  'Full-Time',
  'Part-Time',
  'Contract',
  'Intern'
];

// Locations
const locations = [
  'Headquarters',
  'Remote',
  'Branch Office',
  'Field'
];

const initialFormState = {
  first_name: '',
  last_name: '',
  email: '',
  password: '',
  confirm_password: '',
  phone: '',
  date_of_birth: '',
  hire_date: '',
  department: '',
  position: '',
  employment_type: 'Full-Time',
  location: 'Headquarters',
  salary: '',
  address: '',
  city: '',
  state: '',
  postal_code: '',
  country: '',
  emergency_contact_name: '',
  emergency_contact_phone: '',
  bio: ''
};

const Employees = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const { user } = useOutletContext();
  
  // Form management states
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState(initialFormState);
  const [formMode, setFormMode] = useState('add'); // 'add' or 'edit'
  const [formErrors, setFormErrors] = useState({});
  const [profileImage, setProfileImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [formStep, setFormStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  
  useEffect(() => {
    fetchEmployees();
  }, []);
  
  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/employees`);
      
      if (response.data.status) {
        setEmployees(response.data.data);
      } else {
        setError(response.data.message || 'Failed to load employees data.');
      }
    } catch (err) {
      console.error('Failed to fetch employees:', err);
      setError('Failed to load employees data. Please try again later.');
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
  
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfileImage(file);
      
      // Create preview URL
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };
  
  const clearImageSelection = () => {
    setProfileImage(null);
    setImagePreview(null);
  };
  
  const validateForm = () => {
    const errors = {};
    
    // Required fields for step 1
    if (formStep === 1) {
      if (!formData.first_name.trim()) errors.first_name = 'First name is required';
      if (!formData.last_name.trim()) errors.last_name = 'Last name is required';
      if (!formData.email.trim()) {
        errors.email = 'Email is required';
      } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
        errors.email = 'Email is invalid';
      }
      
      // Password validation only for new employees
      if (formMode === 'add') {
        if (!formData.password) {
          errors.password = 'Password is required';
        } else if (formData.password.length < 6) {
          errors.password = 'Password must be at least 6 characters';
        }
        
        if (formData.password !== formData.confirm_password) {
          errors.confirm_password = 'Passwords do not match';
        }
      }
    }
    
    // Required fields for step 2
    if (formStep === 2) {
      if (!formData.department) errors.department = 'Department is required';
      if (!formData.position) errors.position = 'Position is required';
      if (!formData.hire_date) errors.hire_date = 'Hire date is required';
      
      if (!formData.salary) {
        errors.salary = 'Salary is required';
      } else if (isNaN(formData.salary) || Number(formData.salary) <= 0) {
        errors.salary = 'Please enter a valid salary amount';
      }
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };
  
  const nextStep = () => {
    if (validateForm()) {
      setFormStep(formStep + 1);
    }
  };
  
  const prevStep = () => {
    setFormStep(formStep - 1);
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setSubmitting(true);
    
    try {
      // Create FormData object for file uploads
      const formDataToSend = new FormData();
      
      // Append all form fields
      Object.keys(formData).forEach(key => {
        // Skip employee_id for create mode
        if (formMode === 'add' && key === 'employee_id') return;
        
        // For date fields, format them as YYYY-MM-DD if they exist
        if ((key === 'date_of_birth' || key === 'hire_date') && formData[key]) {
          formDataToSend.append(key, formData[key]);
        } else {
          formDataToSend.append(key, formData[key]);
        }
      });
      
      // Append profile image if exists
      if (profileImage) {
        formDataToSend.append('profile_image', profileImage);
      }
      
      let response;
      
      if (formMode === 'add') {
        // Create new employee
        response = await axios.post(
          `${API_URL}/employees`, 
          formDataToSend,
          { 
            headers: { 'Content-Type': 'multipart/form-data' },
            withCredentials: true
          }
        );
      } else {
        // Update existing employee
        response = await axios.put(
          `${API_URL}/employees/${formData.employee_id}`, 
          formDataToSend,
          { 
            headers: { 'Content-Type': 'multipart/form-data' },
            withCredentials: true
          }
        );
      }
      
      if (response.data.status) {
        // Success
        fetchEmployees(); // Refresh employee list
        resetForm();
        setShowForm(false);
        alert(formMode === 'add' ? 'Employee added successfully!' : 'Employee updated successfully!');
      } else {
        throw new Error(response.data.message || `Failed to ${formMode === 'add' ? 'add' : 'update'} employee`);
      }
      
    } catch (err) {
      console.error(`Failed to ${formMode === 'add' ? 'save' : 'update'} employee:`, err);
      setError(`Failed to ${formMode === 'add' ? 'save' : 'update'} employee data. ${err.message || 'Please try again.'}`);
    } finally {
      setSubmitting(false);
    }
  };
  
  const openAddForm = () => {
    setFormMode('add');
    setFormData(initialFormState);
    setFormStep(1);
    setProfileImage(null);
    setImagePreview(null);
    setFormErrors({});
    setShowForm(true);
  };
  
  const openEditForm = (employee) => {
    setFormMode('edit');
    
    // Split name into first and last name (simplified approach)
    const nameParts = employee.name.split(' ');
    const firstName = nameParts[0];
    const lastName = nameParts.slice(1).join(' ');
    
    setFormData({
      ...initialFormState,
      employee_id: employee.id,
      first_name: firstName,
      last_name: lastName,
      email: employee.email,
      department: employee.department,
      position: employee.position,
      salary: employee.salary.toString(),
      hire_date: employee.hire_date
    });
    setFormStep(1);
    setShowForm(true);
  };
  
  const resetForm = () => {
    setFormData(initialFormState);
    setFormStep(1);
    setFormErrors({});
    setProfileImage(null);
    setImagePreview(null);
  };
  
  const closeForm = () => {
    setShowForm(false);
    resetForm();
  };

  const filteredEmployees = employees.filter(employee => 
    employee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    employee.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    employee.position.toLowerCase().includes(searchTerm.toLowerCase()) ||
    employee.department.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  // Delete employee function
  const handleDeleteEmployee = async (id) => {
    if (!window.confirm('Are you sure you want to delete this employee?')) {
      return;
    }
    
    try {
      const response = await axios.delete(`${API_URL}/employees/${id}`);
      
      if (response.data.status) {
        // Remove employee from state
        setEmployees(employees.filter(emp => emp.id !== id));
        alert('Employee deleted successfully');
      } else {
        alert(response.data.message || 'Failed to delete employee');
      }
    } catch (err) {
      console.error('Delete error:', err);
      alert('Failed to delete employee. Please try again.');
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
        <h1>Employees</h1>
        <small>Manage your team members</small>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {/* Employee Form */}
      {showForm && (
        <div className="modal-overlay">
          <div className="employee-form-container">
            <div className="form-header">
              <h2>{formMode === 'add' ? 'Add New Employee' : 'Edit Employee'}</h2>
              <button className="close-btn" onClick={closeForm}>×</button>
            </div>
            
            <form onSubmit={handleSubmit} className="employee-form">
              {/* Form Steps Indicator */}
              <div className="form-steps">
                <div className={`step ${formStep === 1 ? 'active' : ''} ${formStep > 1 ? 'completed' : ''}`}>
                  <div className="step-number">1</div>
                  <div className="step-title">Basic Info</div>
                </div>
                <div className={`step-connector ${formStep > 1 ? 'active' : ''}`}></div>
                <div className={`step ${formStep === 2 ? 'active' : ''} ${formStep > 2 ? 'completed' : ''}`}>
                  <div className="step-number">2</div>
                  <div className="step-title">Job Details</div>
                </div>
                <div className={`step-connector ${formStep > 2 ? 'active' : ''}`}></div>
                <div className={`step ${formStep === 3 ? 'active' : ''}`}>
                  <div className="step-number">3</div>
                  <div className="step-title">Additional Info</div>
                </div>
              </div>
              
              {/* Step 1: Basic Information */}
              {formStep === 1 && (
                <div className="form-step">
                  <div className="form-section">
                    <h3>Personal Information</h3>
                    
                    <div className="profile-image-section">
                      <div className="image-preview">
                        {imagePreview ? (
                          <img src={imagePreview} alt="Profile Preview" />
                        ) : (
                          <div className="no-image">
                            <span>{formData.first_name ? formData.first_name.charAt(0) : '👤'}</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="image-controls">
                        <label className="upload-btn">
                          <input 
                            type="file" 
                            accept="image/*" 
                            onChange={handleImageChange}
                            hidden
                          />
                          {imagePreview ? 'Change Photo' : 'Upload Photo'}
                        </label>
                        
                        {imagePreview && (
                          <button 
                            type="button" 
                            className="remove-image-btn"
                            onClick={clearImageSelection}
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                    
                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="first_name">First Name *</label>
                        <input
                          type="text"
                          id="first_name"
                          name="first_name"
                          value={formData.first_name}
                          onChange={handleInputChange}
                          className={formErrors.first_name ? 'error' : ''}
                        />
                        {formErrors.first_name && <div className="error-message">{formErrors.first_name}</div>}
                      </div>
                      
                      <div className="form-group">
                        <label htmlFor="last_name">Last Name *</label>
                        <input
                          type="text"
                          id="last_name"
                          name="last_name"
                          value={formData.last_name}
                          onChange={handleInputChange}
                          className={formErrors.last_name ? 'error' : ''}
                        />
                        {formErrors.last_name && <div className="error-message">{formErrors.last_name}</div>}
                      </div>
                    </div>
                    
                    <div className="form-row">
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
                        <label htmlFor="phone">Phone Number</label>
                        <input
                          type="tel"
                          id="phone"
                          name="phone"
                          value={formData.phone}
                          onChange={handleInputChange}
                        />
                      </div>
                    </div>
                    
                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="date_of_birth">Date of Birth</label>
                        <input
                          type="date"
                          id="date_of_birth"
                          name="date_of_birth"
                          value={formData.date_of_birth}
                          onChange={handleInputChange}
                        />
                      </div>
                    </div>
                    
                    {formMode === 'add' && (
                      <>
                        <h3 className="mt-4">Account Security</h3>
                        <div className="form-row">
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
                      </>
                    )}
                  </div>
                </div>
              )}
              
              {/* Step 2: Job Details */}
              {formStep === 2 && (
                <div className="form-step">
                  <div className="form-section">
                    <h3>Job Information</h3>
                    
                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="department">Department *</label>
                        <select
                          id="department"
                          name="department"
                          value={formData.department}
                          onChange={handleInputChange}
                          className={formErrors.department ? 'error' : ''}
                        >
                          <option value="">Select Department</option>
                          {departments.map(dept => (
                            <option key={dept.id} value={dept.name}>{dept.name}</option>
                          ))}
                        </select>
                        {formErrors.department && <div className="error-message">{formErrors.department}</div>}
                      </div>
                      
                      <div className="form-group">
                        <label htmlFor="position">Position *</label>
                        <select
                          id="position"
                          name="position"
                          value={formData.position}
                          onChange={handleInputChange}
                          className={formErrors.position ? 'error' : ''}
                        >
                          <option value="">Select Position</option>
                          {positions.map((position, index) => (
                            <option key={index} value={position}>{position}</option>
                          ))}
                        </select>
                        {formErrors.position && <div className="error-message">{formErrors.position}</div>}
                      </div>
                    </div>
                    
                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="employment_type">Employment Type</label>
                        <select
                          id="employment_type"
                          name="employment_type"
                          value={formData.employment_type}
                          onChange={handleInputChange}
                        >
                          {employmentTypes.map((type, index) => (
                            <option key={index} value={type}>{type}</option>
                          ))}
                        </select>
                      </div>
                      
                      <div className="form-group">
                        <label htmlFor="location">Location</label>
                        <select
                          id="location"
                          name="location"
                          value={formData.location}
                          onChange={handleInputChange}
                        >
                          {locations.map((location, index) => (
                            <option key={index} value={location}>{location}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    
                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="hire_date">Hire Date *</label>
                        <input
                          type="date"
                          id="hire_date"
                          name="hire_date"
                          value={formData.hire_date}
                          onChange={handleInputChange}
                          className={formErrors.hire_date ? 'error' : ''}
                        />
                        {formErrors.hire_date && <div className="error-message">{formErrors.hire_date}</div>}
                      </div>
                      
                      <div className="form-group">
                        <label htmlFor="salary">Salary (Annual) *</label>
                        <input
                          type="number"
                          id="salary"
                          name="salary"
                          value={formData.salary}
                          onChange={handleInputChange}
                          placeholder="0.00"
                          min="0"
                          step="1000"
                          className={formErrors.salary ? 'error' : ''}
                        />
                        {formErrors.salary && <div className="error-message">{formErrors.salary}</div>}
                      </div>
                    </div>
                  </div>
                </div>
              )}
              
              {/* Step 3: Additional Information */}
              {formStep === 3 && (
                <div className="form-step">
                  <div className="form-section">
                    <h3>Contact Information</h3>
                    
                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="address">Address</label>
                        <input
                          type="text"
                          id="address"
                          name="address"
                          value={formData.address}
                          onChange={handleInputChange}
                        />
                      </div>
                    </div>
                    
                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="city">City</label>
                        <input
                          type="text"
                          id="city"
                          name="city"
                          value={formData.city}
                          onChange={handleInputChange}
                        />
                      </div>
                      
                      <div className="form-group">
                        <label htmlFor="state">State/Province</label>
                        <input
                          type="text"
                          id="state"
                          name="state"
                          value={formData.state}
                          onChange={handleInputChange}
                        />
                      </div>
                    </div>
                    
                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="postal_code">Postal Code</label>
                        <input
                          type="text"
                          id="postal_code"
                          name="postal_code"
                          value={formData.postal_code}
                          onChange={handleInputChange}
                        />
                      </div>
                      
                      <div className="form-group">
                        <label htmlFor="country">Country</label>
                        <input
                          type="text"
                          id="country"
                          name="country"
                          value={formData.country}
                          onChange={handleInputChange}
                        />
                      </div>
                    </div>
                    
                    <h3 className="mt-4">Emergency Contact</h3>
                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="emergency_contact_name">Contact Name</label>
                        <input
                          type="text"
                          id="emergency_contact_name"
                          name="emergency_contact_name"
                          value={formData.emergency_contact_name}
                          onChange={handleInputChange}
                        />
                      </div>
                      
                      <div className="form-group">
                        <label htmlFor="emergency_contact_phone">Contact Phone</label>
                        <input
                          type="tel"
                          id="emergency_contact_phone"
                          name="emergency_contact_phone"
                          value={formData.emergency_contact_phone}
                          onChange={handleInputChange}
                        />
                      </div>
                    </div>
                    
                    <h3 className="mt-4">Additional Details</h3>
                    <div className="form-row">
                      <div className="form-group full-width">
                        <label htmlFor="bio">Bio / Notes</label>
                        <textarea
                          id="bio"
                          name="bio"
                          value={formData.bio}
                          onChange={handleInputChange}
                          rows="4"
                        ></textarea>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              
              <div className="form-actions">
                {formStep > 1 && (
                  <button 
                    type="button" 
                    className="btn-secondary" 
                    onClick={prevStep}
                  >
                    Previous
                  </button>
                )}
                
                {formStep < 3 ? (
                  <button 
                    type="button" 
                    className="btn-primary" 
                    onClick={nextStep}
                  >
                    Next
                  </button>
                ) : (
                  <button 
                    type="submit" 
                    className="btn-primary"
                    disabled={submitting}
                  >
                    {submitting ? 'Saving...' : 'Save Employee'}
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Employee Management Section */}
      <div className="employee-table-container">
        <div className="table-header">
          <h2>Employees Directory</h2>
          <div className="table-actions">
            <div className="search-bar">
              <input 
                type="text" 
                placeholder="Search employees..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="form-control"
              />
            </div>
            <button className="add-employee-btn" onClick={openAddForm}>
              <span className="icon">➕</span> Add Employee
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
                <th>Position</th>
                <th>Department</th>
                <th>Salary</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredEmployees.length > 0 ? (
                filteredEmployees.map(employee => (
                  <tr key={employee.id}>
                    <td>#{employee.id}</td>
                    <td>
                      <div className="employee-name">
                        <div className="avatar">{employee.name.charAt(0)}</div>
                        <span>{employee.name}</span>
                      </div>
                    </td>
                    <td>{employee.email}</td>
                    <td>{employee.position}</td>
                    <td>
                      <span className="department-badge">{employee.department}</span>
                    </td>
                    <td>${employee.salary.toLocaleString()}</td>
                    <td className="actions">
                      <button className="action-btn view-btn" title="View Details">👁️</button>
                      <button 
                        className="action-btn edit-btn" 
                        title="Edit"
                        onClick={() => openEditForm(employee)}
                      >✏️</button>
                      <button 
                        className="action-btn delete-btn" 
                        title="Delete"
                        onClick={() => handleDeleteEmployee(employee.id)}
                      >🗑️</button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="no-data">
                    {searchTerm ? 'No matching employees found' : 'No employees found'}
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

export default Employees; 