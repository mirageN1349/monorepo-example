import type { FastifyInstance } from 'fastify';
import fastifySensible from '@fastify/sensible';
import fp from 'fastify-plugin';

async function sensible(fastify: FastifyInstance) {
  await fastify.register(fastifySensible, {
    sharedSchemaId: 'HttpError',
  });
}

export default fp(sensible, { name: 'sensible' });
