// models/Quiz.js
import mongoose from "mongoose";
import questionSchema from "./Question.js";

const responseSchema = new mongoose.Schema({
  userId: { type: String, default: null },      // si tu as des users identifiés
  username: { type: String, default: "guest" }, // nom affiché
  questionIndex: Number,
  optionIndex: Number,
  isCorrect: Boolean,
  answeredAt: { type: Date, default: Date.now },
});

const quizSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, default: "" },
    timeLimit: { type: Number, default: 10 },
    questions: [questionSchema],
    votesCount: { type: Number, default: 0 }, // total participants
    responses: [responseSchema], // enregistre chaque réponse (pour admin)
}, { timestamps: true });

export default mongoose.model("Quiz", quizSchema);
