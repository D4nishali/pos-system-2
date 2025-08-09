const express = require('express');
const { 
    getInventory, 
    updateInventory, 
    getLowStockItems 
} = require('../controllers/inventoryController');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

const router = express.Router();

router.get('/', authenticate, getInventory);
router.post('/', authenticate, authorize(['admin', 'manager']), updateInventory);
router.get('/low-stock', authenticate, getLowStockItems);

module.exports = router;