import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Link, Navigate, useNavigate } from 'react-router'
import { z } from 'zod'

import { ApiError } from '../api/client.js'
import { useCurrentUser, useSignup } from '../api/useAuth.js'
import Button from '../components/Button.jsx'
import Field from '../components/Field.jsx'
import LanguageSwitch from '../components/LanguageSwitch.jsx'
import Logo from '../components/Logo.jsx'

const schema = z
  .object({
    name: z.string().trim().min(1, 'signup.errors.nameRequired').max(150),
    email: z
      .string()
      .trim()
      .min(1, 'signup.errors.emailRequired')
      .email('signup.errors.emailInvalid'),
    password: z.string().min(8, 'signup.errors.passwordShort'),
    confirmPassword: z.string().min(1, 'signup.errors.confirmPasswordRequired'),
    role: z.enum(['employee', 'customer']),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'signup.errors.passwordMismatch',
  })

function signupErrorKey(error) {
  if (error instanceof ApiError && error.status === 409) return 'signup.errors.emailTaken'
  if (error instanceof ApiError && error.status === 400) return 'signup.errors.weakPassword'
  if (error instanceof ApiError && error.status === 422) return 'signup.errors.invalid'
  if (error instanceof ApiError && error.status === 429) return 'signup.errors.tooMany'
  return 'signup.errors.generic'
}

export default function SignupPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { data: user } = useCurrentUser()
  const signup = useSignup()
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '', role: 'employee' },
  })
  const accountType = watch('role')

  if (user) return <Navigate to="/" replace />

  const onSubmit = ({ name, email, password, role }) =>
    signup.mutate(
      { name, email, password, role },
      { onSuccess: () => navigate('/', { replace: true }) },
    )

  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <header className="flex items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <div className="flex items-center gap-3">
          <Logo className="size-8 shrink-0" />
          <p className="text-xs font-semibold tracking-heading uppercase">{t('brand.name')}</p>
        </div>
        <LanguageSwitch />
      </header>

      <main className="flex flex-1 items-start justify-center px-5 py-8 sm:items-center sm:py-12">
        <form
          noValidate
          onSubmit={handleSubmit(onSubmit)}
          className="flex w-full max-w-md flex-col gap-6 rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-10"
        >
          <div>
            <h1 className="text-2xl font-semibold">{t('signup.title')}</h1>
            <p className="mt-2 text-sm text-muted">{t('signup.subtitle')}</p>
          </div>

          <div className="flex flex-col gap-2">
            <Field label={t('signup.accountType')} as="select" {...register('role')}>
              <option value="employee">{t('roles.employee')}</option>
              <option value="customer">{t('roles.customer')}</option>
            </Field>
            {accountType === 'customer' && (
              <p className="text-sm text-muted">{t('signup.customerLinking')}</p>
            )}
          </div>

          {signup.isError && (
            <p
              role="alert"
              className="rounded-xl border border-danger bg-white px-4 py-3 text-sm text-danger"
            >
              {t(signupErrorKey(signup.error))}
            </p>
          )}

          <div className="flex flex-col gap-1">
            <Field
              label={t('signup.name')}
              type="text"
              autoComplete="name"
              aria-invalid={errors.name ? true : undefined}
              aria-describedby={errors.name ? 'name-error' : undefined}
              {...register('name')}
            />
            {errors.name && (
              <p id="name-error" className="text-sm text-danger">
                {t(errors.name.message)}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <Field
              label={t('signup.email')}
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              aria-invalid={errors.email ? true : undefined}
              aria-describedby={errors.email ? 'email-error' : undefined}
              {...register('email')}
            />
            {errors.email && (
              <p id="email-error" className="text-sm text-danger">
                {t(errors.email.message)}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <Field
              label={t('signup.password')}
              type="password"
              autoComplete="new-password"
              aria-invalid={errors.password ? true : undefined}
              aria-describedby={errors.password ? 'password-error' : undefined}
              {...register('password')}
            />
            {errors.password && (
              <p id="password-error" className="text-sm text-danger">
                {t(errors.password.message)}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <Field
              label={t('signup.confirmPassword')}
              type="password"
              autoComplete="new-password"
              aria-invalid={errors.confirmPassword ? true : undefined}
              aria-describedby={errors.confirmPassword ? 'confirm-password-error' : undefined}
              {...register('confirmPassword')}
            />
            {errors.confirmPassword && (
              <p id="confirm-password-error" className="text-sm text-danger">
                {t(errors.confirmPassword.message)}
              </p>
            )}
          </div>

          <Button type="submit" disabled={signup.isPending} className="w-full uppercase">
            {signup.isPending ? t('signup.submitting') : t('signup.submit')}
          </Button>

          <p className="text-center text-sm text-muted">
            {t('signup.haveAccount')}{' '}
            <Link className="text-ink underline underline-offset-4" to="/login">
              {t('signup.signIn')}
            </Link>
          </p>
        </form>
      </main>
    </div>
  )
}
