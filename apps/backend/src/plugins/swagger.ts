import type { FastifyInstance } from 'fastify';
import fastifySwagger from '@fastify/swagger';
import fastifyScalar from '@scalar/fastify-api-reference';
import fp from 'fastify-plugin';

async function swagger(fastify: FastifyInstance) {
  await fastify.register(fastifySwagger, {
    openapi: {
      info: {
        title: 'Example API',
        description: 'Example API documentation',
        version: '1.0.0',
      },
      servers: [
        {
          url: 'http://localhost:4000',
          description: 'Development server',
        },
        {
          url: 'https://example.com/api',
          description: 'Production server',
        },
      ],
    },
  });

  await fastify.register(fastifyScalar, {
    routePrefix: '/docs',
  });
}

export default fp(swagger);
