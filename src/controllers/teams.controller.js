import pool from '../config/db.js';

export const create = async (req, res) => {
  const { name, description } = req.body;
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const teamResult = await client.query(
      'INSERT INTO teams (name, description, owner_id) VALUES ($1, $2, $3) RETURNING *',
      [name, description, req.user.id]
    );

    const team = teamResult.rows[0];

    await client.query(
      'INSERT INTO team_members (team_id, user_id, role) VALUES ($1, $2, $3)',
      [team.id, req.user.id, 'admin']
    );

    await client.query('COMMIT');

    res.status(201).json(team);
  } catch (error) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: error.message });
  } finally {
    client.release();
  }
};

export const getMyTeams = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT teams.*, team_members.role 
       FROM teams
       JOIN team_members ON teams.id = team_members.team_id
       WHERE team_members.user_id = $1
       ORDER BY teams.created_at DESC`,
      [req.user.id]
    );

    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
export const addMember = async (req, res) => {
  try {
    const { user_id, role } = req.body;
    const { id: team_id } = req.params;
    const membership = await pool.query(
      'SELECT * FROM team_members WHERE team_id = $1 AND user_id = $2',
      [team_id, req.user.id]
    );
    if (!membership.rows[0] || membership.rows[0].role !== 'admin') {
      return res.status(403).json({ error: 'solo los admins pueden agregar miembros' });
    }
    const userExist = await pool.query(
      'SELECT * FROM users WHERE id = $1',
      [user_id]
    );
    if (!userExist.rows[0]) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    const isAlreadyMember = await pool.query(
      'SELECT id FROM team_members WHERE team_id = $1 AND user_id = $2',
      [team_id, user_id]
    );
    if (isAlreadyMember.rows[0]) {
      return res.status(400).json({ error: 'El usuario ya es miembro de este equipo' });
    }
    const result = await pool.query(
      'INSERT INTO team_members (team_id, user_id, role) VALUES ($1, $2, $3) RETURNING *',
      [team_id, user_id, role || 'member']
    );
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'error interno del servidor' });
  }
};

export const getMembers = async (req, res) => {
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
      `SELECT users.id, users.name, users.email, team_members.role
        FROM users
        JOIN team_members ON users.id = team_members.user_id
        WHERE team_members.team_id = $1
        ORDER BY team_members.role ASC`,
      [id]
    );

    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
