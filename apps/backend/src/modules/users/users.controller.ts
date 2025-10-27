import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import {
  UserSchema,
  CreateUserSchema,
  UpdateUserSchema,
  RequestUserParamSchema,
  ListUsersQuerySchema,
  UsersListResponseSchema,
  type CreateUser,
  type UpdateUser,
  type UserIdParam,
  type ListUsersQuery,
} from '@repo/api-contracts';
import { UsersService } from './users.service';

export async function usersController(fastify: FastifyInstance) {
  const usersService = new UsersService(fastify);

  fastify.get(
    '/api/users',
    {
      schema: {
        querystring: ListUsersQuerySchema,
        response: {
          200: UsersListResponseSchema,
        },
        tags: ['users'],
        description: 'Get list of users with pagination and search',
      },
    },
    async (request: FastifyRequest<{ Querystring: ListUsersQuery }>) => {
      return usersService.list(request.query);
    },
  );

  fastify.get(
    '/api/users/:id',
    {
      schema: {
        params: RequestUserParamSchema,
        response: {
          200: UserSchema,
        },
        tags: ['users'],
        description: 'Get user by ID',
      },
    },
    async (request: FastifyRequest<{ Params: UserIdParam }>) => {
      return usersService.getById(request.params.id);
    },
  );

  fastify.post(
    '/api/users',
    {
      schema: {
        body: CreateUserSchema,
        response: {
          201: UserSchema,
        },
        tags: ['users'],
        description: 'Create a new user',
      },
    },
    async (request: FastifyRequest<{ Body: CreateUser }>, reply: FastifyReply) => {
      const user = await usersService.create(request.body);
      return reply.status(201).send(user);
    },
  );

  fastify.patch(
    '/api/users/:id',
    {
      schema: {
        params: RequestUserParamSchema,
        body: UpdateUserSchema,
        response: {
          200: UserSchema,
        },
        tags: ['users'],
        description: 'Update user by ID',
      },
    },
    async (request: FastifyRequest<{ Params: UserIdParam; Body: UpdateUser }>) => {
      return usersService.update(request.params.id, request.body);
    },
  );

  fastify.delete(
    '/api/users/:id',
    {
      schema: {
        params: RequestUserParamSchema,
        response: {
          204: {
            type: 'null',
            description: 'User deleted successfully',
          },
        },
        tags: ['users'],
        description: 'Delete user by ID',
      },
    },
    async (request: FastifyRequest<{ Params: UserIdParam }>, reply: FastifyReply) => {
      await usersService.delete(request.params.id);
      return reply.status(204).send();
    },
  );
}
