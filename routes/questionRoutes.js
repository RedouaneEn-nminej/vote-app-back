import express from 'express';
import {
    getQuestions,
    getQuestionById,
    createQuestion,
    updateQuestion,
    deleteQuestion,
    adminDashboard,
    userDashboard
} from '../controllers/questionController.js';
import { isAdmin } from '../middleware/admin.js';
import { authMiddleware } from '../middleware/authMiddleware.js';


const router = express.Router();

// -------------------- ADMIN PROTECTED ROUTES --------------------
router.get('/', authMiddleware, isAdmin, getQuestions);
router.get('/:id', authMiddleware, isAdmin, getQuestionById);
router.post('/', authMiddleware, isAdmin, createQuestion);
router.put('/:id', authMiddleware, isAdmin, updateQuestion);
router.delete('/:id', authMiddleware, isAdmin, deleteQuestion);
router.get('/admin/dashboard', authMiddleware, isAdmin, adminDashboard);

// -------------------- USER ROUTES --------------------
router.get('/user/dashboard', authMiddleware, userDashboard);

export default router;