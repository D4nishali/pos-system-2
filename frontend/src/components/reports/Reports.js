import React, { useState, useEffect } from 'react';
import { salesAPI, storesAPI } from '../../services/api';
import { toast } from 'react-toastify';

const Reports = ({ user }) => {
    const [reportData, setReportData] = useState({
        sales: [],
        summary: {
            totalSales: 0,
            totalTransactions: 0,
            averageTransaction: 0,
            topPaymentMethod: ''
        }
    });
    const [stores, setStores] = useState([]);
    const [loading, setLoading] = useState(false);
    const [filters, setFilters] = useState({
        start_date: new Date().toISOString().split('T')[0],
        end_date: new Date().toISOString().split('T')[0],
        store_id: user.store_id || '',
        payment_method: ''
    });

    useEffect(() => {
        fetchStores();
        generateReport();
    }, []);

    const fetchStores = async () => {
        try {
            const response = await storesAPI.getAll();
            setStores(response.data);
        } catch (error) {
            toast.error('Failed to fetch stores');
        }
    };

    const generateReport = async () => {
        try {
            setLoading(true);
            const response = await salesAPI.getAll(filters);
            const sales = response.data;

            // Calculate summary statistics
            const totalSales = sales.reduce((sum, sale) => sum + parseFloat(sale.total_amount), 0);
            const totalTransactions = sales.length;
            const averageTransaction = totalTransactions > 0 ? totalSales / totalTransactions : 0;
            
            // Find most popular payment method
            const paymentMethods = {};
            sales.forEach(sale => {
                paymentMethods[sale.payment_method] = (paymentMethods[sale.payment_method] || 0) + 1;
            });
            const topPaymentMethod = Object.keys(paymentMethods).reduce((a, b) => 
                paymentMethods[a] > paymentMethods[b] ? a : b, ''
            );

            setReportData({
                sales,
                summary: {
                    totalSales,
                    totalTransactions,
                    averageTransaction,
                    topPaymentMethod
                }
            });
        } catch (error) {
            toast.error('Failed to generate report');
            console.error('Report generation error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (field, value) => {
        setFilters(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const exportReport = () => {
        const csvContent = [
            ['Date', 'Time', 'Store', 'Customer', 'Payment Method', 'Subtotal', 'Tax', 'Total', 'Cashier'],
            ...reportData.sales.map(sale => [
                new Date(sale.created_at).toLocaleDateString(),
                new Date(sale.created_at).toLocaleTimeString(),
                sale.store_name,
                sale.customer_name || 'Walk-in',
                sale.payment_method,
                sale.subtotal,
                sale.tax_amount,
                sale.total_amount,
                sale.cashier_name
            ])
        ].map(row => row.join(',')).join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `sales_report_${filters.start_date}_to_${filters.end_date}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
    };

    return (
        <div className="reports-page">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2>
                    <i className="fas fa-chart-bar me-2 text-primary"></i>
                    Sales Reports
                </h2>
                <div>
                    <button 
                        className="btn btn-outline-success me-2"
                        onClick={exportReport}
                        disabled={reportData.sales.length === 0}
                    >
                        <i className="fas fa-download me-2"></i>
                        Export CSV
                    </button>
                    <button 
                        className="btn btn-primary"
                        onClick={generateReport}
                        disabled={loading}
                    >
                        <i className="fas fa-sync-alt me-2"></i>
                        {loading ? 'Generating...' : 'Generate Report'}
                    </button>
                </div>
            </div>

            {/* Report Filters */}
            <div className="card mb-4">
                <div className="card-header">
                    <h5 className="mb-0">
                        <i className="fas fa-filter me-2"></i>
                        Report Filters
                    </h5>
                </div>
                <div className="card-body">
                    <div className="row">
                        <div className="col-md-3">
                            <label className="form-label">Start Date</label>
                            <input
                                type="date"
                                className="form-control"
                                value={filters.start_date}
                                onChange={(e) => handleFilterChange('start_date', e.target.value)}
                            />
                        </div>
                        <div className="col-md-3">
                            <label className="form-label">End Date</label>
                            <input
                                type="date"
                                className="form-control"
                                value={filters.end_date}
                                onChange={(e) => handleFilterChange('end_date', e.target.value)}
                            />
                        </div>
                        <div className="col-md-3">
                            <label className="form-label">Store</label>
                            <select
                                className="form-select"
                                value={filters.store_id}
                                onChange={(e) => handleFilterChange('store_id', e.target.value)}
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
                            <label className="form-label">Payment Method</label>
                            <select
                                className="form-select"
                                value={filters.payment_method}
                                onChange={(e) => handleFilterChange('payment_method', e.target.value)}
                            >
                                <option value="">All Methods</option>
                                <option value="cash">Cash</option>
                                <option value="card">Card</option>
                                <option value="digital">Digital</option>
                            </select>
                        </div>
                    </div>
                </div>
            </div>

            {/* Summary Statistics */}
            <div className="row mb-4">
                <div className="col-md-3">
                    <div className="card bg-primary text-white">
                        <div className="card-body text-center">
                            <h4>${reportData.summary.totalSales.toFixed(2)}</h4>
                            <p className="mb-0">Total Sales</p>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card bg-success text-white">
                        <div className="card-body text-center">
                            <h4>{reportData.summary.totalTransactions}</h4>
                            <p className="mb-0">Transactions</p>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card bg-info text-white">
                        <div className="card-body text-center">
                            <h4>${reportData.summary.averageTransaction.toFixed(2)}</h4>
                            <p className="mb-0">Avg Transaction</p>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card bg-warning text-white">
                        <div className="card-body text-center">
                            <h4>{reportData.summary.topPaymentMethod || 'N/A'}</h4>
                            <p className="mb-0">Top Payment Method</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Sales Details Table */}
            <div className="card">
                <div className="card-header">
                    <h5 className="mb-0">
                        <i className="fas fa-table me-2"></i>
                        Sales Details
                    </h5>
                </div>
                <div className="card-body p-0">
                    {loading ? (
                        <div className="text-center p-5">
                            <div className="spinner-border text-primary"></div>
                            <p className="mt-2 text-muted">Generating report...</p>
                        </div>
                    ) : reportData.sales.length === 0 ? (
                        <div className="text-center p-5">
                            <i className="fas fa-chart-line fa-3x text-muted mb-3"></i>
                            <h5 className="text-muted">No sales data found</h5>
                            <p className="text-muted">Try adjusting your date range or filters</p>
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <table className="table table-hover mb-0">
                                <thead className="table-light">
                                    <tr>
                                        <th>Date & Time</th>
                                        <th>Store</th>
                                        <th>Customer</th>
                                        <th>Payment Method</th>
                                        <th>Subtotal</th>
                                        <th>Tax</th>
                                        <th>Total</th>
                                        <th>Cashier</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {reportData.sales.map(sale => (
                                        <tr key={sale.id}>
                                            <td>
                                                <div>
                                                    <div className="fw-medium">
                                                        {new Date(sale.created_at).toLocaleDateString()}
                                                    </div>
                                                    <small className="text-muted">
                                                        {new Date(sale.created_at).toLocaleTimeString()}
                                                    </small>
                                                </div>
                                            </td>
                                            <td>{sale.store_name}</td>
                                            <td>{sale.customer_name || 'Walk-in Customer'}</td>
                                            <td>
                                                <span className={`badge ${
                                                    sale.payment_method === 'cash' ? 'bg-success' : 
                                                    sale.payment_method === 'card' ? 'bg-primary' : 'bg-info'
                                                }`}>
                                                    {sale.payment_method}
                                                </span>
                                            </td>
                                            <td>${parseFloat(sale.subtotal).toFixed(2)}</td>
                                            <td>${parseFloat(sale.tax_amount).toFixed(2)}</td>
                                            <td className="fw-bold text-success">
                                                ${parseFloat(sale.total_amount).toFixed(2)}
                                            </td>
                                            <td>{sale.cashier_name}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* Quick Reports */}
            <div className="row mt-4">
                <div className="col-md-6">
                    <div className="card">
                        <div className="card-header">
                            <h6 className="mb-0">
                                <i className="fas fa-clock me-2"></i>
                                Quick Reports
                            </h6>
                        </div>
                        <div className="card-body">
                            <div className="d-grid gap-2">
                                <button 
                                    className="btn btn-outline-primary btn-sm"
                                    onClick={() => {
                                        const today = new Date().toISOString().split('T')[0];
                                        setFilters(prev => ({ ...prev, start_date: today, end_date: today }));
                                        setTimeout(generateReport, 100);
                                    }}
                                >
                                    Today's Sales
                                </button>
                                <button 
                                    className="btn btn-outline-secondary btn-sm"
                                    onClick={() => {
                                        const weekAgo = new Date();
                                        weekAgo.setDate(weekAgo.getDate() - 7);
                                        const today = new Date().toISOString().split('T')[0];
                                        setFilters(prev => ({ 
                                            ...prev, 
                                            start_date: monthAgo.toISOString().split('T')[0], 
                                            end_date: today 
                                        }));
                                        setTimeout(generateReport, 100);
                                    }}
                                >
                                    Last 30 Days
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div className="col-md-6">
                    <div className="card">
                        <div className="card-header">
                            <h6 className="mb-0">
                                <i className="fas fa-chart-pie me-2"></i>
                                Payment Methods Breakdown
                            </h6>
                        </div>
                        <div className="card-body">
                            {reportData.sales.length > 0 ? (
                                <div>
                                    {Object.entries(
                                        reportData.sales.reduce((acc, sale) => {
                                            acc[sale.payment_method] = (acc[sale.payment_method] || 0) + parseFloat(sale.total_amount);
                                            return acc;
                                        }, {})
                                    ).map(([method, amount]) => (
                                        <div key={method} className="d-flex justify-content-between align-items-center mb-2">
                                            <span className="text-capitalize">{method}</span>
                                            <div>
                                                <span className="fw-bold text-success">${amount.toFixed(2)}</span>
                                                <small className="text-muted ms-2">
                                                    ({((amount / reportData.summary.totalSales) * 100).toFixed(1)}%)
                                                </small>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-muted text-center">No data available</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
export default Reports;