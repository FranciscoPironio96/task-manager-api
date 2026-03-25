import pool from '../config/db.js'; // Importa la pool de conexión a la base de datos
import bcrypt from 'bcryptjs'; // Importa bcrypt para hashear contraseñas
import jwt from 'jsonwebtoken'; // Importa jwt para generar tokens


//Aca tenemos dos funciones que exportamos a las rutas, una para registrar usuarios y otra para iniciar sesión

export const register = async (req, res) => {
    const { email, password, name } = req.body; // Destructuring de los datos enviados por el cliente

    try {
        const hashedPassword = await bcrypt.hash(password, 10); // Hashea la contraseña

        const result = await pool.query(
            'INSERT INTO users (email, password, name) VALUES ($1, $2, $3) RETURNING id, email, name', // Inserta el usuario en la base de        datos
            [email, hashedPassword, name] // Envía los datos a la base de datos
        );

        res.status(201).json(result.rows[0]); // Devuelve el usuario creado
    } catch (error) {
        res.status(500).json({ error: 'Error al registrar usuario' });
    }
};

export const login = async (req, res) => { // Función para iniciar sesión
    const { email, password } = req.body; // Destructuring de los datos enviados por el cliente

    try {
        const result = await pool.query(
            'SELECT * FROM users WHERE email = $1', // Busca el usuario en la base de datos
            [email] // Envía los datos a la base de datos
        );

        const user = result.rows[0]; // Obtiene el usuario de la base de datos
        if (!user) return res.status(404).json({ error: 'Usuario no encontrado' }); // Si no se encuentra el usuario, devuelve un error

        const validPassword = await bcrypt.compare(password, user.password); // Compara la contraseña ingresada con la contraseña hasheada
        if (!validPassword) return res.status(401).json({ error: 'Contraseña incorrecta' }); // Si la contraseña es incorrecta, devuelve un error

        const token = jwt.sign(
            { id: user.id, email: user.email, name: user.name }, // Genera un token con el id, email y nombre del usuario
            process.env.JWT_SECRET, // Firma el token con la clave secreta
            { expiresIn: '7d' }
        );

        res.json({ token }); // Devuelve el token
    } catch (error) {
        res.status(500).json({ error: 'Error al iniciar sesión' }); // Si hay un error, devuelve un error
    }
};
/*El auth controller maneja dos cosas: registrar usuarios y que inicien sesión.

Register
Recibe name, email y password del body. Antes de guardar la contraseña la encripta con bcrypt — nunca se guarda en texto plano. Después inserta el usuario en la base de datos y devuelve el usuario creado.

Login
Recibe email y password. Busca el usuario en la base de datos por email. Si no existe devuelve 404. Si existe, compara la contraseña que llegó con la encriptada que está guardada usando bcrypt.compare. Si no coinciden devuelve 401.
Si todo está bien genera un token JWT con jwt.sign — mete adentro el id, email y name del usuario. Ese token vence en 7 días y es lo que el usuario va a usar para acceder a las rutas protegidas.

Por qué guardamos datos dentro del token
Porque así cuando el usuario manda el token en una request, el middleware lo desencripta y vos tenés req.user.id, req.user.name disponibles sin tener que ir a buscar al usuario en la base de datos cada vez. Es más eficiente.*/