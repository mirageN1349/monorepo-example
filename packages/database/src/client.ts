import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

/**
 * Create Drizzle database client
 * @param connectionString - PostgreSQL connection string
 * @param options - Additional postgres client options
 * @returns Object with db client and cleanup method
 */
export function createDrizzleClient(
  connectionString: string,
  options?: Partial<postgres.Options<Record<string, never>>>,
) {
  // Create postgres connection
  const client = postgres(connectionString, {
    max: 10, // Maximum number of connections in pool
    idle_timeout: 20,
    connect_timeout: 10,
    ...options,
  });

  // Create Drizzle instance with schema
  const db = drizzle(client, { schema });

  return {
    db,
    client,
    // Cleanup method for graceful shutdown
    close: async () => {
      await client.end();
    },
  };
}

/**
 * Type for Drizzle client instance
 */
export type DrizzleClientResult = ReturnType<typeof createDrizzleClient>;
export type DrizzleClient = DrizzleClientResult['db'];
