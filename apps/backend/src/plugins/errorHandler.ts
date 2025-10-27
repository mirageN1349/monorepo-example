import type { FastifyInstance, FastifyError, FastifyRequest, FastifyReply } from 'fastify';
import { AppError } from '@/shared/lib';
import fp from 'fastify-plugin';
import * as Sentry from '@sentry/node';

async function errorHandler(fastify: FastifyInstance) {
  fastify.setErrorHandler((error: FastifyError, request: FastifyRequest, reply: FastifyReply) => {
    // Log error for debugging
    fastify.log.error({
      error: error.message,
      stack: error.stack,
      url: request.url,
      method: request.method,
      params: request.params,
      query: request.query,
    });

    // Send all errors to Sentry
    Sentry.captureException(error, {
      contexts: {
        request: {
          method: request.method,
          url: request.url,
          query: request.query,
          params: request.params,
          headers: request.headers,
        },
      },
      tags: {
        route: request.routeOptions?.url || request.url,
        method: request.method,
      },
    });

    // Handle custom AppError instances - convert to fastify.httpErrors
    if (error instanceof AppError) {
      const httpError = (() => {
        switch (error.statusCode) {
          case 400:
            return fastify.httpErrors.badRequest(error.message);
          case 401:
            return fastify.httpErrors.unauthorized(error.message);
          case 403:
            return fastify.httpErrors.forbidden(error.message);
          case 404:
            return fastify.httpErrors.notFound(error.message);
          case 409:
            return fastify.httpErrors.conflict(error.message);
          case 502:
            return fastify.httpErrors.badGateway(error.message);
          default:
            return fastify.httpErrors.internalServerError(error.message);
        }
      })();

      // Add custom fields to the error
      httpError.code = error.code;
      if (error.details) httpError.details = error.details;

      throw httpError;
    }

    // Handle Fastify validation errors
    if (error.validation) {
      const validationError = fastify.httpErrors.badRequest('Validation failed');
      validationError.validation = error.validation;
      throw validationError;
    }

    // Handle database constraint errors
    if (error.code === '23505') {
      // PostgreSQL unique violation
      throw fastify.httpErrors.conflict('Resource already exists');
    }

    if (error.code === '23503') {
      // PostgreSQL foreign key violation
      throw fastify.httpErrors.badRequest('Invalid reference to related resource');
    }

    // Handle other HTTP errors - let @fastify/sensible handle them
    if (error.statusCode && error.statusCode < 500) {
      throw error; // Already a proper HTTP error
    }

    // Handle server errors (5xx)
    const isDevelopment = fastify.config.NODE_ENV === 'development';
    const serverError = fastify.httpErrors.internalServerError('Internal server error');

    if (isDevelopment) {
      serverError.originalMessage = error.message;
      serverError.stack = error.stack;
    }

    throw serverError;
  });

  // Handle 404 for routes that don't exist
  fastify.setNotFoundHandler((request: FastifyRequest, reply: FastifyReply) => {
    throw fastify.httpErrors.notFound(`Route ${request.method} ${request.url} not found`);
  });
}

export default fp(errorHandler);
