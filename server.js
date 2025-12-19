// server.js
import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import connectDB from './config/db.js';
import cors from 'cors';

import quizRoutes from './routes/quizRoutes.js';
import userRoutes from './routes/userRoutes.js';
import questionRoutes from './routes/questionRoutes.js';
import authRoutes from './routes/authRoutes.js';

import Quiz from './models/Quiz.js';

const app = express();
const server = createServer(app);
app.use(cors({
  origin: 'http://localhost:5175', // Remplacez par l'URL de votre frontend
  methods: ['GET', 'POST', 'PUT', 'DELETE','OPTIONS'],
  credentials: true,
  allowedHeaders: ['Content-Type', 'Authorization']

}));

const io = new Server(server, {
  cors: { origin: "*" }
});

// rendre io disponible dans req.app.get("io")
app.set('io', io);

app.use(express.json());
connectDB();

// Routes REST
app.use('/api/auth', authRoutes);
app.use('/api/quizzes', quizRoutes);
app.use('/api/users', userRoutes);
app.use('/api/questions', questionRoutes);

// SOCKET.IO
io.on("connection", (socket) => {
  console.log("Socket connected:", socket.id);

  /*
  =========================================================
      JOIN QUIZ ROOM
  =========================================================
  */
  socket.on("join_quiz", (data) => {
    const { quizId, role, username, userId } = data || {};
    if (!quizId) return;

    const room = `quiz_${quizId}`;
    socket.join(room);

    socket.data.quizId = quizId;
    socket.data.username = username || "guest";
    socket.data.userId = userId || null;
    socket.data.role = role || "user";

    console.log(`${socket.data.username} joined ${room}`);

    io.to(room).emit("user_joined", {
      quizId,
      userId: socket.data.userId,
      username: socket.data.username
    });
  });

  /*
  =========================================================
      ADMIN STARTS QUIZ
  =========================================================
  */
  socket.on("start_quiz", ({ quizId }) => {
    const room = `quiz_${quizId}`;
    io.to(room).emit("quiz_started", { quizId });
    console.log("Quiz started:", quizId);
  });

  /*
  =========================================================
      ADMIN SEND QUESTION TO USERS
  =========================================================
  */
  socket.on("send_question", ({ quizId, questionIndex }) => {
    const room = `quiz_${quizId}`;
    io.to(room).emit("new_question", { quizId, questionIndex });
    console.log("Sent question", questionIndex, "to quiz", quizId);
  });

  /*
  =========================================================
      USER SUBMITS ANSWER
  =========================================================
  */
  socket.on("submit_answer", async (payload) => {
    try {
      const { quizId, questionIndex, optionIndex, username, userId } = payload;

      const quiz = await Quiz.findById(quizId);
      if (!quiz) {
        socket.emit("error", { message: "Quiz not found" });
        return;
      }

      // Vérifier validité question
      if (questionIndex < 0 || questionIndex >= quiz.questions.length) {
        socket.emit("error", { message: "Invalid question index" });
        return;
      }

      const question = quiz.questions[questionIndex];

      // Vérifier validité option
      if (optionIndex < 0 || optionIndex >= question.options.length) {
        socket.emit("error", { message: "Invalid option index" });
        return;
      }

      // Incrémentation option votes
      question.options[optionIndex].votes = (question.options[optionIndex].votes || 0) + 1;

      // Incrémentation total votes
      quiz.votesCount = (quiz.votesCount || 0) + 1;

      const isCorrect = !!question.options[optionIndex].isCorrect;

      // Stocker réponse
      quiz.responses.push({
        userId: userId || socket.data.userId || null,
        username: username || socket.data.username,
        questionIndex,
        optionIndex,
        isCorrect
      });

      await quiz.save();

      // Broadcast à tous
      const room = `quiz_${quizId}`;
      io.to(room).emit("answer_received", {
        quizId,
        questionIndex,
        optionIndex,
        username: username || socket.data.username,
        isCorrect,
        votesCount: quiz.votesCount,
        optionVotes: question.options[optionIndex].votes
      });

    } catch (err) {
      console.error("submit_answer error:", err);
      socket.emit("error", { message: err.message });
    }
  });

  /*
  =========================================================
      ADMIN SHOWS RESULTS
  =========================================================
  */
  socket.on("show_results", ({ quizId, questionIndex }) => {
    const room = `quiz_${quizId}`;
    io.to(room).emit("results_ready", { quizId, questionIndex });
    console.log("Results displayed for question", questionIndex);
  });

  /*
  =========================================================
      QUIZ FINISHED
  =========================================================
  */
  socket.on("finish_quiz", ({ quizId }) => {
    const room = `quiz_${quizId}`;
    io.to(room).emit("quiz_finished", { quizId });
    console.log("Quiz finished:", quizId);
  });

  /*
  =========================================================
      DISCONNECT
  =========================================================
  */
  socket.on("disconnect", () => {
    console.log("Socket disconnected:", socket.id);
  });
});

// START SERVER
const PORT = process.env.PORT || 8000;
server.listen(PORT, () => console.log(`Server + Socket.io running on port ${PORT}`));
