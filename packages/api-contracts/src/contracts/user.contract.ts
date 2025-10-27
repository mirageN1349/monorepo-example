import { type Static, Type } from '@sinclair/typebox';

export const UserSchema = Type.Object({
  id: Type.String(),
  name: Type.String(),
  email: Type.String({ format: 'email' }),
  emailVerified: Type.Boolean(),
  avatarUrl: Type.Optional(Type.String()),
  createdAt: Type.String({ format: 'date-time' }),
  updatedAt: Type.String({ format: 'date-time' }),
});

export const CreateUserSchema = Type.Object({
  name: Type.String({ minLength: 1, maxLength: 255 }),
  email: Type.String({ format: 'email' }),
  avatarUrl: Type.Optional(Type.String({ format: 'uri' })),
});

export const UpdateUserSchema = Type.Partial(
  Type.Object({
    name: Type.String({ minLength: 1, maxLength: 255 }),
    email: Type.String({ format: 'email' }),
    avatarUrl: Type.String({ format: 'uri' }),
  }),
);

export const RequestUserParamSchema = Type.Object({
  id: Type.String({ minLength: 1 }),
});

export const ListUsersQuerySchema = Type.Object({
  limit: Type.Optional(Type.Number({ minimum: 1, maximum: 100, default: 10 })),
  offset: Type.Optional(Type.Number({ minimum: 0, default: 0 })),
  search: Type.Optional(Type.String()),
});

export const UsersListResponseSchema = Type.Object({
  data: Type.Array(UserSchema),
  total: Type.Number(),
  limit: Type.Number(),
  offset: Type.Number(),
});

export type User = Static<typeof UserSchema>;
export type CreateUser = Static<typeof CreateUserSchema>;
export type UpdateUser = Static<typeof UpdateUserSchema>;
export type UserIdParam = Static<typeof RequestUserParamSchema>;
export type ListUsersQuery = Static<typeof ListUsersQuerySchema>;
export type UsersList = Static<typeof UsersListResponseSchema>;
