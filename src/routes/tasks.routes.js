import { Router } from 'express';
import { create, getByTeam, update, remove } from '../controllers/tasks.controllers.js';
import authMiddleware from '../middlewares/auth.middleware.js';

const router = Router();

router.post('/teams/:id/tasks', authMiddleware, create);
router.get('/teams/:id/tasks', authMiddleware, getByTeam);
router.put('/tasks/:id', authMiddleware, update);
router.delete('/tasks/:id', authMiddleware, remove);

export default router;