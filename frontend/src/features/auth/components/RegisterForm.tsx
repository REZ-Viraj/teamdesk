'use client';

import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FormField } from '@/components/shared/FormField';
import { ApiError } from '@/lib/api-client';
import { applyApiErrorsToForm } from '@/lib/form-errors';
import { notifyError } from '@/lib/notify';

import { registerSchema, type RegisterFormValues } from '../schemas';
import { useRegister } from '../hooks';

export function RegisterForm() {
  const registerMutation = useRegister();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      organizationName: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = (values: RegisterFormValues) => {
    registerMutation.mutate(
      {
        fullName: values.fullName.trim(),
        organizationName: values.organizationName.trim(),
        email: values.email.trim(),
        password: values.password,
      },
      {
        onError: (error) => {
          if (error instanceof ApiError && error.status === 409) {
            setError('email', {
              type: 'server',
              message: 'This email is already registered',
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

  return (
    <form className="space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
      <FormField label="Full name" error={errors.fullName?.message}>
        <Input
          type="text"
          placeholder="Your full name"
          autoComplete="name"
          disabled={registerMutation.isPending}
          {...register('fullName')}
        />
      </FormField>

      <FormField
        label="Organization name"
        error={errors.organizationName?.message}
      >
        <Input
          type="text"
          placeholder="Your organization"
          autoComplete="organization"
          disabled={registerMutation.isPending}
          {...register('organizationName')}
        />
      </FormField>

      <FormField label="Email" error={errors.email?.message}>
        <Input
          type="email"
          placeholder="you@company.com"
          autoComplete="email"
          disabled={registerMutation.isPending}
          {...register('email')}
        />
      </FormField>

      <FormField label="Password" error={errors.password?.message}>
        <Input
          type="password"
          placeholder="Create a password"
          autoComplete="new-password"
          disabled={registerMutation.isPending}
          {...register('password')}
        />
      </FormField>

      <p className="-mt-2 text-xs text-muted-foreground">
        At least 8 characters, with a letter and a number
      </p>

      <FormField
        label="Confirm password"
        error={errors.confirmPassword?.message}
      >
        <Input
          type="password"
          placeholder="Confirm your password"
          autoComplete="new-password"
          disabled={registerMutation.isPending}
          {...register('confirmPassword')}
        />
      </FormField>

      <Button
        type="submit"
        className="h-9 w-full"
        disabled={registerMutation.isPending}
      >
        {registerMutation.isPending ? 'Creating account...' : 'Create account'}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link
          href="/login"
          className="font-medium text-primary hover:underline"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
