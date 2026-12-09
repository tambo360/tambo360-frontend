import { Lote } from '@/types/batch'
import { TipoMerma } from '@/types/enums'
import z from 'zod'

export const TIPO_MERMA_LABELS = {
  [TipoMerma.MASTITIS]: 'Mastitis',
  [TipoMerma.ESTRES_CALORICO]: 'Estrés Calórico',
  [TipoMerma.DERRAME_EN_ORDENE]: 'Derrame en ordeñe',
  [TipoMerma.FALLA_EQUIPO]: 'Falla de Equipo',
  [TipoMerma.RECHAZO_ANTIBIOTICOS]: 'Rechazo por Antibióticos',
  [TipoMerma.ACIDOSIS_RUMINAL]: 'Acidosis Ruminal',
  [TipoMerma.PERDIDA_EN_TRANSPORTE]: 'Perdida en Transporte',
  [TipoMerma.VENCIMIENTO_PRODUCTO]: 'Vencimiento de Producto',
  [TipoMerma.DANO_POR_MANIPULACION]: 'Daño por Manipulación',
  [TipoMerma.DISCREPANCIA_INVENTARIO]: 'Discrepancia de Inventario',
  [TipoMerma.MERMA_DESCONOCIDA]: 'Merma Desconocida',
  [TipoMerma.OTRO]: 'Otro',
}

/* ─── Fecha de la merma ───
   El input date trabaja en `YYYY-MM-DD`; el backend recibe `DD/MM/YYYY` y
   devuelve `fechaCreacion` en ISO. Solo se permite hoy y los 7 días previos. */
export const MERMA_DIAS_ATRAS = 7

const pad2 = (n: number) => String(n).padStart(2, '0')

const toInputDate = (d: Date) =>
  `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`

/** Límites `min`/`max` (YYYY-MM-DD, hora local) para el input de fecha. */
export function getFechaMermaLimites() {
  const hoy = new Date()
  const min = new Date()
  min.setDate(min.getDate() - MERMA_DIAS_ATRAS)
  return { min: toInputDate(min), max: toInputDate(hoy) }
}

/** `YYYY-MM-DD` → `DD/MM/YYYY` */
export const toApiFecha = (inputDate: string) => {
  const [y, m, d] = inputDate.split('-')
  return `${d}/${m}/${y}`
}

/** `DD/MM/YYYY` → ISO (mediodía local, evita corrimientos de zona horaria) */
export const apiFechaToIso = (apiFecha: string) => {
  const [d, m, y] = apiFecha.split('/').map(Number)
  return new Date(y, m - 1, d, 12, 0, 0).toISOString()
}

const esFechaPermitida = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const { min, max } = getFechaMermaLimites()
  return value >= min && value <= max
}

export const DecreaseSchema = z.object({
  // Opcional: solo se envía al crear. Entra como YYYY-MM-DD y sale DD/MM/YYYY.
  fecha: z
    .string()
    .optional()
    .refine(
      (value) => !value || esFechaPermitida(value),
      'Solo se permite hoy o hasta 7 días atrás'
    )
    .transform((value) => (value ? toApiFecha(value) : undefined))
    .optional(),
  tipo: z
    .enum(TipoMerma)
    .optional()
    .refine((value) => value !== undefined, 'Tipo es requerido'),
  observacion: z
    .string()
    .max(100, 'La observación no puede tener mas de 100 caracteres')
    .optional(),
  cantidad: z
    .string()
    .min(1, 'Cantidad de Merma es requerida')
    .refine((value) => !isNaN(Number(value)), 'Cantidad no valida')
    .transform((value) => Number(value)),
})

export type DecreaseData = z.infer<typeof DecreaseSchema>

export type DecreaseWithLote = DecreaseData & {
  idLote: string
}

export type OfflineDecreaseCreate = DecreaseWithLote & {
  idMerma: string
  fechaCreacion: string
}

export interface Merma {
  idMerma: string
  tipo: TipoMerma
  observacion?: string
  cantidad: number
  fechaCreacion: string

  idLote: string
  lote?: Lote
}
