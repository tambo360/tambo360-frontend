'use client'

import { useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import {
  FAQS,
  SUPPORT_EMAIL,
  SUPPORT_EMAIL_NOTE,
  SUPPORT_WHATSAPP,
  SUPPORT_WHATSAPP_DISPLAY,
  SUPPORT_WHATSAPP_NOTE,
  buildMailtoLink,
  buildWhatsappLink,
} from '@/lib/support'

export function useSoporte() {
  const { user } = useAuth()
  const [showSoporte, setShowSoporte] = useState(false)

  const toggleSoporte = () => setShowSoporte((prev) => !prev)

  const nombre = user?.nombre ?? ''
  const correo = user?.correo ?? ''

  // Ayuda al equipo de soporte a saber quién escribe.
  const firma = nombre ? `\n\n${nombre}${correo ? ` (${correo})` : ''}` : ''

  const emailLink = buildMailtoLink(
    SUPPORT_EMAIL,
    'Ayuda con Tambo360',
    `Hola, necesito ayuda con Tambo360.${firma}`
  )

  const whatsappLink = SUPPORT_WHATSAPP
    ? buildWhatsappLink(
        SUPPORT_WHATSAPP,
        `Hola, necesito ayuda con Tambo360.${nombre ? ` Soy ${nombre}.` : ''}`
      )
    : null

  const whatsappDisplay =
    SUPPORT_WHATSAPP_DISPLAY || (SUPPORT_WHATSAPP ? `+${SUPPORT_WHATSAPP}` : '')

  return {
    showSoporte,
    toggleSoporte,
    supportEmail: SUPPORT_EMAIL,
    emailNote: SUPPORT_EMAIL_NOTE,
    emailLink,
    whatsappLink,
    whatsappDisplay,
    whatsappNote: SUPPORT_WHATSAPP_NOTE,
    faqs: FAQS,
  }
}
