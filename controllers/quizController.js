import Quiz from "../models/Quiz.js";

// GET all quizzes (admin)
export const getQuizzes = async (req, res) => {
  try {
    const quizzes = await Quiz.find();
    res.json(quizzes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET quiz by id
export const getQuizById = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: "Quiz not found" });
    res.json(quiz);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// CREATE quiz
export const createQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.create(req.body);
    res.status(201).json(quiz);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// UPDATE quiz
export const updateQuiz = async (req, res) => {
  try {
    const updated = await Quiz.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ message: "Quiz not found" });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE quiz
export const deleteQuiz = async (req, res) => {
  try {
    const deleted = await Quiz.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Quiz not found" });
    res.json({ message: "Quiz deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// START A QUIZ (admin) -> émet un événement "quiz_started" à la room du quiz
export const startQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: "Quiz not found" });

    const io = req.app.get('io');
    io.to(`quiz_${quiz._id}`).emit("quiz_started", { quizId: quiz._id, title: quiz.title });

    res.json({ message: "Quiz started", quizId: quiz._id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// SEND a question to participants (admin)
// index = question index (0-based). On nettoie la propriété isCorrect pour ne pas la révéler aux joueurs.
export const sendQuestion = async (req, res) => {
  try {
    const { id, index } = req.params;
    const quiz = await Quiz.findById(id);
    if (!quiz) return res.status(404).json({ message: "Quiz not found" });

    const qIndex = parseInt(index, 10);
    if (isNaN(qIndex) || qIndex < 0 || qIndex >= quiz.questions.length) {
      return res.status(400).json({ message: "Invalid question index" });
    }

    // Préparer question à envoyer (sans isCorrect)
    const q = quiz.questions[qIndex].toObject();
    const safeQuestion = {
      questionText: q.questionText,
      options: q.options.map(opt => ({ text: opt.text })), // remove isCorrect and votes
      points: q.points,
      questionIndex: qIndex
    };

    const io = req.app.get('io');
    io.to(`quiz_${quiz._id}`).emit("new_question", { quizId: quiz._id, question: safeQuestion });

    res.json({ message: "Question sent", question: safeQuestion });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// VOTE QUIZ via API (incrémente votesCount) — utile si tu gardes le vote REST
export const voteQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: "Quiz not found" });

    quiz.votesCount += 1;
    await quiz.save();

    // also emit update to room so admin sees change in real time
    const io = req.app.get('io');
    io.to(`quiz_${quiz._id}`).emit("quiz_vote_updated", { quizId: quiz._id, votesCount: quiz.votesCount });

    res.json({ message: "Vote enregistrÃ©", votesCount: quiz.votesCount });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}
