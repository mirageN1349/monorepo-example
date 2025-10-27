import type { FastifyInstance } from 'fastify';
import fastifyPlugin from 'fastify-plugin';
import fastifyCookie from '@fastify/cookie';

export default fastifyPlugin(
  async function cookie(fastify: FastifyInstance) {
    await fastify.register(fastifyCookie, {
      secret: fastify.config.COOKIE_SECRET || 'default-secret-key-change-in-production',
      parseOptions: {
        httpOnly: true,
        secure: fastify.config.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
      },
    });
  },
  {
    name: 'cookie',
    dependencies: ['config'],
  },
);
