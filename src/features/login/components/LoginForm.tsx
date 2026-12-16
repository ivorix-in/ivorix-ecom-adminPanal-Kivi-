import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, LoaderCircle } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { ApiError } from '@/shared/api';
import { Button, Input, Label } from '@/shared/core-components';
import { useLogin } from '../hooks/useLogin';
import { LoginFormSchema, type LoginInput } from '../model/schema';
import { SocialSignIn } from './SocialSignIn';

const labelClass = 'text-base font-normal text-slate-500 dark:text-slate-400';
const fieldClass =
  'h-13 rounded-xl border-slate-300 bg-white px-5 text-base text-slate-900 shadow-none placeholder:text-slate-500 focus-visible:border-[#6a3cf0] focus-visible:ring-[#6a3cf0]/25 aria-invalid:border-destructive [&:-webkit-autofill]:shadow-[inset_0_0_0_1000px_white] [&:-webkit-autofill]:[-webkit-text-fill-color:#0f172a] dark:border-[#33374d] dark:bg-[#1d2030] dark:text-slate-100 dark:placeholder:text-slate-400 dark:[&:-webkit-autofill]:shadow-[inset_0_0_0_1000px_#1d2030] dark:[&:-webkit-autofill]:[-webkit-text-fill-color:#f1f5f9]';

function messageFor(error: ApiError): string {
  if (error.code === 'RATE_LIMITED') {
    return 'Too many attempts. Please wait a few minutes and try again.';
  }
  if (error.code === 'NETWORK') return error.message;
  if (error.code === 'UNAUTHENTICATED') return 'Invalid email or password.';
  return 'Something went wrong. Please try again.';
}

export function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const login = useLogin();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(LoginFormSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = handleSubmit((values) => {
    login.mutate(values, {
      onError: (error) => {
        // Server-side field errors land on the right input.
        if (error instanceof ApiError && error.code === 'VALIDATION_ERROR') {
          for (const detail of error.details) {
            if (detail.path === 'email' || detail.path === 'password') {
              setError(detail.path, { message: detail.message });
            }
          }
        }
      },
    });
  });

  const formError =
    login.error instanceof ApiError && login.error.code !== 'VALIDATION_ERROR'
      ? messageFor(login.error)
      : login.error && !(login.error instanceof ApiError)
        ? 'Something went wrong. Please try again.'
        : null;

  return (
    <form onSubmit={(event) => void onSubmit(event)} noValidate className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <Label htmlFor="email" className={labelClass}>
          Email Address
        </Label>
        <Input
          id="email"
          type="email"
          autoComplete="username"
          placeholder="Enter your email address"
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? 'email-error' : undefined}
          className={fieldClass}
          {...register('email')}
        />
        {errors.email && (
          <p id="email-error" className="text-sm text-destructive">
            {errors.email.message}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="password" className={labelClass}>
          Password
        </Label>
        <div className="relative">
          <Input
            id="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="Enter your password"
            aria-invalid={errors.password ? true : undefined}
            aria-describedby={errors.password ? 'password-error' : undefined}
            className={`${fieldClass} pr-12`}
            {...register('password')}
          />
          <button
            type="button"
            onClick={() => {
              setShowPassword((shown) => !shown);
            }}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute inset-y-0 right-3 my-auto grid size-10 place-items-center rounded-md text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 focus-visible:ring-[3px] focus-visible:ring-[#6a3cf0]/30 focus-visible:outline-none"
          >
            {showPassword ? <Eye className="size-6" /> : <EyeOff className="size-6" />}
          </button>
        </div>
        {errors.password && (
          <p id="password-error" className="text-sm text-destructive">
            {errors.password.message}
          </p>
        )}
      </div>

      {formError && (
        <p role="alert" className="rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {formError}
        </p>
      )}

      <Button
        type="submit"
        disabled={login.isPending}
        className="mt-1 h-13 rounded-full bg-[#6a3cf0] text-lg font-medium text-white shadow-none hover:bg-[#5a2fe0]"
      >
        {login.isPending ? <LoaderCircle className="animate-spin" aria-hidden /> : null}
        {login.isPending ? 'Signing in…' : 'Sign in'}
      </Button>

      <SocialSignIn />

      <p className="text-center text-[15px] text-slate-500 dark:text-slate-400">
        Forgot your password? Ask an owner to reset it.
      </p>
    </form>
  );
}
