import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import 'dotenv/config';
import authRoutes from './routes/auth.routes.js';
import teamRoutes from './routes/teams.routes.js';
import taskRoutes from './routes/tasks.routes.js';


const app = express();

app.use(cors());
app.use(helmet());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/teams', teamRoutes);
app.use('/api', taskRoutes);




app.get('/', (req, res) => {
    res.json({ message: 'Task Manager API is running' });
});
export default app;