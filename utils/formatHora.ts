const horaArgentina = new Intl.DateTimeFormat('es-AR', {
  timeZone: 'America/Argentina/Buenos_Aires',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

export const formatHora = (fecha?: string | null): string => {
  if (!fecha || !fecha.includes('T')) return '—'

  // Si llega sin zona horaria, se interpreta como UTC
  const tieneZona = /(Z|[+-]\d{2}:?\d{2})$/.test(fecha)
  const date = new Date(tieneZona ? fecha : `${fecha}Z`)

  return Number.isNaN(date.getTime()) ? '—' : horaArgentina.format(date)
}
