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
