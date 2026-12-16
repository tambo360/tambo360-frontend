import { api } from '@/services/api'
import {
  CreateNewCostRequest,
  DEFAULT_GENERAL_COST_PERIOD,
  GeneralCostPeriod,
  UpdateGeneralCostRequest,
} from '@/types/generalCost'

export const createGeneralCost = (data: CreateNewCostRequest) =>
  api.post('/costos-generales', data)

export const getGeneralCosts = (
  params: GeneralCostPeriod = DEFAULT_GENERAL_COST_PERIOD
) =>
  // El backend pagina de 20 en 20: pedimos todo el mes y paginamos en el front
  api.get('/costos-generales/', { params: { ...params, limit: 1000 } })

export const getGeneralCostsSummary = (
  params: GeneralCostPeriod = DEFAULT_GENERAL_COST_PERIOD
) => api.get('/costos-generales/resumen', { params })

// Categorías para el select de "Nuevo costo" (incluye Alimentación)
export const getCostCategories = () =>
  api.get('/costos-generales/costos-categoria/form-data')

export const updateGeneralCost = (id: string, data: UpdateGeneralCostRequest) =>
  api.patch(`/costos-generales/${id}`, data)

export const deleteGeneralCost = (id: string) =>
  api.delete(`/costos-generales/${id}`)
