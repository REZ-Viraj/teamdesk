'use client';

import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSearchParams } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FormField } from '@/components/shared/FormField';
import { ApiError } from '@/lib/api-client';
import { applyApiErrorsToForm } from '@/lib/form-errors';
import { notifyError } from '@/lib/notify';

import { loginSchema, type LoginFormValues } from '../schemas';
import { useLogin } from '../hooks';

export function LoginForm() {
  const loginMutation = useLogin();
  const searchParams = useSearchParams();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = (values: LoginFormValues) => {
    loginMutation.mutate(
      {
        email: values.email.trim(),
        password: values.password,
      },
      {
        onError: (error) => {
          if (error instanceof ApiError && error.status === 401) {
            setError('root.server', {
              type: 'server',
              message: 'Invalid email or password',
            });
            return;
          }

          if (error instanceof ApiError && error.status === 403) {
            setError('root.server', {
              type: 'server',
              message: 'Account is deactivated',
            });
            return;
          }

          if (applyApiErrorsToForm(error, setError)) {
            return;
          }

          notifyError(error);
        },
      },
    );
  };

  const serverError = errors.root?.server?.message;

  return (
    <form className="space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
      <FormField label="Email" error={errors.email?.message}>
        <Input
          type="email"
          placeholder="you@company.com"
          autoComplete="email"
          disabled={loginMutation.isPending}
          {...register('email')}
        />
      </FormField>

      <FormField label="Password" error={errors.password?.message}>
        <Input
          type="password"
          placeholder="Enter your password"
          autoComplete="current-password"
          disabled={loginMutation.isPending}
          {...register('password')}
        />
      </FormField>

      {serverError && (
        <p className="text-sm text-destructive" role="alert">
          {serverError}
        </p>
      )}

      <Button
        type="submit"
        className="h-9 w-full"
        disabled={loginMutation.isPending}
      >
        {loginMutation.isPending ? 'Signing in...' : 'Sign in'}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{' '}
        <Link
          href={`/register${searchParams.get('redirect') ? `?redirect=${encodeURIComponent(searchParams.get('redirect')!)}` : ''}`}
          className="font-medium text-primary hover:underline"
        >
          Register
        </Link>
      </p>
    </form>
  );
}
