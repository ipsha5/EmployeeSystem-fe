import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import './dashboard.css';

const Settings = () => {
  const { user } = useOutletContext();
  const [activeTab, setActiveTab] = useState('system');
  
  return (
    <>
      <div className="page-header">
        <h1>Settings</h1>
        <small>System configuration</small>
      </div>
      
      {/* Settings Tabs */}
      <div className="settings-tabs">
        <button 
          className={`tab-btn ${activeTab === 'system' ? 'active' : ''}`}
          onClick={() => setActiveTab('system')}
        >
          System
        </button>
        <button 
          className={`tab-btn ${activeTab === 'account' ? 'active' : ''}`}
          onClick={() => setActiveTab('account')}
        >
          Account
        </button>
      </div>
      
      {/* System Tab Content */}
      {activeTab === 'system' && (
        <div className="settings-panel">
          <h3>System Settings</h3>
          <p>System settings will be implemented in a future update.</p>
          <div className="settings-section">
            <h4>General</h4>
            <div className="form-group">
              <label>Company Name</label>
              <input type="text" className="form-control" placeholder="Your Company Name" />
            </div>
            <div className="form-group">
              <label>Time Zone</label>
              <select className="form-control">
                <option>GMT (UTC+0)</option>
                <option>EST (UTC-5)</option>
                <option>PST (UTC-8)</option>
                <option>IST (UTC+5:30)</option>
              </select>
            </div>
          </div>
          
          <div className="settings-section">
            <h4>Notifications</h4>
            <div className="form-check">
              <input type="checkbox" id="emailNotif" className="form-check-input" />
              <label htmlFor="emailNotif">Enable email notifications</label>
            </div>
            <div className="form-check">
              <input type="checkbox" id="systemNotif" className="form-check-input" />
              <label htmlFor="systemNotif">Enable system notifications</label>
            </div>
          </div>
        </div>
      )}
      
      {/* Account Tab Content */}
      {activeTab === 'account' && (
        <div className="settings-panel">
          <h3>Account Settings</h3>
          <div className="settings-section">
            <h4>Profile</h4>
            <div className="form-group">
              <label>Name</label>
              <input type="text" className="form-control" defaultValue={user?.name || 'Admin User'} />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input type="email" className="form-control" defaultValue={user?.email || 'admin@example.com'} />
            </div>
            <div className="form-group">
              <label>Role</label>
              <input type="text" className="form-control" value={user?.role || 'Admin'} disabled />
            </div>
          </div>
          
          <div className="settings-section">
            <h4>Password</h4>
            <div className="form-group">
              <label>Current Password</label>
              <input type="password" className="form-control" />
            </div>
            <div className="form-group">
              <label>New Password</label>
              <input type="password" className="form-control" />
            </div>
            <div className="form-group">
              <label>Confirm New Password</label>
              <input type="password" className="form-control" />
            </div>
            <button className="btn-primary">Update Password</button>
          </div>
        </div>
      )}
    </>
  );
};

export default Settings; 