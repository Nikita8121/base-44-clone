import { zodResolver } from '@hookform/resolvers/zod';
import { SignUpSchema } from '@app/contracts';
import { Link, useNavigate } from '@tanstack/react-router';
import { useForm } from 'react-hook-form';
import { Alert, Brand, Button, Card, TextField } from '@/shared/ui';
import { useSignUp } from '../api/sign-up';

export function SignUpPage() {
  const signUp = useSignUp();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(SignUpSchema), mode: 'onTouched' });

  const onSubmit = handleSubmit((body) =>
    signUp.mutate(body, { onSuccess: () => void navigate({ to: '/' }) }),
  );

  return (
    <div className="space-y-8">
      <Brand />

      <Card className="p-8">
        <div className="mb-7 space-y-1.5 text-center">
          <h1 className="text-[28px] font-semibold tracking-tight">Create your account</h1>
          <p className="text-[15px] text-ink-muted">Your workspace is created automatically.</p>
        </div>

        <form noValidate onSubmit={(e) => void onSubmit(e)} className="space-y-4">
          <TextField
            label="Full name"
            autoComplete="name"
            {...register('name')}
            error={errors.name?.message}
          />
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
            autoComplete="new-password"
            hint="At least 8 characters"
            {...register('password')}
            error={errors.password?.message}
          />
          {signUp.error && <Alert>{signUp.error.message}</Alert>}
          <Button type="submit" className="mt-2 w-full" disabled={signUp.isPending}>
            {signUp.isPending ? 'Creating account…' : 'Create account'}
          </Button>
        </form>
      </Card>

      <p className="text-center text-[14px] text-ink-muted">
        Already have an account?{' '}
        <Link to="/sign-in" className="text-accent hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
