import type { FastifyInstance } from 'fastify';
import { eq, ilike, or, sql } from 'drizzle-orm';
import { users } from '@repo/database';
import type { CreateUser, UpdateUser, ListUsersQuery } from '@repo/api-contracts';
import { NotFoundError } from '@/shared/lib/errors';
import { randomUUID } from 'node:crypto';

export class UsersService {
  constructor(private fastify: FastifyInstance) {}

  async list(query: ListUsersQuery) {
    const { limit = 10, offset = 0, search } = query;

    let whereClause: ReturnType<typeof or> | undefined ;
    if (search) {
      whereClause = or(ilike(users.name, `%${search}%`), ilike(users.email, `%${search}%`));
    }

    const [data, [{ count }]] = await Promise.all([
      this.fastify.db
        .select({
          id: users.id,
          name: users.name,
          email: users.email,
          emailVerified: users.emailVerified,
          avatarUrl: users.image,
          createdAt: users.createdAt,
          updatedAt: users.updatedAt,
        })
        .from(users)
        .where(whereClause)
        .limit(limit)
        .offset(offset)
        .orderBy(users.createdAt),
      this.fastify.db
        .select({ count: sql<number>`cast(count(*) as integer)` })
        .from(users)
        .where(whereClause),
    ]);

    return {
      data: data.map((user) => ({
        ...user,
        createdAt: user.createdAt.toISOString(),
        updatedAt: user.updatedAt.toISOString(),
      })),
      total: count,
      limit,
      offset,
    };
  }

  async getById(id: string) {
    const [user] = await this.fastify.db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        emailVerified: users.emailVerified,
        avatarUrl: users.image,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
      })
      .from(users)
      .where(eq(users.id, id))
      .limit(1);

    if (!user) {
      throw new NotFoundError('User', id);
    }

    return {
      ...user,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
    };
  }

  async create(data: CreateUser) {
    const [user] = await this.fastify.db
      .insert(users)
      .values({
        id: randomUUID(),
        name: data.name,
        email: data.email,
        image: data.avatarUrl,
        emailVerified: false,
      })
      .returning({
        id: users.id,
        name: users.name,
        email: users.email,
        emailVerified: users.emailVerified,
        avatarUrl: users.image,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
      });

    return {
      ...user,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
    };
  }

  async update(id: string, data: UpdateUser) {
    const [user] = await this.fastify.db
      .update(users)
      .set({
        ...(data.name && { name: data.name }),
        ...(data.email && { email: data.email }),
        ...(data.avatarUrl && { image: data.avatarUrl }),
      })
      .where(eq(users.id, id))
      .returning({
        id: users.id,
        name: users.name,
        email: users.email,
        emailVerified: users.emailVerified,
        avatarUrl: users.image,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
      });

    if (!user) {
      throw new NotFoundError('User', id);
    }

    return {
      ...user,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
    };
  }

  async delete(id: string) {
    const [user] = await this.fastify.db.delete(users).where(eq(users.id, id)).returning({ id: users.id });

    if (!user) {
      throw new NotFoundError('User', id);
    }

    return true;
  }
}
