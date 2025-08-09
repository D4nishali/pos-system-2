import React, { useState, useEffect } from 'react';
import { inventoryAPI, productsAPI, storesAPI } from '../../services/api';
import { toast } from 'react-toastify';
import { Modal, Button } from 'react-bootstrap';

const Inventory = ({ user }) => {
    const [inventory, setInventory] = useState([]);
    const [stores, setStores] = useState([]);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedStore, setSelectedStore] = useState(user.store_id || '');
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [showUpdateModal, setShowUpdateModal] = useState(false);
    const [selectedItem, setSelectedItem] = useState(null);
    const [updateData, setUpdateData] = useState({
        quantity: 0,
        min_stock: 0,
        max_stock: 0
    });

    useEffect(() => {
        fetchInitialData();
    }, []);

    useEffect(() => {
        fetchInventory();
    }, [selectedStore]);

    const fetchInitialData = async () => {
        try {
            setLoading(true);
            const [storesResponse, productsResponse] = await Promise.all([
                storesAPI.getAll(),
                productsAPI.getAll()
            ]);
            
            setStores(storesResponse.data);
            setProducts(productsResponse.data);
            
            await fetchInventory();
        } catch (error) {
            toast.error('Failed to load data');
            console.error('Initial data error:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchInventory = async () => {
        try {
            const params = selectedStore ? { store_id: selectedStore } : {};
            const response = await inventoryAPI.getAll(params);
            setInventory(response.data);
        } catch (error) {
            toast.error('Failed to fetch inventory');
            console.error('Inventory fetch error:', error);
        }
    };

    const handleUpdateInventory = (item) => {
        setSelectedItem(item);
        setUpdateData({
            quantity: item.quantity,
            min_stock: item.min_stock,
            max_stock: item.max_stock || 0
        });
        setShowUpdateModal(true);
    };

    const submitInventoryUpdate = async () => {
        try {
            await inventoryAPI.update({
                product_id: selectedItem.product_id,
                store_id: selectedItem.store_id,
                ...updateData
            });
            
            toast.success('Inventory updated successfully');
            setShowUpdateModal(false);
            fetchInventory();
        } catch (error) {
            toast.error('Failed to update inventory');
            console.error('Inventory update error:', error);
        }
    };

    const getStatusBadge = (status) => {
        const badgeClass = {
            'In Stock': 'bg-success',
            'Low Stock': 'bg-warning',
            'Out of Stock': 'bg-danger'
        };
        
        return (
            <span className={`badge ${badgeClass[status] || 'bg-secondary'}`}>
                {status}
            </span>
        );
    };

    const filteredInventory = inventory.filter(item => {
        const matchesSearch = item.product_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            item.sku.toLowerCase().includes(searchTerm.toLowerCase());
        
        const matchesStatus = statusFilter === 'all' || 
                            (statusFilter === 'low' && item.status === 'Low Stock') ||
                            (statusFilter === 'out' && item.status === 'Out of Stock') ||
                            (statusFilter === 'in' && item.status === 'In Stock');
        
        return matchesSearch && matchesStatus;
    });

    if (loading) {
        return (
            <div className="d-flex justify-content-center p-5">
                <div className="spinner-border text-primary"></div>
            </div>
        );
    }

    return (
        <div className="inventory-page">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2>
                    <i className="fas fa-boxes me-2 text-primary"></i>
                    Inventory Management
                </h2>
                <button 
                    className="btn btn-outline-primary"
                    onClick={fetchInventory}
                >
                    <i className="fas fa-sync-alt me-2"></i>
                    Refresh
                </button>
            </div>

            {/* Filters and Controls */}
            <div className="card mb-4">
                <div className="card-body">
                    <div className="row">
                        <div className="col-md-3">
                            <label className="form-label">Store Filter</label>
                            <select 
                                className="form-select"
                                value={selectedStore}
                                onChange={(e) => setSelectedStore(e.target.value)}
                                disabled={user.role === 'cashier'}
                            >
                                <option value="">All Stores</option>
                                {stores.map(store => (
                                    <option key={store.id} value={store.id}>
                                        {store.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="col-md-3">
                            <label className="form-label">Status Filter</label>
                            <select 
                                className="form-select"
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                            >
                                <option value="all">All Status</option>
                                <option value="in">In Stock</option>
                                <option value="low">Low Stock</option>
                                <option value="out">Out of Stock</option>
                            </select>
                        </div>
                        <div className="col-md-6">
                            <label className="form-label">Search Products</label>
                            <div className="input-group">
                                <span className="input-group-text">
                                    <i className="fas fa-search"></i>
                                </span>
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Search by product name or SKU..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Inventory Table */}
            <div className="card">
                <div className="card-header">
                    <div className="d-flex justify-content-between align-items-center">
                        <h5 className="mb-0">
                            <i className="fas fa-list me-2"></i>
                            Inventory Items ({filteredInventory.length})
                        </h5>
                        <div className="text-muted small">
                            Total items: {inventory.length}
                        </div>
                    </div>
                </div>
                <div className="card-body p-0">
                    {filteredInventory.length === 0 ? (
                        <div className="text-center p-5">
                            <i className="fas fa-box-open fa-3x text-muted mb-3"></i>
                            <h5 className="text-muted">No inventory items found</h5>
                            <p className="text-muted">Try adjusting your filters or add some products to inventory</p>
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <table className="table table-hover mb-0">
                                <thead className="table-light">
                                    <tr>
                                        <th>Product</th>
                                        <th>SKU</th>
                                        <th>Category</th>
                                        <th>Store</th>
                                        <th>Current Stock</th>
                                        <th>Min Stock</th>
                                        <th>Max Stock</th>
                                        <th>Status</th>
                                        <th>Price</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredInventory.map(item => (
                                        <tr key={`${item.product_id}-${item.store_id}`}>
                                            <td>
                                                <div className="d-flex align-items-center">
                                                    <div className="me-3">
                                                        {item.image_url ? (
                                                            <img 
                                                                src={item.image_url} 
                                                                alt={item.product_name}
                                                                className="rounded"
                                                                style={{ width: '40px', height: '40px', objectFit: 'cover' }}
                                                            />
                                                        ) : (
                                                            <div className="bg-light rounded d-flex align-items-center justify-content-center" style={{ width: '40px', height: '40px' }}>
                                                                <i className="fas fa-box text-muted"></i>
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div>
                                                        <div className="fw-medium">{item.product_name}</div>
                                                        {item.category && (
                                                            <small className="text-muted">{item.category}</small>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <code className="text-primary">{item.sku}</code>
                                            </td>
                                            <td>{item.category || '-'}</td>
                                            <td>{item.store_name}</td>
                                            <td>
                                                <span className={`fw-bold ${item.quantity <= item.min_stock ? 'text-danger' : 'text-success'}`}>
                                                    {item.quantity}
                                                </span>
                                            </td>
                                            <td>
                                                <span className="text-warning">{item.min_stock}</span>
                                            </td>
                                            <td>
                                                <span className="text-info">{item.max_stock || '-'}</span>
                                            </td>
                                            <td>{getStatusBadge(item.status)}</td>
                                            <td className="text-success fw-medium">
                                                ${parseFloat(item.price).toFixed(2)}
                                            </td>
                                            <td>
                                                {(user.role === 'admin' || user.role === 'manager') && (
                                                    <button
                                                        className="btn btn-sm btn-outline-primary"
                                                        onClick={() => handleUpdateInventory(item)}
                                                        title="Update Inventory"
                                                    >
                                                        <i className="fas fa-edit"></i>
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* Update Inventory Modal */}
            <Modal show={showUpdateModal} onHide={() => setShowUpdateModal(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>
                        <i className="fas fa-edit me-2"></i>
                        Update Inventory
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {selectedItem && (
                        <div>
                            <div className="mb-3">
                                <h6>{selectedItem.product_name}</h6>
                                <small className="text-muted">SKU: {selectedItem.sku} | Store: {selectedItem.store_name}</small>
                            </div>
                            
                            <div className="mb-3">
                                <label className="form-label">Current Quantity</label>
                                <input
                                    type="number"
                                    className="form-control"
                                    value={updateData.quantity}
                                    onChange={(e) => setUpdateData({...updateData, quantity: parseInt(e.target.value) || 0})}
                                    min="0"
                                />
                            </div>
                            
                            <div className="mb-3">
                                <label className="form-label">Minimum Stock Level</label>
                                <input
                                    type="number"
                                    className="form-control"
                                    value={updateData.min_stock}
                                    onChange={(e) => setUpdateData({...updateData, min_stock: parseInt(e.target.value) || 0})}
                                    min="0"
                                />
                                <small className="text-muted">Alert will trigger when stock reaches this level</small>
                            </div>
                            
                            <div className="mb-3">
                                <label className="form-label">Maximum Stock Level (Optional)</label>
                                <input
                                    type="number"
                                    className="form-control"
                                    value={updateData.max_stock}
                                    onChange={(e) => setUpdateData({...updateData, max_stock: parseInt(e.target.value) || 0})}
                                    min="0"
                                />
                                <small className="text-muted">Maximum recommended stock for this product</small>
                            </div>
                            
                            <div className="alert alert-info">
                                <i className="fas fa-info-circle me-2"></i>
                                <strong>Stock Status Preview:</strong>
                                <div className="mt-2">
                                    {updateData.quantity === 0 && (
                                        <span className="badge bg-danger">Out of Stock</span>
                                    )}
                                    {updateData.quantity > 0 && updateData.quantity <= updateData.min_stock && (
                                        <span className="badge bg-warning">Low Stock</span>
                                    )}
                                    {updateData.quantity > updateData.min_stock && (
                                        <span className="badge bg-success">In Stock</span>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowUpdateModal(false)}>
                        Cancel
                    </Button>
                    <Button variant="primary" onClick={submitInventoryUpdate}>
                        <i className="fas fa-save me-2"></i>
                        Update Inventory
                    </Button>
                </Modal.Footer>
            </Modal>

            {/* Summary Statistics */}
            <div className="row mt-4">
                <div className="col-md-3">
                    <div className="card text-center border-success">
                        <div className="card-body">
                            <h5 className="card-title text-success">
                                {inventory.filter(item => item.status === 'In Stock').length}
                            </h5>
                            <p className="card-text small text-muted">Items In Stock</p>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card text-center border-warning">
                        <div className="card-body">
                            <h5 className="card-title text-warning">
                                {inventory.filter(item => item.status === 'Low Stock').length}
                            </h5>
                            <p className="card-text small text-muted">Low Stock Items</p>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card text-center border-danger">
                        <div className="card-body">
                            <h5 className="card-title text-danger">
                                {inventory.filter(item => item.status === 'Out of Stock').length}
                            </h5>
                            <p className="card-text small text-muted">Out of Stock</p>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card text-center border-primary">
                        <div className="card-body">
                            <h5 className="card-title text-primary">
                                {inventory.reduce((sum, item) => sum + item.quantity, 0)}
                            </h5>
                            <p className="card-text small text-muted">Total Units</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Inventory;