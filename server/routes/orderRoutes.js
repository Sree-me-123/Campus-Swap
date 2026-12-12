const express = require('express');
const { checkout, getMyOrders, getMySales } = require('../controllers/orderController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/checkout', protect, checkout);
router.get('/mine', protect, getMyOrders);
router.get('/sales', protect, getMySales);

module.exports = router;
