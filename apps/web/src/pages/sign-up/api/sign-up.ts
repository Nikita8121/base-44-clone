import { contract, type SignUp } from '@app/contracts';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { call } from '@/shared/api';
import { setSession } from '@/shared/auth';

export const useSignUp = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: SignUp) => call(contract.auth.signUp, { body }),
    onSuccess: (session) => setSession(qc, session),
  });
};
