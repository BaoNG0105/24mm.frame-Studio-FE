import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { routes } from '@/constants/routes';

const inputClass = 'h-12 rounded-md border-[#d8cec2] bg-[#faf7f2] px-3 dark:border-[#51463d] dark:bg-[#211b16]';
const labelClass = 'grid gap-2 text-sm font-medium';
const mutedClass = 'text-[#60584f] dark:text-[#c5b8ab]';

export default function AuthForm({ mode }) {
  const { t } = useTranslation();
  const [showPassword, setShowPassword] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const isRegister = mode === 'register';
  const otherMode = isRegister ? 'login' : 'register';
  const title = t(`auth.${mode}.title`);
  const passwordType = showPassword ? 'text' : 'password';
  const PasswordIcon = showPassword ? EyeOff : Eye;
  const passwordToggleLabel = t(showPassword ? 'auth.hidePassword' : 'auth.showPassword');

  function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);

    if (isRegister && values.get('password') !== values.get('confirmPassword')) {
      setFeedback('passwordMismatch');
      form.elements.namedItem('confirmPassword')?.focus();
      return;
    }

    setFeedback('preview');
  }

  return (
    <section aria-labelledby="auth-title">
      <h1 id="auth-title" className="font-serif text-4xl font-bold tracking-tight sm:text-5xl">{title}</h1>
      <p className={`mt-3 text-sm leading-relaxed ${mutedClass}`}>{t(`auth.${mode}.description`)}</p>

      <form className="mt-8 grid gap-5" onSubmit={handleSubmit} onChange={() => setFeedback(null)}>
        {isRegister && (
          <label className={labelClass}>
            {t('auth.fullName')}
            <Input className={inputClass} name="fullName" autoComplete="name" required />
          </label>
        )}

        <label className={labelClass}>
          {t('auth.email')}
          <Input className={inputClass} name="email" type="email" autoComplete="username" required />
        </label>

        <div className={labelClass}>
          <label htmlFor="auth-password">{t('auth.password')}</label>
          <div className="relative">
            <Input
              id="auth-password"
              className={`${inputClass} pr-12`}
              name="password"
              type={passwordType}
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              minLength={isRegister ? 8 : undefined}
              aria-describedby={isRegister ? 'auth-password-hint' : undefined}
              required
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute top-1 right-1 size-10 cursor-pointer"
              aria-label={passwordToggleLabel}
              onClick={() => setShowPassword((visible) => !visible)}
            >
              <PasswordIcon aria-hidden="true" />
            </Button>
          </div>
          {isRegister && <p className={`text-xs ${mutedClass}`} id="auth-password-hint">{t('auth.passwordHint')}</p>}
        </div>

        {isRegister && (
          <div className={labelClass}>
            <label htmlFor="auth-confirm-password">{t('auth.confirmPassword')}</label>
            <Input
              id="auth-confirm-password"
              className={inputClass}
              name="confirmPassword"
              type={passwordType}
              autoComplete="new-password"
              aria-invalid={feedback === 'passwordMismatch' || undefined}
              aria-describedby={feedback === 'passwordMismatch' ? 'auth-confirm-error' : undefined}
              required
            />
            {feedback === 'passwordMismatch' && (
              <p role="alert" id="auth-confirm-error" className="text-sm text-[#ad3309] dark:text-[#ff986d]">
                {t('auth.passwordMismatch')}
              </p>
            )}
          </div>
        )}

        <Button type="submit" className="h-12 w-full cursor-pointer rounded-full bg-[#c23b0b] font-semibold text-white hover:bg-[#a9310a]">
          {title}
        </Button>
        {feedback === 'preview' && <p role="status" className={`text-sm ${mutedClass}`}>{t('auth.preview')}</p>}
      </form>

      <p className={`mt-6 text-center text-sm ${mutedClass}`}>
        {t(`auth.${mode}.switchPrompt`)}{' '}
        <Link className="font-semibold text-[#ad3309] underline-offset-4 hover:underline dark:text-[#ff986d]" to={routes[otherMode]}>
          {t(`auth.${otherMode}.title`)}
        </Link>
      </p>
    </section>
  );
}
