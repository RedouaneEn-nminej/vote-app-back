import express from 'express';
import {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  adminDashboard,
  userDashboard
} from '../controllers/userController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

import { isAdmin } from '../middleware/admin.js';

const router = express.Router();

// -------------------- ADMIN PROTECTED ROUTES --------------------
router.get('', authMiddleware, isAdmin, getUsers);
router.get('/:id', authMiddleware, isAdmin, getUserById);
router.post('', authMiddleware, isAdmin, createUser);
router.put('/:id', authMiddleware, isAdmin, updateUser);
router.delete('/:id', authMiddleware, isAdmin, deleteUser);
router.get('/admin/dashboard', authMiddleware, isAdmin, adminDashboard);


// -------------------- USER ROUTES --------------------
router.get('/user/dashboard', authMiddleware, userDashboard);


export default router;
