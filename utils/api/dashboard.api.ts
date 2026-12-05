import { api } from '@/services/api'
import {
  GeneralCostsPeriod,
  GraphParams,
  MesActualResponse,
} from '@/types/dashboard'

export const getCurrentMonth = () =>
  api.get<MesActualResponse>('/dashboard/mes-actual')

export const getGraph = (params: GraphParams) =>
  api.get('/dashboard/grafico', { params: params })

export const getFreeLiters = () => api.get('/dashboard/litros-libres')

export const getMarketPrice = () => api.get('/dashboard/precio-mercado')

export const getGeneralCostsChart = (periodo: GeneralCostsPeriod) =>
  api.get('/dashboard/costos-generales', { params: { periodo } })
