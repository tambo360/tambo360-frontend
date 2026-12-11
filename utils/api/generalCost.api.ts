import { api } from '@/services/api'
import {
  CreateNewCostRequest,
  DEFAULT_GENERAL_COST_PERIOD,
  GeneralCostPeriod,
} from '@/types/generalCost'

export const createGeneralCost = (data: CreateNewCostRequest) =>
  api.post('/costos-generales', data)

export const getGeneralCosts = (
  params: GeneralCostPeriod = DEFAULT_GENERAL_COST_PERIOD
) => api.get('/costos-generales/', { params })

export const getGeneralCostsSummary = (
  params: GeneralCostPeriod = DEFAULT_GENERAL_COST_PERIOD
) => api.get('/costos-generales/resumen', { params })

// Categorías para el select de "Nuevo costo" (incluye Alimentación)
export const getCostCategories = () =>
  api.get('/costos-generales/costos-categoria/form-data')

// 👇 NUEVAS FUNCIONES AGREGADAS 👇
export const updateGeneralCost = (id: string, data: CreateNewCostRequest) =>
  api.put(`/costos-generales/${id}`, data)

export const deleteGeneralCost = (id: string) =>
  api.delete(`/costos-generales/${id}`)
