'use client'

import { useMemo, useState } from 'react'

// Cantidad de registros por página en el historial de gastos
export const ITEMS_PER_PAGE = 5

// Límites (en pesos) de los rangos del filtro de valores
export const VALUE_LOW_LIMIT = 50000
export const VALUE_HIGH_LIMIT = 200000

export const ALL = 'todas'

export type DateFilter = 'todas' | 'primera-quincena' | 'segunda-quincena'
export type ValueFilter = 'todos' | 'bajo' | 'medio' | 'alto'

const formatLimit = (value: number) => value.toLocaleString('es-AR')

export const DATE_OPTIONS: { value: DateFilter; label: string }[] = [
  { value: 'todas', label: 'Todas las fechas' },
  { value: 'primera-quincena', label: 'Días 1 a 15' },
  { value: 'segunda-quincena', label: 'Días 16 a fin de mes' },
]

export const VALUE_OPTIONS: { value: ValueFilter; label: string }[] = [
  { value: 'todos', label: 'Todos los valores' },
  { value: 'bajo', label: `Hasta $${formatLimit(VALUE_LOW_LIMIT)}` },
  {
    value: 'medio',
    label: `$${formatLimit(VALUE_LOW_LIMIT)} a $${formatLimit(VALUE_HIGH_LIMIT)}`,
  },
  { value: 'alto', label: `Más de $${formatLimit(VALUE_HIGH_LIMIT)}` },
]

// Campos mínimos que necesita la tabla de cada fila
interface CostRowBase {
  rawDate: string
  costType: string
  amount: number
}

const matchesDate = (rawDate: string, filter: DateFilter): boolean => {
  if (filter === 'todas') return true
  // Las fechas se guardan a medianoche UTC, por eso se lee el día en UTC
  const day = new Date(rawDate).getUTCDate()
  return filter === 'primera-quincena' ? day <= 15 : day > 15
}

const matchesValue = (amount: number, filter: ValueFilter): boolean => {
  switch (filter) {
    case 'bajo':
      return amount <= VALUE_LOW_LIMIT
    case 'medio':
      return amount > VALUE_LOW_LIMIT && amount <= VALUE_HIGH_LIMIT
    case 'alto':
      return amount > VALUE_HIGH_LIMIT
    default:
      return true
  }
}

export function useCostsTable<T extends CostRowBase>(rows: T[]) {
  const [dateFilter, setDateFilterState] = useState<DateFilter>('todas')
  const [valueFilter, setValueFilterState] = useState<ValueFilter>('todos')
  const [categoryFilter, setCategoryFilterState] = useState<string>(ALL)
  const [currentPage, setCurrentPage] = useState(1)

  // Cada vez que cambia un filtro volvemos a la página 1
  const setDateFilter = (value: string) => {
    setDateFilterState(value as DateFilter)
    setCurrentPage(1)
  }
  const setValueFilter = (value: string) => {
    setValueFilterState(value as ValueFilter)
    setCurrentPage(1)
  }
  const setCategoryFilter = (value: string) => {
    setCategoryFilterState(value)
    setCurrentPage(1)
  }

  const clearFilters = () => {
    setDateFilterState('todas')
    setValueFilterState('todos')
    setCategoryFilterState(ALL)
    setCurrentPage(1)
  }

  const resetPage = () => setCurrentPage(1)

  const filteredRows = useMemo(
    () =>
      rows.filter(
        (row) =>
          matchesDate(row.rawDate, dateFilter) &&
          matchesValue(row.amount, valueFilter) &&
          (categoryFilter === ALL || row.costType === categoryFilter)
      ),
    [rows, dateFilter, valueFilter, categoryFilter]
  )

  const totalRows = filteredRows.length
  const totalPages = Math.max(1, Math.ceil(totalRows / ITEMS_PER_PAGE))
  // Si la lista se achica (filtro o borrado), la página nunca queda fuera de rango
  const page = Math.min(currentPage, totalPages)

  const pageRows = useMemo(() => {
    const start = (page - 1) * ITEMS_PER_PAGE
    return filteredRows.slice(start, start + ITEMS_PER_PAGE)
  }, [filteredRows, page])

  const hasActiveFilters =
    dateFilter !== 'todas' || valueFilter !== 'todos' || categoryFilter !== ALL

  return {
    // filtros
    dateFilter,
    valueFilter,
    categoryFilter,
    setDateFilter,
    setValueFilter,
    setCategoryFilter,
    clearFilters,
    hasActiveFilters,

    // paginación
    page,
    totalPages,
    totalRows,
    pageRows,
    goPrevPage: () => setCurrentPage(Math.max(1, page - 1)),
    goNextPage: () => setCurrentPage(Math.min(totalPages, page + 1)),
    resetPage,
  }
}
