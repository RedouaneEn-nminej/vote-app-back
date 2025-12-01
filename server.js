import express from 'express';
import connectDB from './config/db.js';
import userRoutes from './routes/userRoutes.js';

const app = express();

// Convert JSON body
app.use(express.json());

// Connect MongoDB
connectDB();

// Routes
app.use('/api', userRoutes);

// Start server
app.listen(8000, () => {
    console.log("Server running on port 8000");
});
