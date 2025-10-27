import type { FastifyInstance } from 'fastify';
import fastifyPlugin from 'fastify-plugin';

export default fastifyPlugin(
  async function database(fastify: FastifyInstance) {
    fastify.get('/', async () => {
      return {
        status: 'ok',
        message: 'Example API is running',
        version: '1.0.0',
        timestamp: new Date().toISOString(),
      };
    });

    fastify.get('/api', async () => {
      return {
        status: 'ok',
        message: 'Example API is running',
        version: '1.0.0',
        timestamp: new Date().toISOString(),
      };
    });

    fastify.get('/health', async (request, reply) => {
      try {
        // Check db connection
        await fastify.db.execute('SELECT 1');

        return {
          status: 'ok',
          timestamp: new Date().toISOString(),
          uptime: process.uptime(),
        };
      } catch (error) {
        reply.status(503);
        return {
          status: 'error',
          timestamp: new Date().toISOString(),
          error: `Database connection failed ${error}`,
        };
      }
    });
  },

  { dependencies: ['database'], name: 'health-check' },
);
