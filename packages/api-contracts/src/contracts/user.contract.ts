import { type Static, Type } from '@sinclair/typebox';
import { UserRole } from '../enums/user.enums';

export const UserSchema = Type.Object({
  id: Type.String({ format: 'uuid' }),
  email: Type.String({ format: 'email' }),
  name: Type.String({ minLength: 1, maxLength: 255 }),
  role: Type.Enum(UserRole),
  emailVerified: Type.Boolean(),
  phoneNumber: Type.Union([Type.String({ maxLength: 50 }), Type.Null()]),
  birthDate: Type.Union([Type.String({ format: 'date' }), Type.Null()]),
  avatar: Type.Union([Type.String({ format: 'uri', maxLength: 500 }), Type.Null()]),
  createdAt: Type.String({ format: 'date-time' }),
  updatedAt: Type.String({ format: 'date-time' }),
});

export const CreateUserSchema = Type.Object({
  email: Type.String({ format: 'email' }),
  name: Type.String({ minLength: 1, maxLength: 255 }),
  password: Type.String({ minLength: 8 }),
  role: Type.Optional(Type.Enum(UserRole)),
  phoneNumber: Type.Optional(Type.String({ maxLength: 50 })),
  birthDate: Type.Optional(Type.String({ format: 'date' })),
  avatar: Type.Optional(Type.String({ format: 'uri', maxLength: 500 })),
});

export const UpdateUserSchema = Type.Partial(Type.Omit(CreateUserSchema, ['password', 'email']));

export const ChangePasswordSchema = Type.Object({
  currentPassword: Type.String(),
  newPassword: Type.String({ minLength: 8 }),
});

export type UserDto = Static<typeof UserSchema>;
export type CreateUserDto = Static<typeof CreateUserSchema>;
export type UpdateUserDto = Static<typeof UpdateUserSchema>;
export type ChangePasswordDto = Static<typeof ChangePasswordSchema>;
