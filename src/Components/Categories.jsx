import React, { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import './dashboard.css';

// Icons for category design
const categoryIcons = [
  '👤', '👥', '🏢', '💼', '📊', '📁', '📋', '🔧', '💻', '🎨', 
  '📱', '📝', '⚙️', '🔍', '💰', '🚀', '🗂️', '📈', '📉', '🏆'
];

// Color palette for category design
const colorPalette = [
  '#3498db', '#2ecc71', '#9b59b6', '#f39c12', '#e74c3c', 
  '#1abc9c', '#34495e', '#16a085', '#2980b9', '#8e44ad',
  '#f1c40f', '#e67e22', '#d35400', '#27ae60', '#2c3e50'
];

// Form templates
const formTemplates = {
  employee: [
    { id: 'first_name', label: 'First Name', type: 'text', required: true },
    { id: 'last_name', label: 'Last Name', type: 'text', required: true },
    { id: 'email', label: 'Email', type: 'email', required: true },
    { id: 'phone', label: 'Phone', type: 'tel', required: false },
    { id: 'hire_date', label: 'Hire Date', type: 'date', required: true },
    { id: 'job_position', label: 'Job Position', type: 'select', required: true, categoryId: 1 },
    { id: 'department', label: 'Department', type: 'select', required: true, categoryId: 2 },
    { id: 'employment_type', label: 'Employment Type', type: 'select', required: true, categoryId: 3 },
    { id: 'location', label: 'Location', type: 'select', required: false, categoryId: 4 },
    { id: 'salary', label: 'Salary', type: 'number', required: true },
    { id: 'notes', label: 'Notes', type: 'textarea', required: false }
  ],
  department: [
    { id: 'name', label: 'Department Name', type: 'text', required: true },
    { id: 'manager', label: 'Manager', type: 'text', required: false },
    { id: 'description', label: 'Description', type: 'textarea', required: false }
  ]
};

const Categories = () => {
  const { user } = useOutletContext();
  const [categories, setCategories] = useState([
    { id: 1, name: 'Job Position', items: ['Manager', 'Developer', 'Designer', 'Analyst', 'Sales Representative'], color: '#3498db', icon: '💼' },
    { id: 2, name: 'Department', items: ['Engineering', 'Sales', 'Marketing', 'Finance', 'Human Resources', 'Creative', 'Legal'], color: '#9b59b6', icon: '🏢' },
    { id: 3, name: 'Employment Type', items: ['Full-Time', 'Part-Time', 'Contract', 'Intern'], color: '#2ecc71', icon: '📋' },
    { id: 4, name: 'Location', items: ['Headquarters', 'Remote', 'Branch Office', 'Field'], color: '#f39c12', icon: '📍' }
  ]);
  
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newItemName, setNewItemName] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [editItem, setEditItem] = useState({ categoryId: null, itemIndex: null, value: '' });
  
  // Design mode state
  const [designMode, setDesignMode] = useState(false);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('');

  // Form template state
  const [showFormDesigner, setShowFormDesigner] = useState(false);
  const [activeTemplate, setActiveTemplate] = useState('employee');
  const [formFields, setFormFields] = useState(formTemplates.employee);
  const [previewMode, setPreviewMode] = useState(false);
  const [formValues, setFormValues] = useState({});
  
  // Load form fields when template changes
  useEffect(() => {
    setFormFields(formTemplates[activeTemplate]);
    setFormValues({});
  }, [activeTemplate]);
  
  // Handle form value changes
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormValues({
      ...formValues,
      [name]: value
    });
  };
  
  // Handle form submission
  const handleFormSubmit = (e) => {
    e.preventDefault();
    console.log("Form submitted:", formValues);
    // Here you would typically save the data to your backend
    // For now, we'll just log it and clear the form
    setFormValues({});
    setPreviewMode(false);
  };
  
  // Handle category selection
  const handleCategorySelect = (category) => {
    setSelectedCategory(category);
    setNewItemName('');
    if (designMode) {
      setSelectedColor(category.color || '');
      setSelectedIcon(category.icon || '');
    }
  };
  
  // Add new category
  const handleAddCategory = () => {
    if (!newCategoryName.trim()) return;
    
    const newCategory = {
      id: Date.now(),
      name: newCategoryName,
      items: [],
      color: '#3498db', // Default color
      icon: '📁' // Default icon
    };
    
    setCategories([...categories, newCategory]);
    setNewCategoryName('');
    setSelectedCategory(newCategory);
  };
  
  // Add new item to category
  const handleAddItem = () => {
    if (!newItemName.trim() || !selectedCategory) return;
    
    const updatedCategories = categories.map(cat => {
      if (cat.id === selectedCategory.id) {
        return {
          ...cat,
          items: [...cat.items, newItemName]
        };
      }
      return cat;
    });
    
    setCategories(updatedCategories);
    setNewItemName('');
    // Update selected category
    setSelectedCategory(updatedCategories.find(cat => cat.id === selectedCategory.id));
  };
  
  // Delete category
  const handleDeleteCategory = (categoryId) => {
    const updatedCategories = categories.filter(cat => cat.id !== categoryId);
    setCategories(updatedCategories);
    
    if (selectedCategory && selectedCategory.id === categoryId) {
      setSelectedCategory(null);
    }
  };
  
  // Delete item from category
  const handleDeleteItem = (categoryId, itemIndex) => {
    const updatedCategories = categories.map(cat => {
      if (cat.id === categoryId) {
        const updatedItems = [...cat.items];
        updatedItems.splice(itemIndex, 1);
        return {
          ...cat,
          items: updatedItems
        };
      }
      return cat;
    });
    
    setCategories(updatedCategories);
    // Update selected category
    if (selectedCategory && selectedCategory.id === categoryId) {
      setSelectedCategory(updatedCategories.find(cat => cat.id === categoryId));
    }
  };
  
  // Start editing item
  const handleEditItemStart = (categoryId, itemIndex, value) => {
    setEditMode(true);
    setEditItem({ categoryId, itemIndex, value });
  };
  
  // Save edited item
  const handleEditItemSave = () => {
    if (!editItem.value.trim()) return;
    
    const updatedCategories = categories.map(cat => {
      if (cat.id === editItem.categoryId) {
        const updatedItems = [...cat.items];
        updatedItems[editItem.itemIndex] = editItem.value;
        return {
          ...cat,
          items: updatedItems
        };
      }
      return cat;
    });
    
    setCategories(updatedCategories);
    // Update selected category if needed
    if (selectedCategory && selectedCategory.id === editItem.categoryId) {
      setSelectedCategory(updatedCategories.find(cat => cat.id === editItem.categoryId));
    }
    
    setEditMode(false);
    setEditItem({ categoryId: null, itemIndex: null, value: '' });
  };
  
  // Cancel editing
  const handleEditCancel = () => {
    setEditMode(false);
    setEditItem({ categoryId: null, itemIndex: null, value: '' });
  };
  
  // Toggle design mode
  const toggleDesignMode = () => {
    setDesignMode(!designMode);
    if (selectedCategory) {
      setSelectedColor(selectedCategory.color || '');
      setSelectedIcon(selectedCategory.icon || '');
    }
  };
  
  // Update category design
  const updateCategoryDesign = () => {
    if (!selectedCategory) return;
    
    const updatedCategories = categories.map(cat => {
      if (cat.id === selectedCategory.id) {
        return {
          ...cat,
          color: selectedColor,
          icon: selectedIcon
        };
      }
      return cat;
    });
    
    setCategories(updatedCategories);
    setSelectedCategory({
      ...selectedCategory,
      color: selectedColor,
      icon: selectedIcon
    });
  };

  // Find category by ID
  const getCategoryById = (id) => {
    return categories.find(cat => cat.id === id);
  };

  return (
    <>
      <div className="page-header">
        <h1>Categories</h1>
        <small>Manage system categories</small>
        <div className="page-actions">
          <button 
            className={`btn-form-designer ${showFormDesigner ? 'active' : ''}`}
            onClick={() => {
              setShowFormDesigner(!showFormDesigner);
              setSelectedCategory(null);
            }}
          >
            {showFormDesigner ? 'Manage Categories' : 'Form Designer'}
          </button>
        </div>
      </div>
      
      {showFormDesigner ? (
        <div className="settings-panel">
          <h3>Form Designer</h3>
          <p>Create and customize forms used throughout the system</p>
          
          <div className="template-tabs">
            <button 
              className={`template-tab ${activeTemplate === 'employee' ? 'active' : ''}`}
              onClick={() => setActiveTemplate('employee')}
            >
              Employee Form
            </button>
            <button 
              className={`template-tab ${activeTemplate === 'department' ? 'active' : ''}`}
              onClick={() => setActiveTemplate('department')}
            >
              Department Form
            </button>
          </div>
          
          <div className="form-designer-container">
            <div className="form-preview">
              <div className="preview-header">
                <h4>Form Preview</h4>
                <button 
                  className={`btn-preview-mode ${previewMode ? 'active' : ''}`}
                  onClick={() => setPreviewMode(!previewMode)}
                >
                  {previewMode ? 'Edit Mode' : 'Interactive Preview'}
                </button>
              </div>
              
              <div className="preview-container">
                <form onSubmit={handleFormSubmit}>
                  <div className="form-grid">
                    {formFields.map(field => {
                      const category = field.categoryId ? getCategoryById(field.categoryId) : null;
                      
                      return (
                        <div key={field.id} className="form-field">
                          <label htmlFor={field.id}>
                            {field.label}
                            {field.required && <span className="required">*</span>}
                          </label>
                          
                          {field.type === 'select' && category ? (
                            <div className="select-wrapper">
                              <select 
                                id={field.id}
                                name={field.id}
                                required={field.required}
                                value={formValues[field.id] || ''}
                                onChange={handleFormChange}
                                disabled={!previewMode}
                                style={{
                                  borderLeft: `4px solid ${category.color}`
                                }}
                              >
                                <option value="">Select {field.label}</option>
                                {category.items.map((item, index) => (
                                  <option key={index} value={item}>{item}</option>
                                ))}
                              </select>
                              <span className="select-icon">{category.icon}</span>
                            </div>
                          ) : field.type === 'textarea' ? (
                            <textarea
                              id={field.id}
                              name={field.id}
                              required={field.required}
                              value={formValues[field.id] || ''}
                              onChange={handleFormChange}
                              disabled={!previewMode}
                              rows={4}
                            />
                          ) : (
                            <input
                              type={field.type}
                              id={field.id}
                              name={field.id}
                              required={field.required}
                              value={formValues[field.id] || ''}
                              onChange={handleFormChange}
                              disabled={!previewMode}
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                  
                  {previewMode && (
                    <div className="form-actions">
                      <button type="submit" className="btn-primary">Submit</button>
                      <button type="button" className="btn-secondary" onClick={() => setFormValues({})}>Reset</button>
                    </div>
                  )}
                </form>
              </div>
            </div>
            
            <div className="form-editor">
              <h4>Form Fields</h4>
              <p>Drag and drop fields to rearrange them</p>
              
              <div className="field-list">
                {formFields.map((field, index) => (
                  <div key={field.id} className="field-item">
                    <div className="field-info">
                      <span className="field-drag-handle">☰</span>
                      <span className="field-name">{field.label}</span>
                      <span className="field-type">{field.type}</span>
                      {field.required && <span className="field-required">Required</span>}
                    </div>
                    
                    <div className="field-actions">
                      <button className="field-action edit">✏️</button>
                      <button className="field-action required">{field.required ? '★' : '☆'}</button>
                    </div>
                  </div>
                ))}
              </div>
              
              <button className="btn-add-field">
                <span>+</span> Add Field
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="settings-panel">
          <div className="category-manager">
            <div className="category-list-container">
              <div className="category-list-header">
                <h3>Categories</h3>
                <div className="category-add-form">
                  <input
                    type="text"
                    placeholder="New category name"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    className="form-control"
                  />
                  <button 
                    className="btn-add"
                    onClick={handleAddCategory}
                    disabled={!newCategoryName.trim()}
                  >
                    Add
                  </button>
                </div>
              </div>
              
              <div className="category-list">
                {categories.map(category => (
                  <div 
                    key={category.id} 
                    className={`category-item ${selectedCategory && selectedCategory.id === category.id ? 'active' : ''}`}
                    onClick={() => handleCategorySelect(category)}
                    style={{ 
                      borderLeft: `4px solid ${category.color || '#ccc'}` 
                    }}
                  >
                    <div className="category-name">
                      <span>
                        {category.icon && <span className="category-icon">{category.icon}</span>}
                        {category.name}
                      </span>
                      <span className="item-count">{category.items.length}</span>
                    </div>
                    <button 
                      className="btn-delete"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteCategory(category.id);
                      }}
                      title="Delete category"
                    >
                      🗑️
                    </button>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="category-items-container">
              {selectedCategory ? (
                <>
                  <div className="category-items-header">
                    <div className="d-flex align-items-center">
                      <h3>
                        {selectedCategory.icon && (
                          <span className="category-icon" style={{ color: selectedCategory.color }}>
                            {selectedCategory.icon}
                          </span>
                        )} 
                        {selectedCategory.name} Items
                      </h3>
                      <button 
                        className={`btn-design ${designMode ? 'active' : ''}`}
                        onClick={toggleDesignMode}
                        title={designMode ? "Exit Design Mode" : "Customize Category"}
                      >
                        🎨
                      </button>
                    </div>
                    
                    {designMode ? (
                      <div className="design-panel">
                        <div className="design-section">
                          <h4>Choose Color</h4>
                          <div className="color-palette">
                            {colorPalette.map(color => (
                              <div 
                                key={color}
                                className={`color-item ${selectedColor === color ? 'active' : ''}`} 
                                style={{ backgroundColor: color }}
                                onClick={() => setSelectedColor(color)}
                                title={color}
                              />
                            ))}
                          </div>
                        </div>
                        
                        <div className="design-section">
                          <h4>Choose Icon</h4>
                          <div className="icon-palette">
                            {categoryIcons.map(icon => (
                              <div 
                                key={icon}
                                className={`icon-item ${selectedIcon === icon ? 'active' : ''}`}
                                onClick={() => setSelectedIcon(icon)}
                                title={`Icon: ${icon}`}
                              >
                                {icon}
                              </div>
                            ))}
                          </div>
                        </div>
                        
                        <div className="design-preview">
                          <h4>Preview</h4>
                          <div 
                            className="category-preview"
                            style={{ 
                              backgroundColor: selectedColor || selectedCategory.color || '#ccc',
                              color: '#fff'
                            }}
                          >
                            <span className="preview-icon">
                              {selectedIcon || selectedCategory.icon || '📁'}
                            </span>
                            <span className="preview-name">{selectedCategory.name}</span>
                          </div>
                          
                          <button 
                            className="btn-apply-design"
                            onClick={updateCategoryDesign}
                          >
                            Apply Design
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="item-add-form">
                        <input
                          type="text"
                          placeholder={`Add to ${selectedCategory.name}`}
                          value={newItemName}
                          onChange={(e) => setNewItemName(e.target.value)}
                          className="form-control"
                        />
                        <button 
                          className="btn-add"
                          onClick={handleAddItem}
                          disabled={!newItemName.trim()}
                        >
                          Add
                        </button>
                      </div>
                    )}
                  </div>
                  
                  {!designMode && (
                    <div className="category-items-list">
                      {selectedCategory.items.length > 0 ? (
                        <table className="category-table">
                          <thead>
                            <tr>
                              <th>Item</th>
                              <th>Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {selectedCategory.items.map((item, index) => (
                              <tr key={index}>
                                <td>
                                  {editMode && editItem.categoryId === selectedCategory.id && editItem.itemIndex === index ? (
                                    <input
                                      type="text"
                                      className="form-control edit-input"
                                      value={editItem.value}
                                      onChange={(e) => setEditItem({...editItem, value: e.target.value})}
                                      autoFocus
                                    />
                                  ) : (
                                    <div className="item-with-badge">
                                      <span className="item-name">{item}</span>
                                      <span 
                                        className="category-badge"
                                        style={{
                                          backgroundColor: selectedCategory.color || '#ccc',
                                          color: '#fff'
                                        }}
                                      >
                                        {selectedCategory.name}
                                      </span>
                                    </div>
                                  )}
                                </td>
                                <td className="actions">
                                  {editMode && editItem.categoryId === selectedCategory.id && editItem.itemIndex === index ? (
                                    <>
                                      <button 
                                        className="action-btn save-btn" 
                                        onClick={handleEditItemSave}
                                        title="Save"
                                      >
                                        ✅
                                      </button>
                                      <button 
                                        className="action-btn cancel-btn" 
                                        onClick={handleEditCancel}
                                        title="Cancel"
                                      >
                                        ❌
                                      </button>
                                    </>
                                  ) : (
                                    <>
                                      <button 
                                        className="action-btn edit-btn" 
                                        onClick={() => handleEditItemStart(selectedCategory.id, index, item)}
                                        title="Edit"
                                      >
                                        ✏️
                                      </button>
                                      <button 
                                        className="action-btn delete-btn" 
                                        onClick={() => handleDeleteItem(selectedCategory.id, index)}
                                        title="Delete"
                                      >
                                        🗑️
                                      </button>
                                    </>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      ) : (
                        <div className="no-items">No items found in this category</div>
                      )}
                    </div>
                  )}
                </>
              ) : (
                <div className="select-category-prompt">
                  <div className="empty-state">
                    <span className="icon">👈</span>
                    <h3>Select a category</h3>
                    <p>Choose a category from the list or create a new one to manage its items</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Categories; 