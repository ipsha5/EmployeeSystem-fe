import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useOutletContext } from 'react-router-dom';

// API Base URL
const API_URL = 'http://localhost:3000';

// Department colors
const departmentColors = {
  'Engineering': '#3498db',
  'Sales': '#2ecc71',
  'Marketing': '#9b59b6',
  'Finance': '#f39c12',
  'Human Resources': '#e74c3c',
  'Creative': '#1abc9c',
  'Legal': '#34495e'
};

const initialFormState = {
  name: '',
  description: '',
  color: '#3498db',
  manager: '',
  budget: '',
  location: 'Headquarters'
};

const Departments = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const { user } = useOutletContext();
  
  // Form management states
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState(initialFormState);
  const [formMode, setFormMode] = useState('add');
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  
  useEffect(() => {
    fetchEmployees();
  }, []);
  
  const fetchEmployees = async () => {
    try {
      const response = await axios.get(`${API_URL}/auth/employees`);
      
      if (response.data.status) {
        setEmployees(response.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch employees:', err);
      setError('Failed to load department data. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  // Extract unique departments and calculate stats
  const getDepartmentStats = () => {
    const departmentMap = {};
    
    employees.forEach(employee => {
      if (!departmentMap[employee.department]) {
        departmentMap[employee.department] = {
          name: employee.department,
          employeeCount: 0,
          totalSalary: 0,
          avgSalary: 0,
          employees: []
        };
      }
      
      departmentMap[employee.department].employeeCount++;
      departmentMap[employee.department].totalSalary += employee.salary;
      departmentMap[employee.department].employees.push(employee);
    });
    
    // Calculate average salary
    Object.keys(departmentMap).forEach(dept => {
      departmentMap[dept].avgSalary = 
        departmentMap[dept].totalSalary / departmentMap[dept].employeeCount;
    });
    
    return Object.values(departmentMap);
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
    
    if (!formData.name.trim()) errors.name = 'Department name is required';
    if (!formData.budget.trim()) {
      errors.budget = 'Budget is required';
    } else if (isNaN(formData.budget) || Number(formData.budget) < 0) {
      errors.budget = 'Please enter a valid budget amount';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setSubmitting(true);
    
    try {
      console.log('Form data to submit:', formData);
      
      // In a real app, you would make an API call here
      // For demo, we're just logging the data
      
      // Mock adding the department to our state
      const updatedDepartments = getDepartmentStats();
      
      if (formMode === 'add' && !updatedDepartments.find(d => d.name === formData.name)) {
        // Add mock department data
        const newDept = {
          name: formData.name,
          employeeCount: 0,
          totalSalary: 0,
          avgSalary: 0,
          employees: []
        };
        
        // We would update our backend here in a real app
      }
      
      resetForm();
      setShowForm(false);
      
    } catch (err) {
      console.error('Failed to save department:', err);
      setError('Failed to save department data. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };
  
  const openAddForm = () => {
    setFormMode('add');
    setFormData(initialFormState);
    setFormErrors({});
    setShowForm(true);
  };
  
  const openEditForm = (department) => {
    setFormMode('edit');
    setFormData({
      ...initialFormState,
      name: department.name,
      color: getColorForDepartment(department.name),
      budget: department.totalSalary.toString()
    });
    setShowForm(true);
  };
  
  const resetForm = () => {
    setFormData(initialFormState);
    setFormErrors({});
  };
  
  const closeForm = () => {
    setShowForm(false);
    resetForm();
  };

  const departments = getDepartmentStats();
  
  // Apply filters
  let filteredDepartments = departments.filter(dept => 
    dept.name.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  // Filter by employee count
  if (filterType === 'large') {
    filteredDepartments = filteredDepartments.filter(dept => dept.employeeCount >= 3);
  } else if (filterType === 'small') {
    filteredDepartments = filteredDepartments.filter(dept => dept.employeeCount < 3);
  } else if (filterType === 'high-budget') {
    const avgBudget = departments.reduce((sum, dept) => sum + dept.totalSalary, 0) / Math.max(departments.length, 1);
    filteredDepartments = filteredDepartments.filter(dept => dept.totalSalary > avgBudget);
  }
  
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
        <h1>Departments</h1>
        <small>Manage company departments</small>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {/* Department Form */}
      {showForm && (
        <div className="modal-overlay">
          <div className="employee-form-container">
            <div className="form-header">
              <h2>{formMode === 'add' ? 'Add New Department' : 'Edit Department'}</h2>
              <button className="close-btn" onClick={closeForm}>×</button>
            </div>
            
            <form onSubmit={handleSubmit} className="employee-form">
              <div className="form-section">
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="name">Department Name *</label>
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
                    <label htmlFor="color">Department Color</label>
                    <input
                      type="color"
                      id="color"
                      name="color"
                      value={formData.color}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
                
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="manager">Department Manager</label>
                    <input
                      type="text"
                      id="manager"
                      name="manager"
                      value={formData.manager}
                      onChange={handleInputChange}
                    />
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="budget">Annual Budget *</label>
                    <input
                      type="number"
                      id="budget"
                      name="budget"
                      value={formData.budget}
                      onChange={handleInputChange}
                      className={formErrors.budget ? 'error' : ''}
                      placeholder="0.00"
                      min="0"
                      step="10000"
                    />
                    {formErrors.budget && <div className="error-message">{formErrors.budget}</div>}
                  </div>
                </div>
                
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="location">Location</label>
                    <select
                      id="location"
                      name="location"
                      value={formData.location}
                      onChange={handleInputChange}
                    >
                      <option value="Headquarters">Headquarters</option>
                      <option value="Remote">Remote</option>
                      <option value="Branch Office">Branch Office</option>
                    </select>
                  </div>
                </div>
                
                <div className="form-row">
                  <div className="form-group full-width">
                    <label htmlFor="description">Description</label>
                    <textarea
                      id="description"
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      rows="3"
                    ></textarea>
                  </div>
                </div>
              </div>
              
              <div className="form-actions">
                <button 
                  type="submit" 
                  className="btn-primary"
                  disabled={submitting}
                >
                  {submitting ? 'Saving...' : 'Save Department'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Department Summary Cards */}
      <div className="stats-cards">
        <div className="card">
          <div className="card-body">
            <h5>Total Departments</h5>
            <div className="card-value">{departments.length}</div>
          </div>
          <div className="card-icon department-icon">🏢</div>
        </div>
        
        <div className="card">
          <div className="card-body">
            <h5>Largest Department</h5>
            <div className="card-value">
              {departments.length > 0 
                ? departments.sort((a, b) => b.employeeCount - a.employeeCount)[0].name 
                : 'N/A'}
            </div>
          </div>
          <div className="card-icon employee-icon">👥</div>
        </div>
        
        <div className="card">
          <div className="card-body">
            <h5>Highest Avg. Salary</h5>
            <div className="card-value">
              {departments.length > 0 
                ? `$${Math.round(departments.sort((a, b) => b.avgSalary - a.avgSalary)[0].avgSalary).toLocaleString()}`
                : '$0'}
            </div>
          </div>
          <div className="card-icon salary-icon">💰</div>
        </div>
        
        <div className="card">
          <div className="card-body">
            <h5>Total Budget</h5>
            <div className="card-value">
              ${departments.reduce((sum, dept) => sum + dept.totalSalary, 0).toLocaleString()}
            </div>
          </div>
          <div className="card-icon budget-icon">💵</div>
        </div>
      </div>

      {/* Department Table */}
      <div className="employee-table-container">
        <div className="table-header">
          <h2>Departments Directory</h2>
          <div className="table-actions">
            <div className="filter-controls">
              <div className="search-bar">
                <input 
                  type="text" 
                  placeholder="Search departments..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="form-control"
                />
              </div>
              <div className="filter-dropdown">
                <select 
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className="form-control"
                >
                  <option value="all">All Departments</option>
                  <option value="large">Large Departments (3+ employees)</option>
                  <option value="small">Small Departments (&lt; 3 employees)</option>
                  <option value="high-budget">Above Average Budget</option>
                </select>
              </div>
            </div>
            <button className="add-employee-btn" onClick={openAddForm}>
              <span className="icon">➕</span> Add Department
            </button>
          </div>
        </div>
        
        <div className="table-responsive">
          <table className="employee-table">
            <thead>
              <tr>
                <th>Department</th>
                <th>Employees</th>
                <th>Avg. Salary</th>
                <th>Total Budget</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredDepartments.length > 0 ? (
                filteredDepartments.map(department => (
                  <tr key={department.name}>
                    <td>
                      <div className="department-name">
                        <div className="avatar" style={{ backgroundColor: getColorForDepartment(department.name) }}>
                          {department.name.charAt(0)}
                        </div>
                        <span>{department.name}</span>
                      </div>
                    </td>
                    <td>{department.employeeCount} employees</td>
                    <td>${Math.round(department.avgSalary).toLocaleString()}</td>
                    <td>${department.totalSalary.toLocaleString()}</td>
                    <td className="actions">
                      <button className="action-btn view-btn" title="View Details">👁️</button>
                      <button 
                        className="action-btn edit-btn" 
                        title="Edit"
                        onClick={() => openEditForm(department)}
                      >✏️</button>
                      <button className="action-btn delete-btn" title="Delete">🗑️</button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="no-data">
                    {searchTerm || filterType !== 'all' ? 'No matching departments found' : 'No departments found'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Department Employees Breakdown */}
      {filteredDepartments.length > 0 && (
        <div className="employee-table-container mt-4">
          <div className="table-header">
            <h2>Department Breakdown</h2>
          </div>
          
          <div className="department-breakdown">
            {filteredDepartments.map(department => (
              <div key={department.name} className="department-section">
                <h3 className="department-title">
                  <div className="avatar" style={{ backgroundColor: getColorForDepartment(department.name) }}>
                    {department.name.charAt(0)}
                  </div>
                  {department.name}
                  <span className="department-count">{department.employeeCount} employees</span>
                  <span className="department-budget">${department.totalSalary.toLocaleString()} total budget</span>
                </h3>
                
                <div className="chart-container">
                  <div className="horizontal-bar" style={{ width: `${Math.min(100, (department.employeeCount / Math.max(...departments.map(d => d.employeeCount))) * 100)}%` }}>
                    {Math.round((department.employeeCount / employees.length) * 100)}% of workforce
                  </div>
                </div>
                
                <div className="table-responsive">
                  <table className="employee-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Position</th>
                        <th>Email</th>
                        <th>Salary</th>
                      </tr>
                    </thead>
                    <tbody>
                      {department.employees.map(employee => (
                        <tr key={employee.id}>
                          <td>
                            <div className="employee-name">
                              <div className="avatar">{employee.name.charAt(0)}</div>
                              {employee.name}
                            </div>
                          </td>
                          <td>{employee.position}</td>
                          <td>{employee.email}</td>
                          <td>${employee.salary.toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
};

// Helper function to generate consistent colors for departments
const getColorForDepartment = (departmentName) => {
  return departmentColors[departmentName] || '#95a5a6'; // Default color if not in the list
};

export default Departments; 