import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';

/**
 * Better Auth Routes Module
 *
 * Registers a catch-all route that handles all Better Auth authentication endpoints.
 * Better Auth provides built-in routes for:
 * - POST /api/auth/sign-in/email-otp - Request OTP code
 * - POST /api/auth/sign-in/email-otp/verify - Verify OTP and sign in
 * - POST /api/auth/sign-up/email - Sign up with email/password
 * - POST /api/auth/sign-in/email - Sign in with email/password
 * - GET  /api/auth/get-session - Get current session
 * - POST /api/auth/sign-out - Sign out
 *
 * @see https://www.better-auth.com/docs/integrations/fastify
 */
export default async function authRoutes(fastify: FastifyInstance) {
  // Register Better Auth handler for all /api/auth/* routes
  fastify.all('/api/auth/*', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      // Construct the full URL
      const url = new URL(request.url, `http://${request.headers.host}`);

      // Convert Fastify headers to standard Headers object
      const headers = new Headers();
      Object.entries(request.headers).forEach(([key, value]) => {
        if (value) {
          headers.set(key, Array.isArray(value) ? value.join(', ') : value);
        }
      });

      // Create a standard Request object for Better Auth
      const authRequest = new Request(url, {
        method: request.method,
        headers,
        body: request.method !== 'GET' && request.method !== 'HEAD' ? JSON.stringify(request.body) : undefined,
      });

      // Call Better Auth handler
      const authResponse = await fastify.auth.handler(authRequest);

      // Set response status
      reply.status(authResponse.status);

      // Set response headers
      authResponse.headers.forEach((value, key) => {
        reply.header(key, value);
      });

      // Send response body
      const responseBody = await authResponse.text();
      return reply.send(responseBody);
    } catch (error) {
      fastify.log.error(error, 'Better Auth handler error');
      return reply.status(500).send({
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  });

  fastify.log.info('Better Auth routes registered at /api/auth/*');
}
