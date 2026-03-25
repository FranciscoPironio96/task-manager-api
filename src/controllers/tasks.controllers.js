import pool from "../config/db.js";

export const create = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, priority, due_date, assigned_to } = req.body;

        const membership = await pool.query(
            'SELECT * FROM team_members WHERE team_id = $1 AND user_id = $2',
            [id, req.user.id]
        );

        if (!membership.rows[0] || membership.rows[0].role !== 'admin') {
            return res.status(403).json({ error: 'Solo el admin puede crear tareas' });
        }

        const result = await pool.query(
            `INSERT INTO tasks (title, description, priority, due_date, assigned_to, team_id, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
            [title, description, priority || 'medium', due_date, assigned_to, id, req.user.id]
        );

        res.status(201).json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const getByTeam = async (req, res) => {
    try {
        const { id } = req.params;

        const membership = await pool.query(
            'SELECT * FROM team_members WHERE team_id = $1 AND user_id = $2',
            [id, req.user.id]
        );

        if (!membership.rows[0]) {
            return res.status(403).json({ error: 'No pertenecés a este equipo' });
        }

        const result = await pool.query(
            `SELECT tasks.*, 
        u1.name AS assigned_to_name,
        u2.name AS created_by_name
       FROM tasks
       LEFT JOIN users u1 ON tasks.assigned_to = u1.id
       LEFT JOIN users u2 ON tasks.created_by = u2.id
       WHERE tasks.team_id = $1
       ORDER BY tasks.created_at DESC`,
            [id]
        );

        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const update = async (req, res) => {
    try {
        const { id } = req.params;

        const task = await pool.query(
            'SELECT * FROM tasks WHERE id = $1',
            [id]
        );

        if (!task.rows[0]) {
            return res.status(404).json({ error: 'Tarea no encontrada' });
        }

        const membership = await pool.query(
            'SELECT * FROM team_members WHERE team_id = $1 AND user_id = $2',
            [task.rows[0].team_id, req.user.id]
        );

        if (!membership.rows[0]) {
            return res.status(403).json({ error: 'No pertenecés a este equipo' });
        }

        const isAdmin = membership.rows[0].role === 'admin';
        const isAssigned = task.rows[0].assigned_to === req.user.id;

        if (!isAdmin && !isAssigned) {
            return res.status(403).json({ error: 'No tenés permiso para editar esta tarea' });
        }

        const current = task.rows[0];
        const body = req.body;

        const updatedData = [
            isAdmin ? (body.title !== undefined ? body.title : current.title) : current.title,
            isAdmin ? (body.description !== undefined ? body.description : current.description) : current.description,
            isAdmin ? (body.priority !== undefined ? body.priority : current.priority) : current.priority,
            isAdmin ? (body.due_date !== undefined ? body.due_date : current.due_date) : current.due_date,
            isAdmin ? (body.assigned_to !== undefined ? body.assigned_to : current.assigned_to) : current.assigned_to,
            body.status !== undefined ? body.status : current.status,
            id
        ];

        const result = await pool.query(
            `UPDATE tasks SET title=$1, description=$2, priority=$3, due_date=$4, assigned_to=$5, status=$6 
       WHERE id=$7 RETURNING *`,
            updatedData
        );

        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
export const remove = async (req, res) => {
    try {
        const { id } = req.params;

        const task = await pool.query(
            'SELECT * FROM tasks WHERE id = $1',
            [id]
        );

        if (!task.rows[0]) {
            return res.status(404).json({ error: 'Tarea no encontrada' });
        }

        const membership = await pool.query(
            'SELECT * FROM team_members WHERE team_id = $1 AND user_id = $2',
            [task.rows[0].team_id, req.user.id]
        );

        if (!membership.rows[0] || membership.rows[0].role !== 'admin') {
            return res.status(403).json({ error: 'Solo el admin puede borrar tareas' });
        }

        await pool.query('DELETE FROM tasks WHERE id = $1', [id]);

        res.status(204).send();
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};