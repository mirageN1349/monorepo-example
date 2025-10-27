import type { FastifyInstance } from 'fastify';
import fastifyPlugin from 'fastify-plugin';
import fastifyEnv from '@fastify/env';
import { Type } from '@sinclair/typebox';

import { FormatRegistry } from '@sinclair/typebox';

// Register common formats for TypeBox globally
FormatRegistry.Set('email', (value) =>
  /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/i.test(
    value,
  ),
);

FormatRegistry.Set('date', (value) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)));

FormatRegistry.Set(
  'date-time',
  (value) =>
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?([+-]\d{2}:\d{2}|Z)$/.test(value) && !Number.isNaN(Date.parse(value)),
);

FormatRegistry.Set('uri', (value) => {
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
});

FormatRegistry.Set('uuid', (value) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value),
);

export const NODE_ENVS = ['development', 'production', 'test', 'staging'] as const;
type NODE_ENV = (typeof NODE_ENVS)[number];

type Config = {
  NODE_ENV: NODE_ENV;
  PORT: number;
  HOST: string;
  COOKIE_SECRET: string;
  SESSION_ENCRYPTION_KEY: string;
  DATABASE_URL: string;
  SUPABASE_URL: string;
  SUPABASE_KEY: string;
  SUPABASE_SERVICE_ROLE_KEY: string;
  SENTRY_DSN?: string;
};

declare module 'fastify' {
  interface FastifyInstance {
    config: Config;
  }
}

const schema = Type.Object({
  NODE_ENV: Type.String({ default: 'development' }),
  PORT: Type.Number({ default: 3000 }),
  HOST: Type.String({ default: 'localhost' }),
  COOKIE_SECRET: Type.String(),
  SESSION_ENCRYPTION_KEY: Type.String(),
  DATABASE_URL: Type.String(),
  SUPABASE_URL: Type.String(),
  SUPABASE_KEY: Type.String(),
  SUPABASE_SERVICE_ROLE_KEY: Type.String(),
  SENTRY_DSN: Type.Optional(Type.String()),
});

export default fastifyPlugin(
  async function config(fastify: FastifyInstance) {
    await fastify.register(fastifyEnv, {
      schema,
      dotenv: true,
    });
  },
  { name: 'config' },
);
