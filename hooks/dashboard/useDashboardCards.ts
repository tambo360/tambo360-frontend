import { AxiosError } from 'axios'
import { MesActualData } from '@/types/dashboard'

interface UseDashboardCardsParams {
  data?: MesActualData
  isPending: boolean
  error?: AxiosError<{ message: string }> | null
}

interface CardProps {
  value?: string | number | null
  trend: { value: number; isPositive: boolean } | null
  description?: string
  note?: string
}

const MESES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
]

// Dado el mes del precio (1-12), devuelve el nombre del mes anterior
const mesAnteriorDe = (mes: number) => MESES[(mes + 10) % 12]

// goodWhenUp = true  -> subir es bueno (verde): litros, precio
// goodWhenUp = false -> subir es malo (rojo): mermas, costos
const buildTrend = (
  variacion: number | null | undefined,
  goodWhenUp: boolean
) => {
  if (variacion == null) return null
  return {
    value: variacion,
    isPositive: goodWhenUp ? variacion >= 0 : variacion <= 0,
  }
}

export function useDashboardCards({
  data,
  isPending,
  error,
}: UseDashboardCardsParams) {
  const actual = data?.actual
  const variaciones = data?.variaciones
  const mesPrevio = data?.mesPrevio

  const isError = !!error
  const comparacion = mesPrevio ? `vs ${mesPrevio}` : undefined

  // Mensaje real del backend (400: sin precio por litro, 503: sin precio nacional)
  const errorMessage = error?.response?.data?.message

  // Nota cuando la tarjeta tiene valor pero no hay mes anterior para comparar
  const notaSinComparacion = (hasTrend: boolean) => {
    if (isPending || isError || !actual || hasTrend) return undefined
    return mesPrevio
      ? `Sin datos de ${mesPrevio} para comparar`
      : 'Sin datos del mes anterior para comparar'
  }

  // Nota cuando no hay valor que mostrar
  const notaSinValor = !isPending
    ? isError
      ? 'No se pudo cargar'
      : !actual
        ? 'Sin registros este mes'
        : undefined
    : undefined

  const buildCard = (
    value: number | undefined,
    variacion: number | null | undefined,
    goodWhenUp: boolean
  ): CardProps => {
    const trend = buildTrend(variacion, goodWhenUp)
    return {
      value,
      trend,
      description: comparacion,
      note: notaSinValor ?? notaSinComparacion(!!trend),
    }
  }

  const litros = buildCard(actual?.litros, variaciones?.litros, true)
  const mermas = buildCard(actual?.mermas, variaciones?.mermas, false)
  const costos = buildCard(actual?.costos, variaciones?.costos, false)

  // Litros libres: el backend NO manda variación para este campo
  const litrosLibresValor = actual?.litrosLibres
  const litrosLibres: CardProps = {
    value: litrosLibresValor != null ? Math.round(litrosLibresValor) : '—',
    trend: null,
    note:
      !isPending && litrosLibresValor == null
        ? isError
          ? 'No se pudo cargar'
          : !actual
            ? 'Se calcula al registrar producción'
            : 'No se pudo calcular los litros libres'
        : undefined,
  }

  // Precio de mercado (ARS/L): es un precio nacional con su propio mes
  // (puede ser distinto al mes del tambo), así que se compara contra el mes
  // anterior al del precio y no contra `mesPrevio`.
  const precio = actual?.precioMercado
  const precioTrend = buildTrend(variaciones?.precioMercado, true)
  const mesAnteriorPrecio = precio ? mesAnteriorDe(precio.mes) : undefined

  const precioMercado: CardProps = {
    value: precio ? precio.precio.toFixed(2) : '—',
    trend: precioTrend,
    description: mesAnteriorPrecio ? `vs ${mesAnteriorPrecio}` : undefined,
    note: isPending
      ? undefined
      : precio == null
        ? isError
          ? 'No se pudo obtener el precio de mercado'
          : !actual
            ? 'Disponible cuando haya datos del mes'
            : 'No se pudo obtener el precio de mercado'
        : !precioTrend && mesAnteriorPrecio
          ? `Sin precio de ${mesAnteriorPrecio} para comparar`
          : undefined,
  }

  return {
    isError,
    errorMessage,
    cards: { litros, mermas, costos, litrosLibres, precioMercado },
  }
}
