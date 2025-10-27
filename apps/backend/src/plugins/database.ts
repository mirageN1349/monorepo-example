import type { FastifyInstance } from 'fastify';
import fastifyPlugin from 'fastify-plugin';
import { createDrizzleClient, type DrizzleClient } from '@repo/database';

declare module 'fastify' {
  interface FastifyInstance {
    db: DrizzleClient;
  }
}

export default fastifyPlugin(
  async function database(fastify: FastifyInstance) {
    const connectionString = fastify.config.DATABASE_URL;

    // Create Drizzle client using shared factory function
    const { db, close } = createDrizzleClient(connectionString);

    // Decorate Fastify instance with db
    fastify.decorate('db', db);

    // Cleanup on server close
    fastify.addHook('onClose', async () => {
      await close();
    });
  },
  { dependencies: ['config'], name: 'database' },
);
