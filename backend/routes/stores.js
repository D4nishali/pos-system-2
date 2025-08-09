const express = require('express');
const { getStores, createStore } = require('../controllers/storeController');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

const router = express.Router();

router.get('/', authenticate, getStores);
router.post('/', authenticate, authorize(['admin']), createStore);

module.exports = router;