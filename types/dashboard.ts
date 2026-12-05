export interface GraphParams {
  producto: 'quesos' | 'leches'
  metrica: 'cantidad' | 'mermas' | 'costos'
}

export interface FreeLiters {
  periodo: {
    fechaDesde: string
    fechaHasta: string
  }
  litrosProducidos: number
  precioLitro: number
  costosGenerales: number
  litrosLibres: number
}

export interface MarketPrice {
  precioLitro: number
  mes: number
  anio: number
  variacion: number | null // AGREGADO: Para las flechitas de subió/bajó
  ultimaConsulta: string
}

export type GeneralCostsPeriod = '7dias' | '1mes' | '6meses'

// Una fila por día (7dias) o por mes (1mes, 6meses).
// Además de los campos fijos, trae una propiedad por cada categoría
// listada en `categorias` (ej. alquiler, sueldos), por eso el index signature.
export interface GeneralCostsChartRow {
  periodo: string
  clave: string
  anio: number
  total: number
  [categoria: string]: string | number
}

export interface GeneralCostsChart {
  periodo: GeneralCostsPeriod
  fechaInicio: string
  fechaFin: string
  categorias: string[]
  datos: GeneralCostsChartRow[]
}

// ---------- NUEVO: endpoint GET /dashboard/mes-actual ----------

export interface MesActualPrecioMercado {
  precio: number
  mes: number
  anio: number
}

export interface MesActualActual {
  litros: number
  mermas: number
  costos: number
  litrosLibres: number | null
  precioMercado: MesActualPrecioMercado | null
}

// Cada variación es un % o null (null = el mes anterior fue 0)
export interface MesActualVariaciones {
  litros: number | null
  mermas: number | null
  costos: number | null
  precioMercado: number | null
}

export interface MesActualData {
  actual: MesActualActual
  variaciones: MesActualVariaciones
  mesPrevio: string
}

export interface MesActualResponse {
  statusCode?: number
  success: boolean
  message: string
  data: MesActualData
}
