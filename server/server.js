import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

import authorizationMiddleware from './middlewares/auth.js';

import express from 'express';
import homeRoutes from './routes/home-routes.js';
import leaderboardRoutes from './routes/leader-board-routes.js';
import gameGuideRoutes from './routes/game-guide-routes.js';
import faqRoutes from './routes/faq-routes.js';
import challengeRoutes from './routes/challenge-creater-routes.js';
import userRoutes from './routes/user-routes.js';
import characterSheetRoutes from './routes/character-sheet-routes.js';

import path from 'path';
import { fileURLToPath } from 'url';

const _dirname = path.dirname(fileURLToPath(import.meta.url));
console.log('Running server file:', fileURLToPath(import.meta.url));
//Database Connection
mongoose.connect(process.env.MONGO_URI, {
});
const connecton = mongoose.connection;
connecton.on("error", console.error.bind(console, "connection error:"));         //Error Check
connecton.once("open", () => {
    console.log("Connected to MongoDB");
});


const app = express();

app.use(express.json());

//app.use('/', homeRoutes);
app.use('/leader-board', leaderboardRoutes);
app.use('/game-guide', gameGuideRoutes);
app.use('/faq',faqRoutes);
//app.use('/challenge-creater', authorizationMiddleware, challengeRoutes);
//app.use('/user', userRoutes);
//app.use('/characterSheet', authorizationMiddleware, characterSheetRoutes);               //Middleware to prevent users without account from creating a character

app.use('/api/user', userRoutes);
app.use('/api/characterSheet', authorizationMiddleware, characterSheetRoutes);
app.use('/api/challenge-creater', authorizationMiddleware, challengeRoutes);

//Monorepo, November 11th lesson
app.use('/api', (req, res) => {
    res.status(404).json({ message: 'API routing not found' });
});

// Serve the built React app
app.use(express.static(path.join(_dirname, '../client/dist')));

// Send React's entry page for frontend routes
app.get('/{*path}', (req, res) => {
    res.sendFile(path.join(_dirname, '../client/dist/index.html'));
});


app.listen(3000);

console.log('Server is running on http://localhost:3000');