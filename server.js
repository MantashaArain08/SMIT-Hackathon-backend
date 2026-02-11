
import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import { clerkMiddleware, requireAuth } from '@clerk/express';
import aiRouter from './routes/aiRoutes.js';
import connectCloudinary from './configs/cloudinary.js';
import userRouter from './routes/userRoutes.js';

const app = express();

// Connect Cloudinary
await connectCloudinary();

// Middleware
app.use(cors());
app.use(express.json());
app.use(clerkMiddleware());

// Public route
app.get('/', (req, res) => res.send('Server is Live!'));

// Protected routes
app.use('/api/ai', requireAuth(), aiRouter);
app.use('/api/user', userRouter); // Public and protected routes handled inside userRouter

const PORT = process.env.PORT || 7860;
app.listen(PORT, () => {
  console.log('Server running on port', PORT);

});