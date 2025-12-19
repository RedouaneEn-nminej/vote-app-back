// routes/quizRoutes.js - CORRECTION
import express from 'express';
import {
  getQuizzes,
  getQuizById,
  createQuiz,
  updateQuiz,
  deleteQuiz,
  startQuiz,
  sendQuestion,
  voteQuiz
} from "../controllers/quizController.js";
import { isAdmin } from "../middleware/admin.js";
import { authMiddleware } from "../middleware/authMiddleware.js"; // AJOUTEZ CET IMPORT

const router = express.Router();

// ========== ADMIN ROUTES ==========
// ❌ ANCIEN : router.get("/", isAdmin, getQuizzes);
// ✅ NOUVEAU : authMiddleware DOIT être appelé AVANT isAdmin
router.get("/", authMiddleware, isAdmin, getQuizzes);
router.post("/", authMiddleware, isAdmin, createQuiz);
router.get("/:id", authMiddleware, isAdmin, getQuizById);
router.put("/:id", authMiddleware, isAdmin, updateQuiz);
router.delete("/:id", authMiddleware, isAdmin, deleteQuiz);

// Admin actions
router.post("/:id/start", authMiddleware, isAdmin, startQuiz);
router.post("/:id/questions/:index/send", authMiddleware, isAdmin, sendQuestion);

// ========== PUBLIC ROUTES ==========
router.post("/:id/vote", voteQuiz); // Public (sans authMiddleware)

export default router;