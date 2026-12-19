import { zodResolver } from '@hookform/resolvers/zod';
import { SignInSchema } from '@app/contracts';
import { Link, useNavigate } from '@tanstack/react-router';
import { useForm } from 'react-hook-form';
import { Alert, Brand, Button, Card, TextField } from '@/shared/ui';
import { useSignIn } from '../api/sign-in';

export function SignInPage() {
  const signIn = useSignIn();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(SignInSchema), mode: 'onTouched' });

  const onSubmit = handleSubmit((body) =>
    signIn.mutate(body, { onSuccess: () => void navigate({ to: '/' }) }),
  );

  return (
    <div className="space-y-8">
      <Brand />

      <Card className="p-8">
        <div className="mb-7 space-y-1.5 text-center">
          <h1 className="text-[28px] font-semibold tracking-tight">Sign in</h1>
          <p className="text-[15px] text-ink-muted">Welcome back.</p>
        </div>

        <form noValidate onSubmit={(e) => void onSubmit(e)} className="space-y-4">
          <TextField
            label="Email"
            type="email"
            autoComplete="email"
            {...register('email')}
            error={errors.email?.message}
          />
          <TextField
            label="Password"
            type="password"
            autoComplete="current-password"
            {...register('password')}
            error={errors.password?.message}
          />
          {signIn.error && <Alert>{signIn.error.message}</Alert>}
          <Button type="submit" className="mt-2 w-full" disabled={signIn.isPending}>
            {signIn.isPending ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>
      </Card>

      <p className="text-center text-[14px] text-ink-muted">
        New here?{' '}
        <Link to="/sign-up" className="text-accent hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}
