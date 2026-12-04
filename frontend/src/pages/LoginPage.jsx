// Sign in with email and password using Django's session cookie.
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { z } from 'zod'

import { ApiError } from '../api/client.js'
import { useCurrentUser, useLogin } from '../api/useAuth.js'
import Button from '../components/Button.jsx'
import Field from '../components/Field.jsx'
import LanguageSwitch from '../components/LanguageSwitch.jsx'
import Logo from '../components/Logo.jsx'

// Messages are translation keys; the page translates them when it shows them.
const schema = z.object({
  email: z.string().trim().min(1, 'login.errors.emailRequired').email('login.errors.emailInvalid'),
  password: z.string().min(1, 'login.errors.passwordRequired'),
})

function serverErrorKey(error) {
  if (error instanceof ApiError && error.status === 401) return 'login.errors.invalid'
  if (error instanceof ApiError && error.status === 429) return 'login.errors.tooMany'
  return 'login.errors.generic'
}

export default function LoginPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const { data: user } = useCurrentUser()
  const login = useLogin()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { email: '', password: '' } })

  // Back to the page they first asked for, or home.
  const destination = location.state?.from?.pathname ?? '/'

  if (user) return <Navigate to={destination} replace />

  const onSubmit = (values) =>
    login.mutate(values, { onSuccess: () => navigate(destination, { replace: true }) })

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
          className="flex w-full max-w-md flex-col gap-8 rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-10"
        >
          <div>
            <h1 className="text-2xl font-semibold">{t('login.title')}</h1>
            <p className="mt-2 text-sm text-muted">{t('login.subtitle')}</p>
          </div>

          {login.isError && (
            <p
              role="alert"
              className="rounded-xl border border-danger bg-white px-4 py-3 text-sm text-danger"
            >
              {t(serverErrorKey(login.error))}
            </p>
          )}

          <div className="flex flex-col gap-1">
            <Field
              label={t('login.email')}
              type="email"
              inputMode="email"
              autoComplete="username"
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
              label={t('login.password')}
              type="password"
              autoComplete="current-password"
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

          <Button type="submit" disabled={login.isPending} className="w-full uppercase">
            {login.isPending ? t('login.submitting') : t('login.submit')}
          </Button>

          <div className="space-y-3 text-sm text-muted">
            <p>{t('login.help')}</p>
            <p>
              {t('login.noAccount')}{' '}
              <Link className="text-ink underline underline-offset-4" to="/signup">
                {t('login.signUp')}
              </Link>
            </p>
          </div>
        </form>
      </main>
    </div>
  )
}
