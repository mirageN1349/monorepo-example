import fastify from 'fastify';
import { type TypeBoxTypeProvider, TypeBoxValidatorCompiler } from '@fastify/type-provider-typebox';
import autoLoad from '@fastify/autoload';
import { join } from 'node:path';
import * as Sentry from '@sentry/node';

const isDev = process.env.NODE_ENV !== 'production';

if (process.env.SENTRY_DSN) {
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    sendDefaultPii: true,
    enableLogs: true,
    environment: process.env.NODE_ENV || 'development',
    tracesSampleRate: isDev ? 1.0 : 0.1,
  });
}

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  Sentry.captureException(reason);
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  Sentry.captureException(error);
  setTimeout(() => process.exit(1), 1000);
});

const server = fastify({
  logger: isDev
    ? {
        transport: {
          target: 'pino-pretty',
          options: {
            colorize: true,
            translateTime: 'HH:MM:ss',
            ignore: 'pid,hostname',
            singleLine: false,
            messageFormat: '🚀 {msg}',
            customLevels: 'info:30,warn:40,error:50',
            customColors: 'info:blue,warn:yellow,error:red',
          },
        },
        level: 'info',
      }
    : true,
  ajv: {
    customOptions: {
      removeAdditional: true,
      useDefaults: true,
      coerceTypes: true,
    },
    plugins: [],
  },
  serializerOpts: {
    ajv: {
      removeAdditional: true,
    },
  },
})
  .setValidatorCompiler(TypeBoxValidatorCompiler)
  .withTypeProvider<TypeBoxTypeProvider>();

const start = async () => {
  try {
    await server.register(autoLoad, {
      dir: join(import.meta.dirname, 'plugins'),
      ignorePattern: /.*\.test\.ts$|.*\.spec\.ts$|.*__tests__\/.*/,
    });

    await server.register(autoLoad, {
      dir: join(import.meta.dirname, 'modules'),
      encapsulate: false,
      maxDepth: 1,
      options: { prefix: '/api' },
      ignorePattern: /.*\.test\.ts$|.*\.spec\.ts$|.*__tests__\/.*/,
    });

    const port = server.config.PORT;
    const host = server.config.HOST || '0.0.0.0';

    await server.listen({ port, host });
    server.log.info(`🎉 Server running at http://${host}:${port}`);

    if (server.config.NODE_ENV !== 'production') {
      server.log.info(`📚 Docs: http://${host}:${port}/docs`);
      server.log.info(`🗄️ DB Studio: pnpm run db:studio`);
    }
  } catch (err) {
    server.log.error(err);
    process.exit(1);
  }
};

start();
