import type { FastifyInstance } from 'fastify';
import { usersController } from './users.controller';

export default async function usersModule(fastify: FastifyInstance) {
  await usersController(fastify);
}
