import type { FastifyInstance } from 'fastify';
import fastifyCors from '@fastify/cors';
import fp from 'fastify-plugin';

async function cors(fastify: FastifyInstance) {
  await fastify.register(fastifyCors, {
    origin: process.env.NODE_ENV === 'production' ? ['https://entra.ae'] : true,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Client-Type'],
  });
}

export default fp(cors);
