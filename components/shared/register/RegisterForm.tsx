'use client'

import { ArrowRight, EyeOff, EyeIcon } from 'lucide-react'
import { useRegister } from '@/hooks/auth/useRegister'
import { Button } from '@/components/ui/button'
import { zodResolver } from '@hookform/resolvers/zod'
import { Label } from '@/components/ui/label'
import { RegisterSchema } from '@/types/register'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { useState, useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useErrorMessage } from '@/hooks/useErrorMessage'
import { CardContent } from '@/components/ui/card'
import { useResendEmail } from '@/hooks/auth/useResendEmail'
import Link from 'next/link'
import TermsDialog from '@/components/shared/register/TermsDialog'
import { allowOnlyLettersKeyDown, sanitizeLettersOnly } from '@/lib/utils'

function extractApiErrors(errors: unknown): string[] {
  if (!errors) return []
  if (typeof errors === 'string') return [errors]
  if (Array.isArray(errors)) return errors.flatMap(extractApiErrors)
  if (typeof errors === 'object') {
    const { message } = errors as { message?: unknown }
    if (typeof message === 'string') return [message]
    return Object.values(errors).flatMap(extractApiErrors)
  }
  return []
}

const RegisterForm = () => {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const { mutateAsync, isPending, error: apiError } = useRegister()
  const { showErrorMessage } = useErrorMessage()
  const [isResending, setIsResending] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(0)
  const [email, setEmail] = useState('')
  const [step, setStep] = useState(1)

  const { mutateAsync: mutateAsyncResend, isPending: isResendingEmail } =
    useResendEmail()

  useEffect(() => {
    if (step === 2) setSecondsLeft(180)
  }, [step])

  useEffect(() => {
    if (secondsLeft <= 0) return
    const timer = setInterval(
      () => setSecondsLeft((s) => Math.max(0, s - 1)),
      1000
    )
    return () => clearInterval(timer)
  }, [secondsLeft])

  const handleNextStep = () => setStep((prev) => prev + 1)
  const handleAddEmail = (email: string) => setEmail(email)

  async function handleResend() {
    try {
      setIsResending(true)
      await mutateAsyncResend(email)
      setSecondsLeft(180)
    } catch (e) {
      console.warn(e)
    } finally {
      setIsResending(false)
    }
  }

  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors, submitCount, isValid },
  } = useForm({
    defaultValues: {
      correo: '',
      nombre: '',
      contraseña: '',
      confirmarContraseña: '',
      aceptaTerminos: false,
    },
    resolver: zodResolver(RegisterSchema),
    mode: 'onChange',
  })

  useEffect(() => {
    if (submitCount > 0 && Object.keys(errors).length > 0) {
      showErrorMessage()
    }
  }, [submitCount, errors, showErrorMessage])

  useEffect(() => {
    if (apiError) {
      const data = apiError.response?.data
      const messages = extractApiErrors(data?.errors)
      showErrorMessage(
        messages.length
          ? messages.join('. ')
          : data?.message || 'Ocurrió un error en el servidor'
      )
    }
  }, [apiError, showErrorMessage])

  const onSubmit = handleSubmit(async ({ aceptaTerminos: _, ...data }) => {
    try {
      await mutateAsync(data)
      handleAddEmail(data.correo)
      handleNextStep()
    } catch (err) {
      console.warn('Error al registrarse:', err)
    }
  })

  const nombreField = register('nombre')

  return (
    <CardContent className="flex flex-col px-0">
      {step === 1 ? (
        <form
          onSubmit={onSubmit}
          className="flex flex-col gap-4 py-5"
          noValidate
          data-testid="register-form"
        >
          <div className="space-y-3">
            {/* Logo */}
            <div className="flex items-center justify-center py-3">
              <img
                src="/logos/tambo-logo-360.png"
                alt="logo"
                className="h-12"
              />
            </div>

            {/* Título */}
            <div className="space-y-1 text-center">
              <h1
                className="text-2xl font-bold tracking-tight text-[#0B1001]"
                data-testid="register-title"
              >
                Crear cuenta
              </h1>
              <p className="text-xs text-[#626059]">
                Comencemos con el proceso de registro para tu establecimiento
                lácteo
              </p>
            </div>

            {/* Nombre */}
            <div className="space-y-1.5 text-left">
              <Label
                className={`text-sm font-bold ${
                  submitCount > 0 && errors.nombre
                    ? 'text-[#B91C1C]'
                    : 'text-[#0B1001]'
                }`}
              >
                Nombre*
              </Label>
              <Input
                placeholder="Ingresá tu nombre y apellido"
                {...nombreField}
                maxLength={50}
                inputMode="text"
                autoComplete="name"
                onKeyDown={(e) => {
                  if (e.key === ' ') {
                    e.preventDefault()
                    return
                  }
                  allowOnlyLettersKeyDown(e)
                }}
                onChange={(e) => {
                  e.target.value = sanitizeLettersOnly(e.target.value).replace(
                    /\s/g,
                    ''
                  )
                  nombreField.onChange(e)
                }}
                onPaste={(e) => {
                  e.preventDefault()
                  const clean = sanitizeLettersOnly(
                    e.clipboardData.getData('text')
                  ).replace(/\s/g, '')
                  setValue('nombre', clean.slice(0, 50), {
                    shouldValidate: true,
                    shouldDirty: true,
                  })
                }}
                className={`h-11 ${
                  submitCount > 0 && errors.nombre
                    ? 'border-[#F87171] bg-[#FCE8E5]/30'
                    : 'border-[#D1CFCA] bg-[#F9F9F7]'
                }`}
                disabled={isPending || isResendingEmail}
                data-testid="full-name-input"
              />
              {!(submitCount > 0 && errors.nombre) && (
                <p className="text-[12px] text-[#626059]">
                  Requisitos: Debe ser mínimo de 3 caracteres.
                </p>
              )}
              {submitCount > 0 && errors.nombre && (
                <p className="text-xs font-medium text-[#B91C1C]">
                  {errors.nombre.message}
                </p>
              )}
            </div>

            {/* Correo */}
            <div className="space-y-1.5 text-left">
              <Label
                className={`text-sm font-bold ${
                  submitCount > 0 && errors.correo
                    ? 'text-[#B91C1C]'
                    : 'text-[#0B1001]'
                }`}
              >
                Correo electrónico*
              </Label>
              <Input
                placeholder="Ingresá tu correo electrónico"
                {...register('correo')}
                className={`h-11 ${
                  submitCount > 0 && errors.correo
                    ? 'border-[#F87171] bg-[#FCE8E5]/30'
                    : 'border-[#D1CFCA] bg-[#F9F9F7]'
                }`}
                disabled={isPending || isResendingEmail}
                data-testid="email-input"
              />
              {!(submitCount > 0 && errors.correo) && (
                <p className="text-[12px] text-[#626059]">
                  Formato válido: nombre@dominio.com
                </p>
              )}
              {submitCount > 0 && errors.correo && (
                <p className="text-xs font-medium text-[#B91C1C]">
                  {errors.correo.message}
                </p>
              )}
            </div>

            {/* Contraseña */}
            <div className="space-y-1.5 text-left">
              <Label
                className={`text-sm font-bold ${
                  submitCount > 0 && errors.contraseña
                    ? 'text-[#B91C1C]'
                    : 'text-[#0B1001]'
                }`}
              >
                Contraseña*
              </Label>
              <div className="relative">
                <Input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••••••"
                  {...register('contraseña')}
                  onKeyDown={(e) => {
                    if (e.key === ' ') e.preventDefault()
                  }}
                  onPaste={(e) => {
                    e.preventDefault()
                    const clean = e.clipboardData
                      .getData('text')
                      .replace(/\s/g, '')
                    setValue('contraseña', clean.slice(0, 50), {
                      shouldValidate: true,
                      shouldDirty: true,
                    })
                  }}
                  maxLength={50}
                  className={`h-11 ${
                    submitCount > 0 && errors.contraseña
                      ? 'border-[#F87171] bg-[#FCE8E5]/30'
                      : 'border-[#D1CFCA] bg-[#F9F9F7]'
                  }`}
                  disabled={isPending || isResendingEmail}
                  data-testid="password-input"
                />
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#626059] hover:bg-transparent h-auto p-0"
                  data-testid="toggle-password-visibility"
                >
                  {showPassword ? (
                    <EyeIcon className="size-5" />
                  ) : (
                    <EyeOff className="size-5" />
                  )}
                </Button>
              </div>
              {!(submitCount > 0 && errors.contraseña) && (
                <p className="text-[12px] text-[#626059]">
                  Requisitos: minimo 8 caracteres, mayúscula, minúscula, un
                  numero y un carácter especial.
                </p>
              )}
              {submitCount > 0 && errors.contraseña && (
                <p className="text-xs font-medium text-[#B91C1C]">
                  {errors.contraseña.message}
                </p>
              )}
            </div>

            {/* Confirmar contraseña */}
            <div className="space-y-1.5 text-left">
              <Label
                className={`text-sm font-bold ${
                  submitCount > 0 && errors.confirmarContraseña
                    ? 'text-[#B91C1C]'
                    : 'text-[#0B1001]'
                }`}
              >
                Confirmar contraseña*
              </Label>
              <div className="relative">
                <Input
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="••••••••••••"
                  {...register('confirmarContraseña')}
                  onKeyDown={(e) => {
                    if (e.key === ' ') e.preventDefault()
                  }}
                  onPaste={(e) => {
                    e.preventDefault()
                    const clean = e.clipboardData
                      .getData('text')
                      .replace(/\s/g, '')
                    setValue('confirmarContraseña', clean.slice(0, 50), {
                      shouldValidate: true,
                      shouldDirty: true,
                    })
                  }}
                  maxLength={50}
                  className={`h-11 ${
                    submitCount > 0 && errors.confirmarContraseña
                      ? 'border-[#F87171] bg-[#FCE8E5]/30'
                      : 'border-[#D1CFCA] bg-[#F9F9F7]'
                  }`}
                  disabled={isPending || isResendingEmail}
                  data-testid="confirm-password-input"
                />
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#626059] hover:bg-transparent h-auto p-0"
                  data-testid="toggle-confirm-password-visibility"
                >
                  {showConfirmPassword ? (
                    <EyeIcon className="size-5" />
                  ) : (
                    <EyeOff className="size-5" />
                  )}
                </Button>
              </div>
              {!(submitCount > 0 && errors.confirmarContraseña) && (
                <p className="text-[12px] text-[#626059]">
                  La contraseña debe ser igual a la nueva contraseña,
                  verifíquela para registrarse.
                </p>
              )}
              {submitCount > 0 && errors.confirmarContraseña && (
                <p className="text-xs font-medium text-[#B91C1C]">
                  {errors.confirmarContraseña.message}
                </p>
              )}
            </div>

            {/* Términos y Condiciones */}
            <div className="flex items-center gap-2 pt-1">
              <Controller
                name="aceptaTerminos"
                control={control}
                render={({ field }) => (
                  <Checkbox
                    id="aceptaTerminos"
                    ref={field.ref}
                    name={field.name}
                    checked={field.value}
                    onCheckedChange={(checked) =>
                      field.onChange(checked === true)
                    }
                    onBlur={field.onBlur}
                    disabled={isPending || isResendingEmail}
                    aria-required
                    aria-label="Acepto los Términos y Condiciones"
                    className="border-[#D1CFCA] bg-[#F9F9F7] data-[state=checked]:border-[#0B1001] data-[state=checked]:bg-[#0B1001] data-[state=checked]:text-[#FFFBF1]"
                    data-testid="terms-checkbox"
                  />
                )}
              />
              <TermsDialog>
                <button
                  type="button"
                  className="cursor-pointer rounded-xs text-left text-sm leading-none text-[#0B1001] underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                  data-testid="terms-trigger"
                >
                  Acepto los Términos y Condiciones*
                </button>
              </TermsDialog>
            </div>
          </div>

          {/* Botón + Link */}
          <div className="pt-1">
            <Button
              type="submit"
              className="w-full h-12 rounded-lg text-base font-medium transition-all bg-[#0B1001] hover:bg-[#2F3427] text-[#FFFBF1] flex items-center justify-center gap-2"
              disabled={isPending || isResendingEmail || !isValid}
              data-testid="register-submit-button"
            >
              {isPending || isResendingEmail ? 'Cargando...' : 'Siguiente'}
              <ArrowRight className="size-5" />
            </Button>
            <div className="text-center py-6 border-t border-[#F2F1EC]">
              <p className="text-sm text-[#626059]">
                ¿Ya tenés una cuenta?{' '}
                <Link
                  href="/iniciar-sesion"
                  data-testid="login-link"
                  className="font-bold text-[#0B1001] hover:underline"
                >
                  Iniciá sesión
                </Link>
              </p>
            </div>
          </div>
        </form>
      ) : (
        <section
          className="flex flex-1 flex-col items-center justify-center gap-6 py-5"
          data-testid="verify-email-step"
        >
          <div className="flex items-center justify-center md:py-7 sm:py-4 py-2">
            <img
              src="/logos/tambo-logo-360.png"
              alt="logo"
              className="h-10.75"
            />
          </div>
          <h2 className="text-4xl font-bold tracking-tight text-[#0B1001]">
            Revisá tu email
          </h2>
          <p className="text-sm text-center text-[#626059]">
            Enviamos un enlace de activación a{' '}
            <span className="underline">{email}</span>. Haga clic en el enlace
            para activar su cuenta y comenzar a usar Tambo360
          </p>
          <div className="w-full space-y-4 pb-7">
            <Button
              className="w-full h-14 bg-[#0B1001] hover:bg-[#2F3427] text-[#FFFBF1]"
              onClick={handleResend}
              disabled={
                secondsLeft > 0 || isResending || isPending || isResendingEmail
              }
              data-testid="resend-email-button"
            >
              {isResending
                ? 'Enviando...'
                : secondsLeft > 0
                  ? `Reenviar email (${Math.floor(secondsLeft / 60)}:${(secondsLeft % 60).toString().padStart(2, '0')})`
                  : 'Reenviar email'}
            </Button>
            <Button
              className="w-full h-14 bg-[#0B1001] hover:bg-[#2F3427] text-[#FFFBF1]"
              onClick={() => setStep(1)}
              data-testid="change-email-button"
            >
              Cambiar email
            </Button>
          </div>
        </section>
      )}
    </CardContent>
  )
}

export default RegisterForm
