import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, LoaderCircle } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { ApiError } from '@/shared/api';
import { Button, Input, Label } from '@/shared/ui';
import { useLogin } from '../api/useLogin';
import { LoginFormSchema, type LoginInput } from '../model/schema';

const fieldClass =
  'h-14 rounded-xl border-0 bg-white px-5 text-base shadow-[0_1px_2px_rgba(60,40,60,0.04)] placeholder:text-slate-400 focus-visible:ring-[#9a6b78]/40 aria-invalid:ring-2 aria-invalid:ring-destructive/30';

function messageFor(error: ApiError): string {
  if (error.code === 'RATE_LIMITED')
    return 'Too many attempts. Please wait a few minutes and try again.';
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
    <form onSubmit={(event) => void onSubmit(event)} noValidate className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="email" className="sr-only">
          Email
        </Label>
        <Input
          id="email"
          type="email"
          autoComplete="username"
          placeholder="Email"
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? 'email-error' : undefined}
          className={fieldClass}
          {...register('email')}
        />
        {errors.email && (
          <p id="email-error" className="px-1 text-sm text-destructive">
            {errors.email.message}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="password" className="sr-only">
          Password
        </Label>
        <div className="relative">
          <Input
            id="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="Password"
            aria-invalid={errors.password ? true : undefined}
            aria-describedby={errors.password ? 'password-error' : undefined}
            className={`${fieldClass} pr-14`}
            {...register('password')}
          />
          <button
            type="button"
            onClick={() => {
              setShowPassword((shown) => !shown);
            }}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute inset-y-0 right-3 my-auto grid size-9 place-items-center rounded-lg text-slate-500 hover:text-slate-800 focus-visible:ring-[3px] focus-visible:ring-[#9a6b78]/40 focus-visible:outline-none"
          >
            {showPassword ? <Eye className="size-5" /> : <EyeOff className="size-5" />}
          </button>
        </div>
        {errors.password && (
          <p id="password-error" className="px-1 text-sm text-destructive">
            {errors.password.message}
          </p>
        )}
      </div>

      <div className="-mt-1 text-right">
        <button
          type="button"
          disabled
          title="Ask an owner to reset your password"
          className="cursor-not-allowed text-xs text-slate-400"
        >
          Recovery Password
        </button>
      </div>

      {formError && (
        <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {formError}
        </p>
      )}

      <Button
        type="submit"
        disabled={login.isPending}
        className="mt-2 h-14 rounded-xl bg-[#9a6b78] text-base font-medium text-white shadow-[0_12px_24px_-8px_rgba(154,107,120,0.55)] hover:bg-[#8a5d6a]"
      >
        {login.isPending ? <LoaderCircle className="animate-spin" aria-hidden /> : null}
        {login.isPending ? 'Signing in…' : 'Sign In'}
      </Button>
    </form>
  );
}
