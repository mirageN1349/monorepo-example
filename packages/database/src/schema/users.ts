import { UserRole } from '@repo/api-contracts';
import { boolean, pgTable, timestamp, uuid, varchar } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  role: varchar('role', { length: 50 }).notNull().default(UserRole.Patient),
  emailVerified: boolean('email_verified').notNull().default(false),
  phoneNumber: varchar('phone_number', { length: 50 }),
  birthDate: timestamp('birth_date', { mode: 'date' }),
  avatar: varchar('avatar', { length: 500 }),
  createdAt: timestamp('created_at', { mode: 'date' }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { mode: 'date' }).defaultNow().notNull(),
});

// Типы для использования в бэкенде
export type DbUser = typeof users.$inferSelect;
export type NewDbUser = typeof users.$inferInsert;
