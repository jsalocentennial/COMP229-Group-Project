import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

import authorizationMiddleware from './middlewares/auth.js';

import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

import homeRoutes from './routes/home-routes.js';
import leaderboardRoutes from './routes/leader-board-routes.js';
import gameGuideRoutes from './routes/game-guide-routes.js';
import faqRoutes from './routes/faq-routes.js';
import challengeRoutes from './routes/challenge-creater-routes.js';
import userRoutes from './routes/user-routes.js';
import characterSheetRoutes from './routes/character-sheet-routes.js';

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

app.use(express.static(path.join(__dirname, '../client/public')));

app.use('/api', homeRoutes);
app.use('/api/leader-board', leaderboardRoutes);
app.use('/api/game-guide', gameGuideRoutes);
app.use('/api/faq', faqRoutes);
app.use('/api/challenge-creater', authorizationMiddleware, challengeRoutes);
app.use('/api/user', userRoutes);
app.use('/api/characterSheet', authorizationMiddleware, characterSheetRoutes);

app.use('/api', (req, res) => {
    res.status(404).send('404 Not Found');
});
app.get('/{*path}', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/dist/index.html'));
});
app.listen(3000);

console.log('Server is running on http://localhost:3000');