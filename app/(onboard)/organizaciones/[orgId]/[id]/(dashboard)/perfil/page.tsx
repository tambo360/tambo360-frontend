'use client'

import type { ReactNode } from 'react'
import {
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Loader2,
  LogOut,
  Mail,
  MessageCircle,
  User,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { usePerfil } from '@/hooks/profile/usePerfil'
import { useSoporte } from '@/hooks/profile/useSoporte'

interface PerfilRowProps {
  icon: ReactNode
  label: string
  onClick?: () => void
  disabled?: boolean
  expanded?: boolean
  testId: string
  variant?: 'default' | 'danger'
  showChevron?: boolean
}

function PerfilRow({
  icon,
  label,
  onClick,
  disabled,
  expanded,
  testId,
  variant = 'default',
  showChevron = true,
}: PerfilRowProps) {
  const isDanger = variant === 'danger'

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-expanded={expanded}
      data-test-id={testId}
      className={`flex w-full items-center gap-3 rounded-lg p-2 text-left text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
        isDanger
          ? 'border border-red-100 bg-red-50 font-bold text-red-600 hover:bg-red-100'
          : 'bg-[#F1F5F9] text-gray-600 hover:bg-gray-200/70'
      }`}
    >
      <span
        className={`flex size-9 shrink-0 items-center justify-center rounded-md ${
          isDanger ? 'bg-red-100 text-red-600' : 'bg-slate-200/70 text-gray-500'
        }`}
      >
        {icon}
      </span>
      <span className="grow">{label}</span>
      {showChevron && (
        <ChevronRight
          className={`size-5 shrink-0 text-gray-400 transition-transform ${
            expanded ? 'rotate-90' : ''
          }`}
        />
      )}
    </button>
  )
}

interface ContactCardProps {
  href: string
  icon: ReactNode
  title: string
  value: string
  note?: string
  external?: boolean
  testId: string
}

function ContactCard({
  href,
  icon,
  title,
  value,
  note,
  external,
  testId,
}: ContactCardProps) {
  return (
    <a
      href={href}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      data-test-id={testId}
      className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition-colors hover:bg-gray-50"
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#D7ECAF] text-[#669213]">
        {icon}
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="text-sm font-bold text-gray-900">{title}</span>
        <span className="wrap-break-word text-sm text-gray-700">{value}</span>
        {note && <span className="text-xs text-gray-400">{note}</span>}
      </span>
    </a>
  )
}

