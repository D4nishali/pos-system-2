import React, { useState, useEffect } from 'react';
import { storesAPI, usersAPI } from '../../services/api';
import { toast } from 'react-toastify';
import { Modal, Button } from 'react-bootstrap';

const Stores = ({ user }) => {
    const [stores, setStores] = useState([]);
    const [managers, setManagers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        address: '',
        phone: '',
        email: '',
        manager_id: ''
    });

    useEffect(() => {
        fetchInitialData();
    }, []);

    const fetchInitialData = async () => {
        try {
            setLoading(true);
            const [storesResponse, usersResponse] = await Promise.all([
                storesAPI.getAll(),
                usersAPI.getAll({ role: 'manager' })
            ]);
            
            setStores(storesResponse.data);
            setManagers(usersResponse.data);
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
            await storesAPI.create(formData);
            toast.success('Store created successfully');
            setShowModal(false);
            resetForm();
            fetchInitialData();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to create store');
            console.error('Store creation error:', error);
        }
    };

    const resetForm = () => {
        setFormData({
            name: '',
            address: '',
            phone: '',
            email: '',
            manager_id: ''
        });
    };

    const handleModalClose = () => {
        setShowModal(false);
        resetForm();
    };

    if (loading) {
        return (
            <div className="d-flex justify-content-center p-5">
                <div className="spinner-border text-primary"></div>
            </div>
        );
    }

    return (
        <div className="stores-page">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2>
                    <i className="fas fa-store me-2 text-primary"></i>
                    Stores Management
                </h2>
                {user.role === 'admin' && (
                    <button 
                        className="btn btn-primary"
                        onClick={() => setShowModal(true)}
                    >
                        <i className="fas fa-plus me-2"></i>
                        Add Store
                    </button>
                )}
            </div>

            {/* Stores Grid */}
            <div className="row">
                {stores.map(store => (
                    <div key={store.id} className="col-lg-4 col-md-6 mb-4">
                        <div className="card h-100">
                            <div className="card-header bg-primary text-white">
                                <div className="d-flex justify-content-between align-items-center">
                                    <h5 className="mb-0">
                                        <i className="fas fa-store me-2"></i>
                                        {store.name}
                                    </h5>
                                    <span className={`badge ${store.is_active ? 'bg-success' : 'bg-danger'}`}>
                                        {store.is_active ? 'Active' : 'Inactive'}
                                    </span>
                                </div>
                            </div>
                            <div className="card-body">
                                <div className="mb-3">
                                    <h6>
                                        <i className="fas fa-map-marker-alt me-2 text-muted"></i>
                                        Address
                                    </h6>
                                    <p className="text-muted small">
                                        {store.address || 'No address provided'}
                                    </p>
                                </div>

                                <div className="mb-3">
                                    <h6>
                                        <i className="fas fa-user-tie me-2 text-muted"></i>
                                        Manager
                                    </h6>
                                    <p className="mb-0">
                                        {store.manager_name || (
                                            <span className="text-warning">
                                                <i className="fas fa-exclamation-triangle me-1"></i>
                                                No manager assigned
                                            </span>
                                        )}
                                    </p>
                                </div>

                                <div className="row text-center">
                                    <div className="col-6">
                                        <div className="border-end">
                                            <h5 className="text-success mb-0">{store.staff_count || 0}</h5>
                                            <small className="text-muted">Staff Members</small>
                                        </div>
                                    </div>
                                    <div className="col-6">
                                        <h5 className="text-primary mb-0">
                                            ${parseFloat(store.total_sales || 0).toFixed(2)}
                                        </h5>
                                        <small className="text-muted">Today's Sales</small>
                                    </div>
                                </div>
                            </div>
                            <div className="card-footer">
                                <div className="row text-center small text-muted">
                                    {store.phone && (
                                        <div className="col-6">
                                            <i className="fas fa-phone me-1"></i>
                                            {store.phone}
                                        </div>
                                    )}
                                    {store.email && (
                                        <div className="col-6">
                                            <i className="fas fa-envelope me-1"></i>
                                            {store.email}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {stores.length === 0 && (
                <div className="text-center p-5">
                    <i className="fas fa-store fa-3x text-muted mb-3"></i>
                    <h5 className="text-muted">No stores found</h5>
                    <p className="text-muted">Add your first store to get started</p>
                </div>
            )}

            {/* Add Store Modal */}
            <Modal show={showModal} onHide={handleModalClose} size="lg">
                <Modal.Header closeButton>
                    <Modal.Title>
                        <i className="fas fa-plus me-2"></i>
                        Add New Store
                    </Modal.Title>
                </Modal.Header>
                <form onSubmit={handleSubmit}>
                    <Modal.Body>
                        <div className="row">
                            <div className="col-md-6">
                                <div className="mb-3">
                                    <label className="form-label">Store Name *</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        value={formData.name}
                                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                                        required
                                        placeholder="e.g., Main Store"
                                    />
                                </div>
                                
                                <div className="mb-3">
                                    <label className="form-label">Phone</label>
                                    <input
                                        type="tel"
                                        className="form-control"
                                        value={formData.phone}
                                        onChange={(e) => setFormData({...formData, phone: e.target.value})}
                                        placeholder="+1-555-0100"
                                    />
                                </div>
                                
                                <div className="mb-3">
                                    <label className="form-label">Email</label>
                                    <input
                                        type="email"
                                        className="form-control"
                                        value={formData.email}
                                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                                        placeholder="store@company.com"
                                    />
                                </div>
                            </div>
                            
                            <div className="col-md-6">
                                <div className="mb-3">
                                    <label className="form-label">Address</label>
                                    <textarea
                                        className="form-control"
                                        rows="3"
                                        value={formData.address}
                                        onChange={(e) => setFormData({...formData, address: e.target.value})}
                                        placeholder="Store address..."
                                    />
                                </div>
                                
                                <div className="mb-3">
                                    <label className="form-label">Manager</label>
                                    <select
                                        className="form-select"
                                        value={formData.manager_id}
                                        onChange={(e) => setFormData({...formData, manager_id: e.target.value})}
                                    >
                                        <option value="">Select Manager (Optional)</option>
                                        {managers.map(manager => (
                                            <option key={manager.id} value={manager.id}>
                                                {manager.name} ({manager.email})
                                            </option>
                                        ))}
                                    </select>
                                    <small className="text-muted">
                                        Manager can be assigned later if none available
                                    </small>
                                </div>
                            </div>
                        </div>
                        
                        <div className="alert alert-info">
                            <i className="fas fa-info-circle me-2"></i>
                            <strong>Note:</strong> After creating a store, you can assign staff members and set up inventory for this location.
                        </div>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" onClick={handleModalClose}>
                            Cancel
                        </Button>
                        <Button variant="primary" type="submit">
                            <i className="fas fa-plus me-2"></i>
                            Create Store
                        </Button>
                    </Modal.Footer>
                </form>
            </Modal>
        </div>
    );
};

export default Stores;