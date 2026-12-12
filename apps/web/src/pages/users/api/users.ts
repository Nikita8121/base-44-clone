import { contract, type CreateUser } from '@app/contracts';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { call } from '@/shared/api';

const c = contract.users;

export const usersKeys = {
  all: ['users'] as const,
};

export const useUsers = () => useQuery({ queryKey: usersKeys.all, queryFn: () => call(c.list) });

export const useCreateUser = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateUser) => call(c.create, { body }),
    onSuccess: () => qc.invalidateQueries({ queryKey: usersKeys.all }),
  });
};