export default function PerfilPage() {
  const {
    nombre,
    inicial,
    establecimiento,
    verificado,
    showDatos,
    toggleDatos,
    logout,
    register,
    errors,
    onSubmit,
    isPending,
    hasChanges,
    correoCambio,
    notice,
  } = usePerfil()

  const {
    showSoporte,
    toggleSoporte,
    supportEmail,
    emailNote,
    emailLink,
    whatsappLink,
    whatsappDisplay,
    whatsappNote,
    faqs,
  } = useSoporte()

  return (
    <section className="mx-auto flex w-full max-w-xl flex-col items-center gap-6 py-4 sm:py-10">
      <div
        aria-hidden
        className="flex size-20 items-center justify-center rounded-full bg-[#D7ECAF] text-3xl font-semibold text-[#669213] sm:size-24 sm:text-4xl"
      >
        {inicial}
      </div>

      <div className="text-center">
        <h1 className="wrap-break-word text-2xl font-bold text-gray-900 sm:text-3xl">
          {nombre}
        </h1>
        <p className="mt-1 text-sm text-gray-500 sm:text-base">
          {establecimiento}
        </p>
      </div>

      <div className="flex w-full flex-col gap-2 rounded-xl bg-white p-3 shadow-sm">
        <PerfilRow
          icon={<User className="size-4" />}
          label="Datos personales"
          onClick={toggleDatos}
          expanded={showDatos}
          testId="perfil-datos-personales"
        />

        {showDatos && (
          <form
            onSubmit={onSubmit}
            noValidate
            className="flex flex-col gap-4 rounded-lg border border-gray-100 px-4 py-4"
          >
            {!verificado && (
              <p
                role="status"
                className="rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-800"
              >
                Tu correo está pendiente de verificación. Revisa tu bandeja de
                entrada y confirma con el link que te enviamos.
              </p>
            )}

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="perfil-nombre" className="text-sm text-gray-600">
                Nombre
              </Label>
              <Input
                id="perfil-nombre"
                autoComplete="name"
                disabled={isPending}
                {...register('nombre')}
              />
              {errors.nombre && (
                <small className="text-red-700">{errors.nombre.message}</small>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="perfil-correo" className="text-sm text-gray-600">
                Correo
              </Label>
              <Input
                id="perfil-correo"
                type="email"
                autoComplete="email"
                disabled={isPending}
                {...register('correo')}
              />
              {errors.correo && (
                <small className="text-red-700">{errors.correo.message}</small>
              )}
            </div>

            {correoCambio && (
              <div className="flex flex-col gap-1.5">
                <Label
                  htmlFor="perfil-contrasena"
                  className="text-sm text-gray-600"
                >
                  Contraseña actual
                </Label>
                <Input
                  id="perfil-contrasena"
                  type="password"
                  autoComplete="current-password"
                  disabled={isPending}
                  {...register('contraseñaActual')}
                />
                <small className="text-gray-500">
                  La necesitamos para confirmar el cambio de correo. Te
                  enviaremos un link de verificación al correo nuevo.
                </small>
                {errors.contraseñaActual && (
                  <small className="text-red-700">
                    {errors.contraseñaActual.message}
                  </small>
                )}
              </div>
            )}

            {errors.root?.serverError && (
              <small role="alert" className="text-red-700">
                {errors.root.serverError.message}
              </small>
            )}

            {notice && (
              <p
                role="status"
                className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-800"
              >
                {notice}
              </p>
            )}

            <Button
              type="submit"
              disabled={isPending || !hasChanges}
              data-test-id="perfil-guardar"
              className="h-11 w-full bg-[#659711] font-semibold text-white hover:bg-[#537d0d]"
            >
              {isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                'Guardar cambios'
              )}
            </Button>
          </form>
        )}

        <PerfilRow
          icon={<CircleHelp className="size-4" />}
          label="Ayuda y soporte"
          onClick={toggleSoporte}
          expanded={showSoporte}
          testId="perfil-ayuda-soporte"
        />
      </div>

      {showSoporte && (
        <div className="flex w-full flex-col gap-8">
          <section
            aria-labelledby="perfil-faq-titulo"
            className="flex w-full flex-col gap-2"
          >
            <h2
              id="perfil-faq-titulo"
              className="text-base font-bold text-gray-900"
            >
              Preguntas frecuentes
            </h2>

            {faqs.length === 0 ? (
              <p className="text-sm text-gray-500">
                Pronto vas a encontrar aquí las preguntas frecuentes.
              </p>
            ) : (
              <div className="divide-y divide-gray-200">
                {faqs.map((faq) => (
                  <details key={faq.id} className="group py-3">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-medium text-gray-800 [&::-webkit-details-marker]:hidden">
                      {faq.pregunta}
                      <ChevronDown className="size-4 shrink-0 text-gray-400 transition-transform group-open:rotate-180" />
                    </summary>
                    <p className="mt-2 text-sm text-gray-500">
                      {faq.respuesta}
                    </p>
                  </details>
                ))}
              </div>
            )}
          </section>

          <section
            aria-labelledby="perfil-contacto-titulo"
            className="flex w-full flex-col gap-3"
          >
            <h2
              id="perfil-contacto-titulo"
              className="text-base font-bold text-gray-900"
            >
              Contactanos
            </h2>

            <ContactCard
              href={emailLink}
              icon={<Mail className="size-5" />}
              title="Correo"
              value={supportEmail}
              note={emailNote}
              testId="perfil-soporte-correo"
            />

            {whatsappLink && (
              <ContactCard
                href={whatsappLink}
                external
                icon={<MessageCircle className="size-5" />}
                title="WhatsApp"
                value={whatsappDisplay}
                note={whatsappNote}
                testId="perfil-soporte-whatsapp"
              />
            )}
          </section>
        </div>
      )}

      <div className="w-full">
        <PerfilRow
          icon={<LogOut className="size-4" />}
          label="Cerrar sesión"
          onClick={logout}
          variant="danger"
          showChevron={false}
          testId="perfil-cerrar-sesion"
        />
      </div>
    </section>
  )
}
