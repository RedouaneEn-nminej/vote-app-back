import mongoose from "mongoose";

// Schema pour une question
const questionSchema = new mongoose.Schema({
    questionText: {
        type: String,
        required: true
    },
    options: [
        {
            text: { type: String, required: true },
            isCorrect: { type: Boolean, default: false },  
        }
    ],
    points: {
        type: Number,
        default: 1
    }
});

export default questionSchema;
