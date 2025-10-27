import { FastifyInstance } from 'fastify';
import fastifyPlugin from 'fastify-plugin';
import rateLimit from '@fastify/rate-limit';

export default fastifyPlugin(
  async function rateLimitPlugin(fastify: FastifyInstance) {
    // Global rate limiting - защита от DDoS
    await fastify.register(rateLimit, {
      max: 100, // 100 requests per window
      timeWindow: '1 minute',
      errorResponseBuilder: function (request, context) {
        return {
          code: 'RATE_LIMIT_EXCEEDED',
          error: 'Rate limit exceeded',
          message: `You can only make ${context.max} requests per ${context.after}. Try again later.`,
          date: Date.now(),
          expiresIn: context.ttl, // milliseconds
        };
      },
    });

    // OTP rate limiting - защита от брутфорса OTP кодов
    await fastify.register(
      async function otpRateLimit(fastify) {
        await fastify.register(rateLimit, {
          max: 5, // 5 attempts per window
          timeWindow: 15 * 60 * 1000, // 15 minutes
          keyGenerator: function (request) {
            // Rate limit по IP + email для OTP запросов
            const body = request.body as { email?: string };
            const email = body?.email || 'unknown';
            return `otp:${request.ip}:${email}`;
          },
          errorResponseBuilder: function (request, context) {
            return {
              code: 'OTP_RATE_LIMIT_EXCEEDED',
              error: 'Too many OTP attempts',
              message:
                'You have exceeded the maximum number of OTP attempts. Please wait 15 minutes before trying again.',
              date: Date.now(),
              expiresIn: context.ttl,
            };
          },
        });
      },
      { prefix: '/auth' },
    );

    fastify.log.info('Rate limiting configured successfully');
  },
  {
    name: 'rateLimit',
  },
);
