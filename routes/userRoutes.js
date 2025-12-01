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

import { isAdmin } from '../middleware/admin.js';

const router = express.Router();

// -------------------- ADMIN PROTECTED ROUTES --------------------
router.get('/users', isAdmin, getUsers);
router.get('/users/:id', isAdmin, getUserById);
router.post('/users', isAdmin, createUser);
router.put('/users/:id', isAdmin, updateUser);
router.delete('/users/:id', isAdmin, deleteUser);
router.get('/admin/dashboard', isAdmin, adminDashboard);

// -------------------- USER ROUTES --------------------
router.get('/user/dashboard', userDashboard);

export default router;
