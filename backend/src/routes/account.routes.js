import { Router } from 'express';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { listOrders, listWishlist, listAddresses, listPaymentMethods, createOrder, adminListUsers, adminGetUserDetail } from '../controllers/account.controller.js';

const router = Router();

router.use(requireAuth);
router.get('/orders', listOrders);
router.get('/wishlist', listWishlist);
router.get('/addresses', listAddresses);
router.get('/payment-methods', listPaymentMethods);
router.post('/orders', createOrder);

// Admin endpoints
router.get('/admin/users', requireAdmin, adminListUsers);
router.get('/admin/users/:id', requireAdmin, adminGetUserDetail);

export default router;


