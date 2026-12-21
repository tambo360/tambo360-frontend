import { Lote } from '@/types/batch'
import { RolEstablecimiento, TipoOrdenie, VentaLeche } from '@/types/enums'
import { Organizacion, OrganizacionUsuario } from '@/types/organization'
import z from 'zod'

// ─── Constantes ────────────────────────────────

// Mismo rango que permite el onboarding (1 a 4 ordeñes por día)
export const ORDENIES_POR_DIA_MIN = 1
export const ORDENIES_POR_DIA_MAX = 4

// ─── Schemas ───────────────────────────────────

export const EstablishmentSchema = z.object({
  nombre: z
    .string()
    .min(5, 'El nombre del establecimiento debe tener al menos 5 caracteres')
    .max(
      100,
      'El nombre del establecimiento no puede tener más de 100 caracteres'
    ),
})

export const UpdateEstablishmentSchema = z.object({
  nombre: z
    .string()
    .min(5, 'El nombre del establecimiento debe tener al menos 5 caracteres')
    .max(
      100,
      'El nombre del establecimiento no puede tener más de 100 caracteres'
    ),
})

export const establishmentFormSchema = z.object({
  nombre: z
    .string()
    .min(5, 'El nombre del establecimiento debe tener al menos 5 caracteres')
    .max(
      50,
      'El nombre del establecimiento no puede tener más de 50 caracteres'
    ),
  // cuencaLechera: z.string().min(1, 'La cuenca lechera es requerida'),
  tipoOrdenie: z.string().min(1, 'El tipo de ordeñe es requerido'),
  ordenie_dia: z
    .number('Los ordeñes por día deben ser un número')
    .int('Debe ser un número entero')
    .min(ORDENIES_POR_DIA_MIN, 'Mínimo 1 ordeñe por día')
    .max(ORDENIES_POR_DIA_MAX, 'Máximo 4 ordeñes por día'),
  promLitros: z
    .number('El promedio de litros debe ser un número')
    .positive('El promedio de litros debe ser mayor que 0'),
  precioLitro: z
    .number('El precio de venta de la leche debe ser un número')
    .min(0, 'El precio no puede ser negativo')
    .optional(),
  provincia: z.string().min(1, 'La provincia es requerida'),
  localidad: z.string().min(1, 'La localidad es requerida'),
})

// ─── Tipos derivados de los schemas ────────────

export type EstablishmentName = z.infer<typeof UpdateEstablishmentSchema>
export type EstablishmentData = z.infer<typeof EstablishmentSchema> & {
  organizacionId: string
}
export type EstablishmentFormData = z.infer<typeof establishmentFormSchema>

// ─── Payload del PATCH /conf/establecimiento ───

export interface UpdateEstablishmentPayload {
  idEst: string
  nombre: string
  tipo_ordenie: string
  ordenie_dia: number
  promLitros: number
  precioLitro?: number
  ubicacion: {
    provincia: string
    localidad: string
  }
}

// ─── Modelos ───────────────────────────────────

export interface Establecimiento {
  idEstablecimiento: string
  nombre: string
  localidad?: string
  provincia?: string
  fechaCreacion: Date
  idOrganizacion: string
  organizacion?: Organizacion
  loteProducciones?: Lote[]
  establecimientoOrganizacionUsuarios?: Establecimiento_OrganiacionUsuario[]
  configuracions?: Configuracion[]
  cuestionarioCompletado?: boolean
  establecimientoRazas?: EstablecimientoRaza[]
}

export interface Establecimiento_OrganiacionUsuario {
  idEstablecimientoOrganizacionUsuario: string
  idEstablecimiento: string
  establecimiento?: Establecimiento
  idOrganizacionUsuario: string
  organizacionUsuario?: OrganizacionUsuario
  rol: RolEstablecimiento
  estado: boolean
  fechaCreacion: Date
}

export interface Configuracion {
  idConfiguracion: string
  idEstablecimiento: string
  establecimiento?: Establecimiento
  cantVacas?: number
  cantOrdenies?: number
  promLitros?: number
  precioLitro?: number
  tipoOrdenie?: TipoOrdenie
  ventaLeche?: VentaLeche
  empleados?: boolean
  cantEmpleados?: number
  modificadoEn?: Date
}

export interface EstablecimientoRaza {
  idEstablecimientoRaza: string
  idEstablecimiento: string
  establecimiento?: Establecimiento
  idRaza: string
  raza?: Raza
}

export interface Raza {
  idRaza: string
  nombre: string
  establecimientoRazas?: EstablecimientoRaza[]
}
