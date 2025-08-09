import React, { useState, useEffect } from 'react';
import { usersAPI, storesAPI } from '../../services/api';
import { toast } from 'react-toastify';
import { Modal, Button } from 'react-bootstrap';

const Users = ({ user }) => {
    const [users, setUsers] = useState([]);
    const [stores, setStores] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [roleFilter, setRoleFilter] = useState('');
    const [storeFilter, setStoreFilter] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'cashier',
        store_id: '',
        is_active: true
    });

    const roles = [
        { value: 'admin', label: 'Administrator', description: 'Full system access' },
        { value: 'manager', label: 'Manager', description: 'Store management access' },
        { value: 'cashier', label: 'Cashier', description: 'Sales and basic inventory access' }
    ];

    useEffect(() => {
        fetchInitialData();
    }, []);

    const fetchInitialData = async () => {
        try {
            setLoading(true);
            const [usersResponse, storesResponse] = await Promise.all([
                usersAPI.getAll(),
                storesAPI.getAll()
            ]);
            
            setUsers(usersResponse.data);
            setStores(storesResponse.data);
        } catch (error) {
            toast.error('Failed to load data');
            console.error('Initial data error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        try {
            if (editingUser) {
                const updateData = { ...formData };
                delete updateData.password; // Don't update password in edit mode
                await usersAPI.update(editingUser.id, updateData);
                toast.success('User updated successfully');
            } else {
                await usersAPI.create(formData);
                toast.success('User created successfully');
            }
            
            setShowModal(false);
            resetForm();
            fetchInitialData();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Operation failed');
            console.error('User operation error:', error);
        }
    };

    const handleEdit = (userToEdit) => {
        setEditingUser(userToEdit);
        setFormData({
            name: userToEdit.name,
            email: userToEdit.email,
            password: '', // Don't populate password for security
            role: userToEdit.role,
            store_id: userToEdit.store_id || '',
            is_active: userToEdit.is_active
        });
        setShowModal(true);
    };

    const handleDelete = async (userId) => {
        if (window.confirm('Are you sure you want to deactivate this user?')) {
            try {
                await usersAPI.delete(userId);
                toast.success('User deactivated successfully');
                fetchInitialData();
            } catch (error) {
                toast.error('Failed to deactivate user');
                console.error('Delete user error:', error);
            }
        }
    };

    const resetForm = () => {
        setFormData({
            name: '',
            email: '',
            password: '',
            role: 'cashier',
            store_id: '',
            is_active: true
        });
        setEditingUser(null);
    };

    const handleModalClose = () => {
        setShowModal(false);
        resetForm();
    };

    const getRoleBadge = (role) => {
        const badgeClass = {
            'admin': 'bg-danger',
            'manager': 'bg-warning',
            'cashier': 'bg-info'
        };
        
        return (
            <span className={`badge ${badgeClass[role] || 'bg-secondary'}`}>
                {role}
            </span>
        );
    };

    const filteredUsers = users.filter(u => {
        const matchesSearch = u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            u.email.toLowerCase().includes(searchTerm.toLowerCase());
        
        const matchesRole = roleFilter === '' || u.role === roleFilter;
        const matchesStore = storeFilter === '' || u.store_id === storeFilter;
        
        return matchesSearch && matchesRole && matchesStore;
    });

    return (
        <div className="users-page">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2>
                    <i className="fas fa-users me-2 text-primary"></i>
                    Users Management
                </h2>
                <button 
                    className="btn btn-primary"
                    onClick={() => setShowModal(true)}
                >
                    <i className="fas fa-user-plus me-2"></i>
                    Add User
                </button>
            </div>

            {/* Filters */}
            <div className="card mb-4">
                <div className="card-body">
                    <div className="row">
                        <div className="col-md-4">
                            <label className="form-label">Search Users</label>
                            <div className="input-group">
                                <span className="input-group-text">
                                    <i className="fas fa-search"></i>
                                </span>
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Search by name or email..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="col-md-3">
                            <label className="form-label">Role</label>
                            <select 
                                className="form-select"
                                value={roleFilter}
                                onChange={(e) => setRoleFilter(e.target.value)}
                            >
                                <option value="">All Roles</option>
                                {roles.map(role => (
                                    <option key={role.value} value={role.value}>
                                        {role.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="col-md-3">
                            <label className="form-label">Store</label>
                            <select 
                                className="form-select"
                                value={storeFilter}
                                onChange={(e) => setStoreFilter(e.target.value)}
                            >
                                <option value="">All Stores</option>
                                {stores.map(store => (
                                    <option key={store.id} value={store.id}>
                                        {store.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="col-md-2 d-flex align-items-end">
                            <button 
                                className="btn btn-outline-secondary w-100"
                                onClick={fetchInitialData}
                            >
                                <i className="fas fa-sync-alt"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Users Table */}
            <div className="card">
                <div className="card-header">
                    <h5 className="mb-0">
                        <i className="fas fa-list me-2"></i>
                        Users ({filteredUsers.length})
                    </h5>
                </div>
                <div className="card-body p-0">
                    {filteredUsers.length === 0 ? (
                        <div className="text-center p-5">
                            <i className="fas fa-users fa-3x text-muted mb-3"></i>
                            <h5 className="text-muted">No users found</h5>
                            <p className="text-muted">Try adjusting your filters or add some users</p>
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <table className="table table-hover mb-0">
                                <thead className="table-light">
                                    <tr>
                                        <th>User</th>
                                        <th>Role</th>
                                        <th>Store</th>
                                        <th>Status</th>
                                        <th>Created</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredUsers.map(u => (
                                        <tr key={u.id}>
                                            <td>
                                                <div className="d-flex align-items-center">
                                                    <div className="avatar bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-3" style={{ width: '40px', height: '40px' }}>
                                                        {u.name.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <div className="fw-medium">{u.name}</div>
                                                        <small className="text-muted">{u.email}</small>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>{getRoleBadge(u.role)}</td>
                                            <td>
                                                {u.store_name ? (
                                                    <span className="badge bg-light text-dark">
                                                        {u.store_name}
                                                    </span>
                                                ) : (
                                                    <span className="text-muted">No store assigned</span>
                                                )}
                                            </td>
                                            <td>
                                                <span className={`badge ${u.is_active ? 'bg-success' : 'bg-danger'}`}>
                                                    {u.is_active ? 'Active' : 'Inactive'}
                                                </span>
                                            </td>
                                            <td>
                                                <small className="text-muted">
                                                    {new Date(u.created_at).toLocaleDateString()}
                                                </small>
                                            </td>
                                            <td>
                                                <div className="btn-group btn-group-sm">
                                                    <button
                                                        className="btn btn-outline-primary"
                                                        onClick={() => handleEdit(u)}
                                                        title="Edit User"
                                                    >
                                                        <i className="fas fa-edit"></i>
                                                    </button>
                                                    {u.id !== user.id && (
                                                        <button
                                                            className="btn btn-outline-danger"
                                                            onClick={() => handleDelete(u.id)}
                                                            title="Deactivate User"
                                                        >
                                                            <i className="fas fa-user-slash"></i>
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* User Form Modal */}
            <Modal show={showModal} onHide={handleModalClose} size="lg">
                <Modal.Header closeButton>
                    <Modal.Title>
                        <i className={`fas ${editingUser ? 'fa-edit' : 'fa-user-plus'} me-2`}></i>
                        {editingUser ? 'Edit User' : 'Add New User'}
                    </Modal.Title>
                </Modal.Header>
                <form onSubmit={handleSubmit}>
                    <Modal.Body>
                        <div className="row">
                            <div className="col-md-6">
                                <div className="mb-3">
                                    <label className="form-label">Full Name *</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        value={formData.name}
                                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                                        required
                                    />
                                </div>
                                
                                <div className="mb-3">
                                    <label className="form-label">Email *</label>
                                    <input
                                        type="email"
                                        className="form-control"
                                        value={formData.email}
                                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                                        required
                                    />
                                </div>
                                
                                {!editingUser && (
                                    <div className="mb-3">
                                        <label className="form-label">Password *</label>
                                        <input
                                            type="password"
                                            className="form-control"
                                            value={formData.password}
                                            onChange={(e) => setFormData({...formData, password: e.target.value})}
                                            required={!editingUser}
                                            minLength="6"
                                        />
                                        <small className="text-muted">Minimum 6 characters</small>
                                    </div>
                                )}
                            </div>
                            
                            <div className="col-md-6">
                                <div className="mb-3">
                                    <label className="form-label">Role *</label>
                                    <select
                                        className="form-select"
                                        value={formData.role}
                                        onChange={(e) => setFormData({...formData, role: e.target.value})}
                                        required
                                    >
                                        {roles.map(role => (
                                            <option key={role.value} value={role.value}>
                                                {role.label}
                                            </option>
                                        ))}
                                    </select>
                                    <small className="text-muted">
                                        {roles.find(r => r.value === formData.role)?.description}
                                    </small>
                                </div>
                                
                                <div className="mb-3">
                                    <label className="form-label">Assigned Store</label>
                                    <select
                                        className="form-select"
                                        value={formData.store_id}
                                        onChange={(e) => setFormData({...formData, store_id: e.target.value})}
                                    >
                                        <option value="">No store assigned</option>
                                        {stores.map(store => (
                                            <option key={store.id} value={store.id}>
                                                {store.name}
                                            </option>
                                        ))}
                                    </select>
                                    <small className="text-muted">
                                        {formData.role === 'admin' ? 'Admins can access all stores' : 'Required for managers and cashiers'}
                                    </small>
                                </div>
                                
                                {editingUser && (
                                    <div className="mb-3">
                                        <div className="form-check">
                                            <input
                                                className="form-check-input"
                                                type="checkbox"
                                                checked={formData.is_active}
                                                onChange={(e) => setFormData({...formData, is_active: e.target.checked})}
                                            />
                                            <label className="form-check-label">
                                                Active User
                                            </label>
                                        </div>
                                        <small className="text-muted">Inactive users cannot log in</small>
                                    </div>
                                )}
                            </div>
                        </div>
                        
                        {editingUser && (
                            <div className="alert alert-warning">
                                <i className="fas fa-info-circle me-2"></i>
                                <strong>Note:</strong> To change the password, the user should use the "Change Password" option after logging in.
                            </div>
                        )}
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" onClick={handleModalClose}>
                            Cancel
                        </Button>
                        <Button variant="primary" type="submit">
                            <i className={`fas ${editingUser ? 'fa-save' : 'fa-user-plus'} me-2`}></i>
                            {editingUser ? 'Update User' : 'Create User'}
                        </Button>
                    </Modal.Footer>
                </form>
            </Modal>

            {/* User Statistics */}
            <div className="row mb-4">
                <div className="col-md-3">
                    <div className="card text-center border-danger">
                        <div className="card-body">
                            <h4 className="text-danger">{users.filter(u => u.role === 'admin').length}</h4>
                            <small className="text-muted">Administrators</small>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card text-center border-warning">
                        <div className="card-body">
                            <h4 className="text-warning">{users.filter(u => u.role === 'manager').length}</h4>
                            <small className="text-muted">Managers</small>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card text-center border-info">
                        <div className="card-body">
                            <h4 className="text-info">{users.filter(u => u.role === 'cashier').length}</h4>
                            <small className="text-muted">Cashiers</small>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card text-center border-success">
                        <div className="card-body">
                            <h4 className="text-success">{users.filter(u => u.is_active).length}</h4>
                            <small className="text-muted">Active Users</small>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Users;