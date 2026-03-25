import { Router } from 'express'; // Importa el router de express
import { register, login } from '../controllers/auth.controller.js'; // Importa las funciones de auth.controller.js

const router = Router(); // Crea el router

router.post('/register', register); // Ruta para registrar usuarios
router.post('/login', login); // Ruta para iniciar sesión

export default router; // Exporta el router


