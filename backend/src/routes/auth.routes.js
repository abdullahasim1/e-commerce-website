import { Router } from 'express';
import { login, register, me, updateMe, sendVerification, verifyEmail, adminEnabled, adminLogin } from '../controllers/auth.controller.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.post('/login', login);
router.post('/register', register);
router.get('/me', me);
router.put('/me', requireAuth, updateMe);
router.post('/send-verification', requireAuth, sendVerification);
router.post('/verify-email', verifyEmail);
router.get('/admin-enabled', adminEnabled);
router.post('/admin-login', adminLogin);

export default router;


