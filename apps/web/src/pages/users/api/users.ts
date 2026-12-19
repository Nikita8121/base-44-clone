import { contract } from '@app/contracts';
import { useQuery } from '@tanstack/react-query';
import { call } from '@/shared/api';

const c = contract.users;

export const usersKeys = {
  all: ['users'] as const,
};

export const useUsers = () => useQuery({ queryKey: usersKeys.all, queryFn: () => call(c.list) });
