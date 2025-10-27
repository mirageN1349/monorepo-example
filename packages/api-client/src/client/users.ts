import type { User, CreateUser, UpdateUser, ListUsersQuery, UsersList } from '@repo/api-contracts';

import { httpClient } from './base';

export const usersApi = {
  async list(params?: ListUsersQuery): Promise<UsersList> {
    const { data } = await httpClient.get<UsersList>('/users', { params });
    return data;
  },

  async getById(id: string): Promise<User> {
    const { data } = await httpClient.get<User>(`/users/${id}`);
    return data;
  },

  async create(dto: CreateUser): Promise<User> {
    const { data } = await httpClient.post<User>('/users', dto);
    return data;
  },

  async update(id: string, dto: UpdateUser): Promise<User> {
    const { data } = await httpClient.patch<User>(`/users/${id}`, dto);
    return data;
  },

  async delete(id: string): Promise<void> {
    await httpClient.delete(`/users/${id}`);
  },
};
