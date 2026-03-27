import 'dotenv/config';
import express, { json } from 'express';
import cors from 'cors';
import router from './routes/producto.js';
import conectarDB from './config/db.js';

// Crear la app con express
const app = express();

// Conectar la base de datos
conectarDB();

// Habilitar que pueda trabajar con datos json
app.use(json());

// Habilitar CORS
app.use(cors());

// Llamar a las rutas
app.use('/api/productos', router);

// Exportar la app para las pruebas
export default app;

// Solo iniciar el servidor si no estamos en modo prueba
if (process.env.NODE_ENV !== 'test') {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => console.log(`Servidor en puerto ${PORT}`));
}