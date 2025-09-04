import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useOutletContext } from 'react-router-dom';
import './dashboard.css'; // We'll create this CSS file next

// API Base URL
const API_URL = 'http://localhost:3000';

const Dashboard = () => {
  const [employees, setEmployees] = useState([]);
  const [recentEmployees, setRecentEmployees] = useState([]);
  const [departmentData, setDepartmentData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const { user } = useOutletContext();
  
  useEffect(() => {
    fetchEmployees();
  }, []);
  
  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/employees`);
      
      if (response.data.status) {
        const allEmployees = response.data.data;
        setEmployees(allEmployees);
        
        // Sort employees by hire date (newest first) and take the first 5
        const sortedEmployees = [...allEmployees].sort((a, b) => 
          new Date(b.hire_date) - new Date(a.hire_date)
        ).slice(0, 5);
        
        setRecentEmployees(sortedEmployees);
        
        // Process department data
        processDepartmentData(allEmployees);
      } else {
        setError('Failed to load employees data. Please try again later.');
      }
    } catch (err) {
      console.error('Failed to fetch employees:', err);
      setError('Failed to load employees data. Please try again later.');
    } finally {
      setLoading(false);
    }
  };
  
  const processDepartmentData = (employeeList) => {
    const departments = {};
    
    // Group employees by department
    employeeList.forEach(emp => {
      if (!departments[emp.department]) {
        departments[emp.department] = {
          name: emp.department,
          count: 0,
          totalSalary: 0,
          employees: []
        };
      }
      
      departments[emp.department].count++;
      departments[emp.department].totalSalary += emp.salary;
      departments[emp.department].employees.push(emp);
    });
    
    // Convert to array and calculate averages
    const departmentArray = Object.values(departments).map(dept => ({
      ...dept,
      averageSalary: dept.totalSalary / dept.count
    }));
    
    // Sort by employee count (highest first)
    departmentArray.sort((a, b) => b.count - a.count);
    
    setDepartmentData(departmentArray);
  };

  const filteredEmployees = employees.filter(employee => 
    employee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    employee.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    employee.position.toLowerCase().includes(searchTerm.toLowerCase()) ||
    employee.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatistics = () => {
    const departments = [...new Set(employees.map(emp => emp.department))];
    const totalSalary = employees.reduce((sum, emp) => sum + emp.salary, 0);
    
    // Calculate new hires in the last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const newHires = employees.filter(emp => {
      const hireDate = new Date(emp.hire_date);
      return hireDate >= thirtyDaysAgo;
    }).length;
    
    return {
      totalEmployees: employees.length,
      departments: departments.length,
      averageSalary: employees.length ? (totalSalary / employees.length).toFixed(2) : 0,
      newHires: newHires,
      totalSalary: totalSalary
    };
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

  const stats = getStatistics();
  
  return (
    <>
      <div className="page-header">
        <h1>Dashboard</h1>
        <small>Employee Management System</small>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {/* Welcome message */}
      <div className="welcome-card">
        <div className="welcome-message">
          <h2>Welcome back, {user?.name || 'Admin'}!</h2>
          <p>Here's what's happening with your team today.</p>
        </div>
        <div className="date-display">
          {new Date().toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-cards">
        <div className="card">
          <div className="card-body">
            <h5>Total Employees</h5>
            <div className="card-value">{stats.totalEmployees}</div>
          </div>
          <div className="card-icon employee-icon">👥</div>
        </div>
        
        <div className="card">
          <div className="card-body">
            <h5>Departments</h5>
            <div className="card-value">{stats.departments}</div>
          </div>
          <div className="card-icon department-icon">🏢</div>
        </div>
        
        <div className="card">
          <div className="card-body">
            <h5>Average Salary</h5>
            <div className="card-value">${stats.averageSalary}</div>
          </div>
          <div className="card-icon salary-icon">💰</div>
        </div>
        
        <div className="card">
          <div className="card-body">
            <h5>New Hires (30 days)</h5>
            <div className="card-value">{stats.newHires}</div>
          </div>
          <div className="card-icon hire-icon">🆕</div>
        </div>
        
        <div className="card">
          <div className="card-body">
            <h5>Total Annual Budget</h5>
            <div className="card-value">${stats.totalSalary.toLocaleString()}</div>
          </div>
          <div className="card-icon budget-icon">💵</div>
        </div>
      </div>

      {/* Dashboard Layout - Two column */}
      <div className="dashboard-grid">
        {/* Left Column - Recent Employees */}
        <div className="dashboard-column">
          <div className="dashboard-card">
            <div className="dashboard-card-header">
              <h3>Recently Hired Employees</h3>
            </div>
            <div className="recent-employees">
              {recentEmployees.length > 0 ? (
                recentEmployees.map(employee => (
                  <div key={employee.id} className="recent-employee-card">
                    <div className="employee-avatar">
                      {employee.profile_image ? (
                        <img src={`${API_URL}/${employee.profile_image}`} alt={employee.name} />
                      ) : (
                        <div className="avatar-placeholder">{employee.name.charAt(0)}</div>
                      )}
                    </div>
                    <div className="employee-details">
                      <h4>{employee.name}</h4>
                      <p className="employee-position">{employee.position}</p>
                      <p className="employee-department">{employee.department}</p>
                      <p className="employee-date">Hired: {new Date(employee.hire_date).toLocaleDateString()}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="no-data">No recent employees found</div>
              )}
            </div>
          </div>
        </div>
        
        {/* Right Column - Department Summary */}
        <div className="dashboard-column">
          <div className="dashboard-card">
            <div className="dashboard-card-header">
              <h3>Department Overview</h3>
            </div>
            <div className="department-overview">
              {departmentData.length > 0 ? (
                departmentData.map(dept => (
                  <div key={dept.name} className="department-overview-item">
                    <div className="department-header">
                      <div className="department-name">
                        <div className="dept-color" style={{ backgroundColor: getDepartmentColor(dept.name) }}></div>
                        <h4>{dept.name}</h4>
                      </div>
                      <div className="department-count">{dept.count} employees</div>
                    </div>
                    <div className="department-progress">
                      <div 
                        className="progress-bar" 
                        style={{
                          width: `${(dept.count / employees.length) * 100}%`,
                          backgroundColor: getDepartmentColor(dept.name)
                        }}
                      ></div>
                    </div>
                    <div className="department-details">
                      <div className="detail-item">
                        <span className="label">Avg. Salary:</span>
                        <span className="value">${Math.round(dept.averageSalary).toLocaleString()}</span>
                      </div>
                      <div className="detail-item">
                        <span className="label">Total Budget:</span>
                        <span className="value">${dept.totalSalary.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="no-data">No department data available</div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Employee Table */}
      <div className="employee-table-container">
        <div className="table-header">
          <h2>Employees Overview</h2>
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
                      <span className="department-badge" style={{backgroundColor: getDepartmentColor(employee.department, '0.2'), color: getDepartmentColor(employee.department)}}>
                        {employee.department}
                      </span>
                    </td>
                    <td>${employee.salary.toLocaleString()}</td>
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

// Helper function to get department colors
const getDepartmentColor = (departmentName, opacity = 1) => {
  const colors = {
    'Engineering': `rgba(52, 152, 219, ${opacity})`,
    'Sales': `rgba(46, 204, 113, ${opacity})`,
    'Marketing': `rgba(155, 89, 182, ${opacity})`,
    'Finance': `rgba(243, 156, 18, ${opacity})`,
    'Human Resources': `rgba(231, 76, 60, ${opacity})`,
    'Creative': `rgba(26, 188, 156, ${opacity})`,
    'Legal': `rgba(52, 73, 94, ${opacity})`
  };
  
  return colors[departmentName] || `rgba(149, 165, 166, ${opacity})`; // Default color
};

export default Dashboard; 