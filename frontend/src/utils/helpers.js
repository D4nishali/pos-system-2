// Helper utility functions

export const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
};

export const formatDate = (date) => {
    return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    }).format(new Date(date));
};

export const formatDateTime = (date) => {
    return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    }).format(new Date(date));
};

export const generateSKU = (category, name) => {
    const categoryCode = category ? category.substring(0, 4).toUpperCase() : 'PROD';
    const nameCode = name ? name.substring(0, 3).toUpperCase() : 'XXX';
    const randomNum = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `${categoryCode}${nameCode}${randomNum}`;
};

export const calculateTax = (amount, taxRate = 0.1) => {
    return amount * taxRate;
};

export const calculateDiscount = (amount, discountPercent) => {
    return amount * (discountPercent / 100);
};

export const getStockStatus = (currentStock, minStock) => {
    if (currentStock === 0) return 'out';
    if (currentStock <= minStock) return 'low';
    return 'good';
};

export const getStockStatusColor = (status) => {
    switch (status) {
        case 'out': return 'danger';
        case 'low': return 'warning';
        case 'good': return 'success';
        default: return 'secondary';
    }
};

export const debounce = (func, wait) => {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
};

export const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
};

export const validatePhone = (phone) => {
    const re = /^[\+]?[1-9][\d]{0,15}$/;
    return re.test(phone.replace(/\s/g, ''));
};

export const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const downloadCSV = (data, filename) => {
    const csvContent = data.map(row => 
        row.map(cell => `"${cell}"`).join(',')
    ).join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
};

export const capitalizeFirst = (str) => {
    return str.charAt(0).toUpperCase() + str.slice(1);
};

export const truncateText = (text, maxLength) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
};

export const generateReceiptNumber = () => {
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `RCP${timestamp}${random}`;
};

export const printReceipt = (saleData) => {
    const receiptWindow = window.open('', '_blank');
    receiptWindow.document.write(`
        <html>
            <head>
                <title>Receipt</title>
                <style>
                    body { font-family: 'Courier New', monospace; margin: 20px; }
                    .header { text-align: center; border-bottom: 2px dashed #000; padding-bottom: 10px; }
                    .item { display: flex; justify-content: space-between; margin: 5px 0; }
                    .total { border-top: 2px dashed #000; padding-top: 10px; font-weight: bold; }
                </style>
            </head>
            <body>
                <div class="header">
                    <h2>POS SYSTEM</h2>
                    <p>Receipt #${generateReceiptNumber()}</p>
                    <p>${formatDateTime(new Date())}</p>
                </div>
                <div class="items">
                    ${saleData.items.map(item => `
                        <div class="item">
                            <span>${item.product_name} x${item.quantity}</span>
                            <span>$${(item.unit_price * item.quantity).toFixed(2)}</span>
                        </div>
                    `).join('')}
                </div>
                <div class="total">
                    <div class="item">
                        <span>Subtotal:</span>
                        <span>$${saleData.subtotal.toFixed(2)}</span>
                    </div>
                    <div class="item">
                        <span>Tax:</span>
                        <span>$${saleData.tax_amount.toFixed(2)}</span>
                    </div>
                    <div class="item">
                        <span>Total:</span>
                        <span>$${saleData.total_amount.toFixed(2)}</span>
                    </div>
                </div>
                <div style="text-align: center; margin-top: 20px;">
                    <p>Thank you for your business!</p>
                </div>
            </body>
        </html>
    `);
    receiptWindow.document.close();
    receiptWindow.print();
};