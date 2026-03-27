import request from 'supertest';
import app from './app.js';
import mongoose from 'mongoose';
import Producto from './models/producto.js';

// Conectar a MongoDB Atlas
beforeAll(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
});

// Limpiar la colección antes de cada prueba
beforeEach(async () => {
  await Producto.deleteMany({});
});

// Cerrar conexión al final
afterAll(async () => {
  await mongoose.connection.close();
});

describe('API Productos - CRUD Completo', () => {
  
  const productoValido = {
    codigo: 1001,
    nombre: 'Camiseta Deportiva',
    precio: 25000,
    categoria: 'Ropa'
  };

  describe('POST /api/productos', () => {
    test('Debe crear un producto correctamente', async () => {
      const res = await request(app)
        .post('/api/productos')
        .send(productoValido);
      
      expect(res.statusCode).toBe(201);
      expect(res.body).toHaveProperty('_id');
      expect(res.body.codigo).toBe(productoValido.codigo);
    });
  });

  describe('GET /api/productos', () => {
    test('Debe retornar todos los productos', async () => {
      await request(app).post('/api/productos').send(productoValido);
      
      const res = await request(app).get('/api/productos');
      
      expect(res.statusCode).toBe(200);
      expect(res.body.length).toBe(1);
      expect(res.body[0].nombre).toBe(productoValido.nombre);
    });
  });

  describe('GET /api/productos/:id', () => {
    test('Debe retornar un producto por ID', async () => {
      const createRes = await request(app)
        .post('/api/productos')
        .send(productoValido);
      
      const id = createRes.body._id;
      const res = await request(app).get(`/api/productos/${id}`);
      
      expect(res.statusCode).toBe(200);
      expect(res.body.nombre).toBe(productoValido.nombre);
    });

    test('Debe retornar 404 si el ID no existe', async () => {
      const res = await request(app).get('/api/productos/60f7b3b5b5f5b5b5b5b5b5b5');
      expect(res.statusCode).toBe(404);
    });
  });

  describe('PUT /api/productos/:id', () => {
    test('Debe actualizar un producto existente', async () => {
      const createRes = await request(app)
        .post('/api/productos')
        .send(productoValido);
      
      const id = createRes.body._id;
      const res = await request(app)
        .put(`/api/productos/${id}`)
        .send({ nombre: 'Camiseta Actualizada', precio: 29999 });
      
      expect(res.statusCode).toBe(200);
      expect(res.body.producto.nombre).toBe('Camiseta Actualizada');
    });
  });

  describe('DELETE /api/productos/:id', () => {
    test('Debe eliminar un producto existente', async () => {
      const createRes = await request(app)
        .post('/api/productos')
        .send(productoValido);
      
      const id = createRes.body._id;
      const res = await request(app).delete(`/api/productos/${id}`);
      
      expect(res.statusCode).toBe(200);
      expect(res.body.mensaje).toBe('Producto eliminado');
      
      const getRes = await request(app).get(`/api/productos/${id}`);
      expect(getRes.statusCode).toBe(404);
    });
  });
});