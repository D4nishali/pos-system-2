import React, { useState, useEffect } from 'react';
import { productsAPI } from '../../services/api';
import { toast } from 'react-toastify';
import { Modal, Button } from 'react-bootstrap';

const Products = ({ user }) => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        sku: '',
        description: '',
        category: '',
        price: '',
        cost: '',
        image_url: ''
    });

    const categories = ['Electronics', 'Furniture', 'Appliances', 'Stationery', 'Clothing', 'Food & Beverage'];

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            setLoading(true);
            const response = await productsAPI.getAll();
            setProducts(response.data);
        } catch (error) {
            toast.error('Failed to fetch products');
            console.error('Products fetch error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        try {
            if (editingProduct) {
                await productsAPI.update(editingProduct.id, formData);
                toast.success('Product updated successfully');
            } else {
                await productsAPI.create(formData);
                toast.success('Product created successfully');
            }
            
            setShowModal(false);
            resetForm();
            fetchProducts();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Operation failed');
            console.error('Product operation error:', error);
        }
    };

    const handleEdit = (product) => {
        setEditingProduct(product);
        setFormData({
            name: product.name,
            sku: product.sku,
            description: product.description || '',
            category: product.category || '',
            price: product.price.toString(),
            cost: product.cost?.toString() || '',
            image_url: product.image_url || ''
        });
        setShowModal(true);
    };

    const handleDelete = async (productId) => {
        if (window.confirm('Are you sure you want to delete this product?')) {
            try {
                await productsAPI.delete(productId);
                toast.success('Product deleted successfully');
                fetchProducts();
            } catch (error) {
                toast.error('Failed to delete product');
                console.error('Delete product error:', error);
            }
        }
    };

    const resetForm = () => {
        setFormData({
            name: '',
            sku: '',
            description: '',
            category: '',
            price: '',
            cost: '',
            image_url: ''
        });
        setEditingProduct(null);
    };

    const handleModalClose = () => {
        setShowModal(false);
        resetForm();
    };

    const filteredProducts = products.filter(product => {
        const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            product.sku.toLowerCase().includes(searchTerm.toLowerCase());
        
        const matchesCategory = categoryFilter === '' || product.category === categoryFilter;
        
        return matchesSearch && matchesCategory;
    });

    if (loading) {
        return (
            <div className="d-flex justify-content-center p-5">
                <div className="spinner-border text-primary"></div>
            </div>
        );
    }

    return (
        <div className="products-page">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2>
                    <i className="fas fa-tags me-2 text-primary"></i>
                    Products Management
                </h2>
                <button 
                    className="btn btn-primary"
                    onClick={() => setShowModal(true)}
                >
                    <i className="fas fa-plus me-2"></i>
                    Add Product
                </button>
            </div>

            {/* Filters and Search */}
            <div className="card mb-4">
                <div className="card-body">
                    <div className="row">
                        <div className="col-md-4">
                            <label className="form-label">Search Products</label>
                            <div className="input-group">
                                <span className="input-group-text">
                                    <i className="fas fa-search"></i>
                                </span>
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Search by name or SKU..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="col-md-3">
                            <label className="form-label">Category</label>
                            <select 
                                className="form-select"
                                value={categoryFilter}
                                onChange={(e) => setCategoryFilter(e.target.value)}
                            >
                                <option value="">All Categories</option>
                                {categories.map(category => (
                                    <option key={category} value={category}>
                                        {category}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="col-md-5 d-flex align-items-end">
                            <button 
                                className="btn btn-outline-secondary me-2"
                                onClick={fetchProducts}
                            >
                                <i className="fas fa-sync-alt me-2"></i>
                                Refresh
                            </button>
                            <div className="text-muted small">
                                Showing {filteredProducts.length} of {products.length} products
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Products Grid */}
            <div className="card">
                <div className="card-body p-0">
                    {filteredProducts.length === 0 ? (
                        <div className="text-center p-5">
                            <i className="fas fa-box-open fa-3x text-muted mb-3"></i>
                            <h5 className="text-muted">No products found</h5>
                            <p className="text-muted">Try adjusting your search criteria or add some products</p>
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <table className="table table-hover mb-0">
                                <thead className="table-light">
                                    <tr>
                                        <th>Product</th>
                                        <th>SKU</th>
                                        <th>Category</th>
                                        <th>Price</th>
                                        <th>Cost</th>
                                        <th>Profit Margin</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredProducts.map(product => {
                                        const profitMargin = product.cost 
                                            ? ((product.price - product.cost) / product.price * 100).toFixed(1)
                                            : 'N/A';
                                        
                                        return (
                                            <tr key={product.id}>
                                                <td>
                                                    <div className="d-flex align-items-center">
                                                        <div className="me-3">
                                                            {product.image_url ? (
                                                                <img 
                                                                    src={product.image_url} 
                                                                    alt={product.name}
                                                                    className="rounded"
                                                                    style={{ width: '50px', height: '50px', objectFit: 'cover' }}
                                                                />
                                                            ) : (
                                                                <div className="bg-light rounded d-flex align-items-center justify-content-center" style={{ width: '50px', height: '50px' }}>
                                                                    <i className="fas fa-box text-muted"></i>
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div>
                                                            <div className="fw-medium">{product.name}</div>
                                                            {product.description && (
                                                                <small className="text-muted d-block" style={{ maxWidth: '200px' }}>
                                                                    {product.description.length > 50 
                                                                        ? product.description.substring(0, 50) + '...'
                                                                        : product.description
                                                                    }
                                                                </small>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td>
                                                    <code className="text-primary">{product.sku}</code>
                                                </td>
                                                <td>
                                                    {product.category ? (
                                                        <span className="badge bg-secondary">{product.category}</span>
                                                    ) : (
                                                        <span className="text-muted">-</span>
                                                    )}
                                                </td>
                                                <td className="text-success fw-medium">
                                                    ${parseFloat(product.price).toFixed(2)}
                                                </td>
                                                <td className="text-muted">
                                                    {product.cost ? `${parseFloat(product.cost).toFixed(2)}` : '-'}
                                                </td>
                                                <td>
                                                    {profitMargin !== 'N/A' ? (
                                                        <span className={`fw-medium ${parseFloat(profitMargin) > 30 ? 'text-success' : parseFloat(profitMargin) > 15 ? 'text-warning' : 'text-danger'}`}>
                                                            {profitMargin}%
                                                        </span>
                                                    ) : (
                                                        <span className="text-muted">N/A</span>
                                                    )}
                                                </td>
                                                <td>
                                                    <span className={`badge ${product.is_active ? 'bg-success' : 'bg-danger'}`}>
                                                        {product.is_active ? 'Active' : 'Inactive'}
                                                    </span>
                                                </td>
                                                <td>
                                                    <div className="btn-group btn-group-sm">
                                                        <button
                                                            className="btn btn-outline-primary"
                                                            onClick={() => handleEdit(product)}
                                                            title="Edit Product"
                                                        >
                                                            <i className="fas fa-edit"></i>
                                                        </button>
                                                        {user.role === 'admin' && (
                                                            <button
                                                                className="btn btn-outline-danger"
                                                                onClick={() => handleDelete(product.id)}
                                                                title="Delete Product"
                                                            >
                                                                <i className="fas fa-trash"></i>
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* Product Form Modal */}
            <Modal show={showModal} onHide={handleModalClose} size="lg">
                <Modal.Header closeButton>
                    <Modal.Title>
                        <i className={`fas ${editingProduct ? 'fa-edit' : 'fa-plus'} me-2`}></i>
                        {editingProduct ? 'Edit Product' : 'Add New Product'}
                    </Modal.Title>
                </Modal.Header>
                <form onSubmit={handleSubmit}>
                    <Modal.Body>
                        <div className="row">
                            <div className="col-md-6">
                                <div className="mb-3">
                                    <label className="form-label">Product Name *</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        value={formData.name}
                                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                                        required
                                    />
                                </div>
                                
                                <div className="mb-3">
                                    <label className="form-label">SKU *</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        value={formData.sku}
                                        onChange={(e) => setFormData({...formData, sku: e.target.value.toUpperCase()})}
                                        placeholder="e.g., TECH001"
                                        required
                                    />
                                    <small className="text-muted">Stock Keeping Unit - must be unique</small>
                                </div>
                                
                                <div className="mb-3">
                                    <label className="form-label">Category</label>
                                    <select
                                        className="form-select"
                                        value={formData.category}
                                        onChange={(e) => setFormData({...formData, category: e.target.value})}
                                    >
                                        <option value="">Select Category</option>
                                        {categories.map(category => (
                                            <option key={category} value={category}>
                                                {category}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                
                                <div className="mb-3">
                                    <label className="form-label">Description</label>
                                    <textarea
                                        className="form-control"
                                        rows="3"
                                        value={formData.description}
                                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                                        placeholder="Product description..."
                                    />
                                </div>
                            </div>
                            
                            <div className="col-md-6">
                                <div className="mb-3">
                                    <label className="form-label">Selling Price * ($)</label>
                                    <input
                                        type="number"
                                        className="form-control"
                                        value={formData.price}
                                        onChange={(e) => setFormData({...formData, price: e.target.value})}
                                        step="0.01"
                                        min="0"
                                        required
                                    />
                                </div>
                                
                                <div className="mb-3">
                                    <label className="form-label">Cost Price ($)</label>
                                    <input
                                        type="number"
                                        className="form-control"
                                        value={formData.cost}
                                        onChange={(e) => setFormData({...formData, cost: e.target.value})}
                                        step="0.01"
                                        min="0"
                                        placeholder="Optional"
                                    />
                                    <small className="text-muted">Used for profit calculations</small>
                                </div>
                                
                                <div className="mb-3">
                                    <label className="form-label">Image URL</label>
                                    <input
                                        type="url"
                                        className="form-control"
                                        value={formData.image_url}
                                        onChange={(e) => setFormData({...formData, image_url: e.target.value})}
                                        placeholder="https://example.com/image.jpg"
                                    />
                                </div>
                                
                                {/* Profit Margin Preview */}
                                {formData.price && formData.cost && (
                                    <div className="alert alert-info">
                                        <h6>Profit Analysis</h6>
                                        <div className="row text-center">
                                            <div className="col-4">
                                                <small className="text-muted">Cost</small>
                                                <div className="fw-bold">${parseFloat(formData.cost || 0).toFixed(2)}</div>
                                            </div>
                                            <div className="col-4">
                                                <small className="text-muted">Price</small>
                                                <div className="fw-bold text-success">${parseFloat(formData.price || 0).toFixed(2)}</div>
                                            </div>
                                            <div className="col-4">
                                                <small className="text-muted">Margin</small>
                                                <div className="fw-bold text-primary">
                                                    {(((parseFloat(formData.price) - parseFloat(formData.cost)) / parseFloat(formData.price)) * 100).toFixed(1)}%
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                                
                                {/* Image Preview */}
                                {formData.image_url && (
                                    <div className="text-center">
                                        <label className="form-label">Image Preview</label>
                                        <div>
                                            <img 
                                                src={formData.image_url} 
                                                alt="Preview"
                                                className="img-thumbnail"
                                                style={{ maxWidth: '100px', maxHeight: '100px' }}
                                                onError={(e) => {
                                                    e.target.style.display = 'none';
                                                }}
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" onClick={handleModalClose}>
                            Cancel
                        </Button>
                        <Button variant="primary" type="submit">
                            <i className={`fas ${editingProduct ? 'fa-save' : 'fa-plus'} me-2`}></i>
                            {editingProduct ? 'Update Product' : 'Create Product'}
                        </Button>
                    </Modal.Footer>
                </form>
            </Modal>

            {/* Product Statistics */}
            <div className="row mb-4">
                <div className="col-md-3">
                    <div className="card text-center border-primary">
                        <div className="card-body">
                            <h4 className="text-primary">{products.length}</h4>
                            <small className="text-muted">Total Products</small>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card text-center border-success">
                        <div className="card-body">
                            <h4 className="text-success">{products.filter(p => p.is_active).length}</h4>
                            <small className="text-muted">Active Products</small>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card text-center border-info">
                        <div className="card-body">
                            <h4 className="text-info">{new Set(products.map(p => p.category)).size}</h4>
                            <small className="text-muted">Categories</small>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card text-center border-warning">
                        <div className="card-body">
                            <h4 className="text-warning">
                                ${products.reduce((avg, p) => avg + parseFloat(p.price), 0) / products.length || 0}
                            </h4>
                            <small className="text-muted">Avg. Price</small>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}