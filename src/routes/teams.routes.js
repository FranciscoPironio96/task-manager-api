import { Router } from 'express';
import { create, getMyTeams, addMember, getMembers } from '../controllers/teams.controller.js';
import authMiddleware from '../middlewares/auth.middleware.js';

const router = Router();

router.post('/', authMiddleware, create);
router.get('/', authMiddleware, getMyTeams);
router.post('/:id/members', authMiddleware, addMember);
router.get('/:id/members', authMiddleware, getMembers);

export default router;
