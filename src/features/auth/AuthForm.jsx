import { useEffect, useRef, useState } from 'react';
import { Check, Circle, Eye, EyeOff } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { routes } from '@/constants/routes';
import { canAccessDashboard } from '@/features/dashboard/dashboardNavigation';
import { showToast } from '@/lib/alerts';
import { useAuthStore } from '@/stores/authStore';
import { login, register } from './authApi';
import { emptyRegistration, getLatestBirthDate, getPasswordRequirements, getPasswordStrength, validateRegistration } from './registrationValidation';

const requiredMark = <span aria-hidden="true" className="ml-1 text-xs text-red-600 dark:text-red-400">*</span>;
const mutedClass = 'text-[#60584f] dark:text-[#c5b8ab]';
const errorKeys = { 400: 'invalidInput', 401: 'invalidCredentials', 409: 'duplicateAccount' };
const emptyAuthFields = { ...emptyRegistration, identifier: '' };
const registrationInputFilters = {
  fullName: /[^\p{L}\p{M} ]/gu,
  phone: /\D/g,
};
const strengthLevels = [
  { label: 'strengthWeak', color: 'bg-[#c23b0b]' },
  { label: 'strengthMedium', color: 'bg-amber-500' },
  { label: 'strengthStrong', color: 'bg-emerald-600' },
];

