import type { FastifyInstance } from 'fastify';
import fastifyPlugin from 'fastify-plugin';
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { emailOTP } from 'better-auth/plugins';

export default fastifyPlugin(
  async function authPlugin(fastify: FastifyInstance) {
    const auth = betterAuth({
      database: drizzleAdapter(fastify.db, {
        provider: 'pg',
        usePlural: true,
      }),
      emailAndPassword: {
        enabled: true,
      },
      plugins: [
        emailOTP({
          otpLength: 6,
          expiresIn: 300, // 5 minutes
          async sendVerificationOTP({ email, otp, type }) {
            fastify.log.info({ email, type }, 'Sending OTP via Supabase');

            try {
              const { error } = await fastify.supabaseAdmin.auth.admin.generateLink({
                type: 'magiclink',
                email,
                options: {
                  data: {
                    otp,
                    type,
                  },
                },
              });

              if (error) {
                fastify.log.error({ error, email }, 'Failed to send OTP via Supabase');

                // Fallback: log OTP in development
                if (fastify.config.NODE_ENV === 'development') {
                  fastify.log.warn({ email, otp, type }, 'OTP Code (dev fallback)');
                }

                throw new Error(`Failed to send OTP: ${error.message}`);
              }

              fastify.log.info({ email, type }, 'OTP sent successfully via Supabase');
            } catch (error) {
              fastify.log.error({ error, email }, 'Error sending OTP');

              // Development fallback
              if (fastify.config.NODE_ENV === 'development') {
                fastify.log.warn({ email, otp, type }, 'OTP Code (dev mode - error fallback)');
              } else {
                throw error;
              }
            }
          },
        }),
      ],
      secret: fastify.config.COOKIE_SECRET,
      baseURL: `http://${fastify.config.HOST}:${fastify.config.PORT}`,
    });

    fastify.decorate('auth', auth);

    fastify.log.info('Better Auth initialized with OTP support');
  },
  {
    name: 'auth',
    dependencies: ['database', 'config', 'supabase'],
  },
);

declare module 'fastify' {
  interface FastifyInstance {
    auth: ReturnType<typeof betterAuth>;
  }
}
