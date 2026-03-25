import jwt from 'jsonwebtoken'; // Importa jwt para verificar el token

const authMiddleware = (req, res, next) => { // Función para verificar el token
    const authHeader = req.headers['authorization']; // Obtiene el token del header
    const token = authHeader && authHeader.split(' ')[1]; // Divide el header y obtiene el token (Bearer,token) elimina bearer

    if (!token) return res.status(401).json({ error: 'Token requerido' }); // Si no se encuentra el token, devuelve un error

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET); // Verifica el token
        req.user = decoded; // Decodifica el token y lo asigna a req.user
        next(); // Continúa con la siguiente función    
    } catch (error) {
        res.status(401).json({ error: 'Token inválido' }); // Si el token es inválido, devuelve un error
    }
};

export default authMiddleware;