export default function AuthForm({ mode, registration }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formValues, setFormValues] = useState(emptyAuthFields);
  const [touchedFields, setTouchedFields] = useState({});
  const composingName = useRef(false);
  const pendingRequest = useRef(null);
  const isRegister = mode === 'register';
  const inputClass = `${isRegister ? 'h-10' : 'h-12'} rounded-md border-[#d8cec2] bg-[#faf7f2] px-3 dark:border-[#51463d] dark:bg-[#211b16]`;
  const labelClass = `grid min-w-0 text-sm font-medium ${isRegister ? 'gap-1' : 'gap-2'}`;
  const otherMode = isRegister ? 'login' : 'register';
  const title = registration?.title ?? t(`auth.${mode}.title`);
  const description = registration ? registration.description : t(`auth.${mode}.description`);
  const Title = registration ? 'h2' : 'h1';
  const passwordType = showPassword ? 'text' : 'password';
  const PasswordIcon = showPassword ? EyeOff : Eye;
  const passwordToggleLabel = t(showPassword ? 'auth.hidePassword' : 'auth.showPassword');
  const fieldErrors = isRegister ? validateRegistration(formValues) : {
    identifier: formValues.identifier.trim() ? undefined : 'requiredField',
    password: formValues.password.trim() ? undefined : 'requiredField',
  };
  const formValid = !Object.values(fieldErrors).some(Boolean);
  const passwordRequirements = isRegister && formValues.password
    ? getPasswordRequirements(formValues.password)
    : null;
  const strength = isRegister ? getPasswordStrength(formValues.password) : 0;
  const strengthLevel = strengthLevels[strength - 1];

  useEffect(() => () => pendingRequest.current?.abort(), []);

  function visibleError(name) {
    const showError = touchedFields[name] || (name === 'confirmPassword' && formValues.confirmPassword);
    return showError ? fieldErrors[name] : undefined;
  }

  function handleNameChange(event) {
    const { isComposing, inputType } = event.nativeEvent;
    const value = event.target.value;
    const composing = composingName.current || isComposing || inputType === 'insertCompositionText';
    setFormValues((current) => ({
      ...current,
      fullName: composing ? value : value.replace(registrationInputFilters.fullName, ''),
    }));
  }

  function inputProps(name, hintId) {
    const errorId = visibleError(name) ? `auth-${name}-error` : undefined;
    const filter = registrationInputFilters[name];
    const isFullName = name === 'fullName';

    function updateValue(value) {
      const normalized = name === 'phone' ? value.replace(/^\s*\+84/, '0') : value;
      const nextValue = filter
        ? normalized.replace(filter, '')
        : normalized;
      setFormValues((current) => ({ ...current, [name]: nextValue }));
    }

    return {
      value: formValues[name],
      onChange: isFullName ? handleNameChange : (event) => updateValue(event.target.value),
      onCompositionStart: isFullName ? () => {
        composingName.current = true;
      } : undefined,
      onCompositionEnd: isFullName ? (event) => {
        composingName.current = false;
        updateValue(event.currentTarget.value);
      } : undefined,
      onKeyDown: filter ? (event) => {
        if (event.ctrlKey || event.metaKey || event.altKey || event.nativeEvent.isComposing || event.key.length !== 1) return;
        if (isFullName && (composingName.current || event.nativeEvent.keyCode === 229)) return;
        if (!event.key.replace(filter, '')) event.preventDefault();
      } : undefined,
      onBlur: (event) => {
        if (isFullName) {
          composingName.current = false;
          updateValue(event.currentTarget.value.normalize('NFC'));
        }
        setTouchedFields((current) => ({ ...current, [name]: true }));
      },
      'aria-invalid': errorId ? true : undefined,
      'aria-describedby': [hintId, errorId].filter(Boolean).join(' ') || undefined,
    };
  }

  function renderFieldError(name) {
    const error = visibleError(name);
    if (!error) return null;

    return (
      <p id={`auth-${name}-error`} role="alert" className="text-sm text-[#ad3309] dark:text-[#ff986d]">
        {t(`auth.${error}`)}
      </p>
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (pendingRequest.current || !formValid) return;

    const form = event.currentTarget;
    const values = new FormData(form);
    const password = values.get('password');

    const request = new AbortController();
    pendingRequest.current = request;
    setSubmitting(true);

    try {
      if (isRegister) {
        const submitRegistration = registration?.submit ?? register;
        const user = await submitRegistration({
          fullName: values.get('fullName').trim(),
          gender: values.get('gender') || undefined,
          dob: values.get('dob') || undefined,
          email: values.get('email').trim(),
          phone: values.get('phone').trim(),
          address: values.get('address')?.trim() || undefined,
          password,
        }, { signal: request.signal });
        if (request.signal.aborted) return;
        if (!user?.id) {
          showToast('error', t('auth.requestError'));
          return;
        }
        if (registration) {
          registration.onSuccess(user);
        } else {
          navigate(routes.login, { replace: true });
          showToast('success', t('auth.registerSuccess'));
        }
        return;
      }

      const session = await login({ identifier: values.get('identifier').trim(), password }, { signal: request.signal });
      if (request.signal.aborted) return;
      if (
        !session?.user
        || typeof session.accessToken !== 'string'
        || !session.accessToken
        || !Number.isFinite(session.expiresIn)
        || session.expiresIn <= 0
      ) {
        showToast('error', t('auth.requestError'));
        return;
      }
      setAuth(session.user, session.accessToken, session.expiresIn);
      navigate(canAccessDashboard(session.user.role) ? routes.dashboard : routes.home, { replace: true });
    } catch (error) {
      if (request.signal.aborted) return;
      const message = error?.code === 'ERR_BAD_OPTION_VALUE'
        ? 'configurationError'
        : errorKeys[error?.response?.status] || 'requestError';
      showToast('error', t(`auth.${message}`));
    } finally {
      pendingRequest.current = null;
      if (!request.signal.aborted) setSubmitting(false);
    }
  }

  return (
    <section aria-labelledby="auth-title" className={isRegister ? '@container' : undefined}>
      <Title id="auth-title" className={`font-serif font-bold tracking-tight ${isRegister ? 'text-3xl sm:text-4xl' : 'text-4xl sm:text-5xl'}`}>{title}</Title>
      {description && <p className={`${isRegister ? 'mt-2' : 'mt-3'} text-sm leading-relaxed ${mutedClass}`}>{description}</p>}

      <form className={isRegister ? 'mt-5 grid items-start gap-3 @xs:grid-cols-2' : 'mt-8 grid gap-5'} aria-busy={submitting} noValidate onSubmit={handleSubmit}>
        {isRegister && (
          <div className={`${labelClass} @xs:col-span-2`}>
            <label htmlFor="auth-full-name">{t('auth.fullName')}{requiredMark}</label>
            <Input id="auth-full-name" className={inputClass} name="fullName" autoComplete="name" maxLength={120} required {...inputProps('fullName')} />
            {renderFieldError('fullName')}
          </div>
        )}

        {isRegister && (
          <div className="grid items-start gap-3 @xs:col-span-2 @xs:grid-cols-2">
            <div className={labelClass}>
              <label htmlFor="auth-gender">{t('auth.gender')}</label>
              <select id="auth-gender" name="gender" autoComplete="sex" className={`${inputClass} w-full min-w-0 border text-base md:text-sm`} {...inputProps('gender')}>
                <option value="">{t('auth.genderOptions.empty')}</option>
                <option value="male">♂ {t('auth.genderOptions.male')}</option>
                <option value="female">♀ {t('auth.genderOptions.female')}</option>
                <option value="other">{t('auth.genderOptions.other')}</option>
              </select>
            </div>
            <div className={labelClass}>
              <label htmlFor="auth-dob">{t('auth.dob')}</label>
              <Input id="auth-dob" className={inputClass} name="dob" type="date" autoComplete="bday" max={getLatestBirthDate()} {...inputProps('dob')} />
              {renderFieldError('dob')}
            </div>
          </div>
        )}

        <div className={labelClass}>
          <label htmlFor="auth-identifier">{t(isRegister ? 'auth.email' : 'auth.identifier')}{isRegister && requiredMark}</label>
          <Input
            id="auth-identifier"
            className={inputClass}
            name={isRegister ? 'email' : 'identifier'}
            type={isRegister ? 'email' : 'text'}
            autoComplete="username"
            maxLength={254}
            required
            {...inputProps(isRegister ? 'email' : 'identifier')}
          />
          {renderFieldError(isRegister ? 'email' : 'identifier')}
        </div>

        {isRegister && (
          <div className={labelClass}>
            <label htmlFor="auth-phone">{t('auth.phone')}{requiredMark}</label>
            <Input id="auth-phone" className={inputClass} name="phone" type="tel" inputMode="numeric" autoComplete="tel" maxLength={40} required {...inputProps('phone')} />
            {renderFieldError('phone')}
          </div>
        )}

        {isRegister && (
          <div className={`${labelClass} @xs:col-span-2`}>
            <label htmlFor="auth-address">{t('auth.address')}</label>
            <Input id="auth-address" className={inputClass} name="address" autoComplete="street-address" maxLength={500} {...inputProps('address')} />
          </div>
        )}

        <div className={`${labelClass} @xs:col-span-2`}>
          <label htmlFor="auth-password">{t('auth.password')}{isRegister && requiredMark}</label>
          <div className="relative">
            <Input
              id="auth-password"
              className={`${inputClass} pr-12`}
              name="password"
              type={passwordType}
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              minLength={isRegister ? 8 : undefined}
              maxLength={128}
              required
              {...inputProps('password', passwordRequirements ? 'auth-password-requirements' : undefined)}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className={`absolute top-1/2 right-1 -translate-y-1/2 cursor-pointer ${isRegister ? 'size-9' : 'size-10'}`}
              aria-label={passwordToggleLabel}
              onClick={() => setShowPassword((visible) => !visible)}
            >
              <PasswordIcon aria-hidden="true" />
            </Button>
          </div>
          {passwordRequirements && (
            <ul id="auth-password-requirements" role="list" className="grid gap-x-3 gap-y-1 text-xs @xs:grid-cols-2">
              {Object.entries(passwordRequirements).map(([requirement, met]) => {
                const RequirementIcon = met ? Check : Circle;
                return (
                  <li key={requirement} className={`flex items-center gap-2 ${met ? 'text-emerald-700 dark:text-emerald-400' : mutedClass}`}>
                    <RequirementIcon aria-hidden="true" className="size-3.5 shrink-0" />
                    <span>{t(`auth.passwordRequirements.${requirement}`)}</span>
                    <span className="sr-only">{t(`auth.passwordRequirements.${met ? 'met' : 'unmet'}`)}</span>
                  </li>
                );
              })}
            </ul>
          )}
          {renderFieldError('password')}
          {strengthLevel && (
            <div className="grid gap-1.5">
              <div className={`flex justify-between gap-2 text-xs ${mutedClass}`}>
                <span>{t('auth.passwordStrength')}</span>
                <span>{t(`auth.${strengthLevel.label}`)}</span>
              </div>
              <div
                className="grid grid-cols-3 gap-1"
                role="meter"
                aria-label={t('auth.passwordStrength')}
                aria-valuemin={0}
                aria-valuemax={3}
                aria-valuenow={strength}
                aria-valuetext={t(`auth.${strengthLevel.label}`)}
              >
                {strengthLevels.map(({ label }, index) => (
                  <span key={label} aria-hidden="true" className={`h-1.5 rounded-full ${index < strength ? strengthLevel.color : 'bg-black/10 dark:bg-white/15'}`} />
                ))}
              </div>
            </div>
          )}
        </div>

        {isRegister && (
          <div className={`${labelClass} @xs:col-span-2`}>
            <label htmlFor="auth-confirm-password">{t('auth.confirmPassword')}{requiredMark}</label>
            <Input
              id="auth-confirm-password"
              className={inputClass}
              name="confirmPassword"
              type={passwordType}
              autoComplete="new-password"
              maxLength={128}
              required
              {...inputProps('confirmPassword')}
            />
            {renderFieldError('confirmPassword')}
          </div>
        )}

        <Button type="submit" disabled={submitting || !formValid} className={`${isRegister ? 'h-10 @xs:col-span-2' : 'h-12'} w-full cursor-pointer rounded-full bg-[#c23b0b] font-semibold text-white hover:bg-[#a9310a] disabled:opacity-40`}>
          {submitting ? t('auth.submitting') : title}
        </Button>
      </form>

      {!registration && (
        <p className={`${isRegister ? 'mt-4' : 'mt-6'} text-center text-sm ${mutedClass}`}>
          {t(`auth.${mode}.switchPrompt`)}{' '}
          <Link className="font-semibold text-[#ad3309] underline-offset-4 hover:underline dark:text-[#ff986d]" to={routes[otherMode]}>
            {t(`auth.${otherMode}.title`)}
          </Link>
        </p>
      )}
    </section>
  );
}
