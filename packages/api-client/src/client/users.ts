import type { CreateUserDto, UpdateUserDto, UserDto } from '@repo/api-contracts';

import { httpClient } from './base';

export const usersApi = {
  async getById(id: string): Promise<UserDto> {
    const { data } = await httpClient.get<UserDto>(`/users/${id}`);
    return data;
  },

  async create(dto: CreateUserDto): Promise<UserDto> {
    const { data } = await httpClient.post<UserDto>('/users', dto);
    return data;
  },

  async update(id: string, dto: UpdateUserDto): Promise<UserDto> {
    const { data } = await httpClient.patch<UserDto>(`/users/${id}`, dto);
    return data;
  },

  async delete(id: string): Promise<void> {
    await httpClient.delete(`/users/${id}`);
  },
};
