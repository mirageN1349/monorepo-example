import fastifyPlugin from 'fastify-plugin';
import multipart from '@fastify/multipart';
import type { FastifyInstance } from 'fastify';

export default fastifyPlugin(
  async function multipartPlugin(fastify: FastifyInstance) {
    await fastify.register(multipart, {
      limits: {
        fileSize: 10 * 1024 * 1024, // 10MB default limit
        files: 1, // Only one file per request
      },
    });

    fastify.log.info('Multipart plugin initialized successfully');
  },
  {
    name: 'multipart',
  },
);
