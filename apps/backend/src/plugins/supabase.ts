import type { FastifyInstance } from 'fastify';
import fastifyPlugin from 'fastify-plugin';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

declare module 'fastify' {
  interface FastifyInstance {
    supabase: SupabaseClient;
    supabaseAdmin: SupabaseClient;
  }
}

export default fastifyPlugin(
  async function supabase(fastify: FastifyInstance) {
    const supabaseUrl = fastify.config.SUPABASE_URL;
    const supabaseKey = fastify.config.SUPABASE_KEY;
    const supabaseServiceKey = fastify.config.SUPABASE_SERVICE_ROLE_KEY;

    const supabaseClient = createClient(supabaseUrl, supabaseKey);
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

    fastify.decorate('supabase', supabaseClient);
    fastify.decorate('supabaseAdmin', supabaseAdmin);
  },
  { dependencies: ['config'], name: 'supabase' },
);
