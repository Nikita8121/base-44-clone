import { contract, type SignIn } from '@app/contracts';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { call } from '@/shared/api';
import { setSession } from '@/shared/auth';

export const useSignIn = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: SignIn) => call(contract.auth.signIn, { body }),
    onSuccess: (session) => setSession(qc, session),
  });
};
