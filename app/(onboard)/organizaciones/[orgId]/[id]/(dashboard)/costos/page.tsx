'use client'

import { useMemo, useState } from 'react'
import {
  Plus,
  ChevronLeft,
  ChevronRight,
  Loader2,
  CloudOff,
  SearchX,
  Pencil,
  Trash2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
  TableCell,
} from '@/components/ui/table'
import RegisterNewCost from '@/components/shared/dashboard/generalCost/RegisterNewCost'
import { useGeneralCosts } from '@/hooks/generalCost/useGeneralCosts'
import { useGeneralCostsSummary } from '@/hooks/generalCost/useGeneralCostsSummary'
import { useMonthPeriod } from '@/hooks/generalCost/useMonthPeriod'
import { useDeleteGeneralCost } from '@/hooks/generalCost/useDeleteGeneralCost'
import {
  ALL,
  DATE_OPTIONS,
  VALUE_OPTIONS,
  useCostsTable,
} from '@/hooks/generalCost/useCostsTable'
import {
  CostToEdit,
  GENERAL_COST_TYPE_LABELS,
  GeneralCost,
} from '@/types/generalCost'
import { GeneralCostType } from '@/types/enums'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const capitalize = (text: string): string => {
  if (!text) return text
  const lower = text.toLowerCase()
  return lower.charAt(0).toUpperCase() + lower.slice(1)
}

const extractCosts = (payload: unknown): GeneralCost[] => {
  if (Array.isArray(payload)) return payload as GeneralCost[]
  const inner = (payload as { data?: unknown } | undefined)?.data
  if (Array.isArray(inner)) return inner as GeneralCost[]
  if (inner && typeof inner === 'object') {
    const found = Object.values(inner).find(Array.isArray)
    if (Array.isArray(found)) return found as GeneralCost[]
  }
  return []
}

export interface GeneralCostRow {
  id: string
  rawDate: string
  date: string
  costType: string
  description: string
  amount: number
  isAutomatic?: boolean
  soloLectura?: boolean
}

// dd/mm/aaaa como en el diseño. UTC para que no se corra un día
const formatTableDate = (value: string) =>
  new Date(value).toLocaleDateString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'UTC',
  })

const formatMoney = (value: number) => value.toLocaleString('es-AR')
const formatDecimal = (value: number) =>
  value.toLocaleString('es-AR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })

const FILTER_TRIGGER =
  'h-9 rounded-md border-gray-200 text-xs bg-white shadow-sm w-full sm:w-auto'

const GeneralCosts = () => {
  const [openRegister, setOpenRegister] = useState(false)
  const [costToEdit, setCostToEdit] = useState<CostToEdit | null>(null)
  const { period, label, isCurrentMonth, goPrev, goNext } = useMonthPeriod()
  const { data: costsData, isPending: isCostsPending } = useGeneralCosts(period)

  // Summary: manejamos loading / error para no mostrar $0 silencioso
  const {
    data: summary,
    isPending: isSummaryPending,
    isError: isSummaryError,
  } = useGeneralCostsSummary(period)

  const { mutate: deleteCost, isPending: isDeleting } = useDeleteGeneralCost()

  const rows: GeneralCostRow[] = useMemo(
    () =>
      extractCosts(costsData).map((c) => ({
        id: c.idCostoGeneral,
        rawDate: c.fecha,
        date: formatTableDate(c.fecha),
        costType: c.tipoCosto,
        description: c.descripcion ?? '-',
        amount: Number(c.monto),
        isAutomatic: c.automatico,
        soloLectura: c.soloLectura,
      })),
    [costsData]
  )

  const table = useCostsTable(rows)

  const onNewCostClick = () => {
    setCostToEdit(null)
    setOpenRegister(true)
  }

  const onEditClick = (row: GeneralCostRow) => {
    setCostToEdit({
      id: row.id,
      tipoCosto: row.costType,
      // En la tabla "-" significa sin observación
      descripcion: row.description === '-' ? '' : row.description,
      monto: row.amount,
      fecha: row.rawDate,
    })
    setOpenRegister(true)
  }

  const handlePrevMonth = () => {
    table.resetPage()
    goPrev()
  }

  const handleNextMonth = () => {
    table.resetPage()
    goNext()
  }

  const handleDelete = (id: string) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar este gasto?')) {
      deleteCost(id)
    }
  }

  const loading = isCostsPending || isDeleting

  // Valores del resumen.
  // - "Otros costos" usa `gastoOtros` si backend lo envía; si no, cae a
  //   `gastoCostosGenerales` para no romper mientras confirman el contrato.
  // - Prorrateo sigue usando `prorrateoPromedio`; queda pendiente definir con
  //   backend si es por lote o por litro (de ahí el sufijo /Lt en la UI).
  const foodCostValue = summary?.gastoAlimentacion ?? 0
  const othersCostValue =
    summary?.gastoOtros ?? summary?.gastoCostosGenerales ?? 0
  const prorrateoValue = summary?.prorrateoPromedio ?? 0

  // Mientras carga o si /resumen falla (ej. 403 por rol), mostramos "—"
  // en lugar de "$0" para no confundir con "sin gastos".
  const summaryReady = !isSummaryPending && !isSummaryError

  return (
    // El overflow-hidden en el contenedor principal evita cualquier scroll fantasma
    <div className="flex flex-col w-full gap-6 sm:gap-8 animate-in fade-in duration-500 bg-[#F9FAFB] p-4 sm:p-8 rounded-2xl overflow-hidden">
      {/* TÍTULO PRINCIPAL + SELECTOR DE MES */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-gray-900">
          Costos Generales
        </h1>

        <div className="flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto">
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8 rounded-lg border-gray-200 bg-white"
            onClick={handlePrevMonth}
            aria-label="Mes anterior"
          >
            <ChevronLeft className="w-4 h-4 text-gray-600" />
          </Button>
          <span className="min-w-32 text-center text-sm font-semibold text-gray-800">
            {label}
          </span>
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8 rounded-lg border-gray-200 bg-white"
            onClick={handleNextMonth}
            disabled={isCurrentMonth}
            aria-label="Mes siguiente"
          >
            <ChevronRight className="w-4 h-4 text-gray-600" />
          </Button>
        </div>
      </div>

      {/* TARJETAS SUPERIORES */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
        <div className="bg-linear-to-br from-white to-[#f0f9ff] border border-gray-100 rounded-2xl p-4 sm:p-6 shadow-sm flex flex-col justify-between">
          <span className="text-xs font-medium text-gray-500">
            Costos de alimentación
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-2">
            {summaryReady ? `$${formatMoney(foodCostValue)}` : '—'}
          </h2>
        </div>

        <div className="bg-linear-to-br from-white to-[#f0f9ff] border border-gray-100 rounded-2xl p-4 sm:p-6 shadow-sm flex flex-col justify-between">
          <span className="text-xs font-medium text-gray-500">
            Otros costos
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-2">
            {summaryReady ? `$${formatMoney(othersCostValue)}` : '—'}
          </h2>
        </div>

        <div className="bg-linear-to-br from-white to-[#f0f9ff] border border-gray-100 rounded-2xl p-4 sm:p-6 shadow-sm flex flex-col justify-between">
          <span className="text-xs font-medium text-gray-500">
            Costo Prorrateo/Lote
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-2">
            {summaryReady ? `$${formatDecimal(prorrateoValue)}/Lt` : '—'}
          </h2>
        </div>
      </div>

      {/* HISTORIAL DE GASTOS */}
      <Card className="border-gray-200 shadow-sm overflow-hidden rounded-2xl bg-white gap-0 py-0">
        <CardHeader className="bg-white p-4 sm:p-6 pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <CardTitle className="text-lg font-bold text-gray-900">
              Historial de Gastos
            </CardTitle>

            <Button
              onClick={onNewCostClick}
              className="bg-[#659711] hover:bg-[#537d0d] text-white font-semibold rounded-md px-4 sm:px-8 h-10 sm:h-12 flex items-center justify-center gap-2 shadow-sm transition-all w-full sm:w-auto"
            >
              <Plus className="w-4 h-4" />
              Nuevo costo
            </Button>
          </div>
        </CardHeader>

        {/* FILTROS (Se apilan en celular, se alinean a la derecha en PC) */}
        <div className="flex flex-col sm:flex-row sm:flex-wrap justify-end gap-2 sm:gap-3 px-4 sm:px-6 pb-4 bg-white">
          <Select value={table.dateFilter} onValueChange={table.setDateFilter}>
            <SelectTrigger className={FILTER_TRIGGER}>
              <SelectValue placeholder="Todas las fechas" />
            </SelectTrigger>
            <SelectContent>
              {DATE_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={table.valueFilter}
            onValueChange={table.setValueFilter}
          >
            <SelectTrigger className={FILTER_TRIGGER}>
              <SelectValue placeholder="Todos los valores" />
            </SelectTrigger>
            <SelectContent>
              {VALUE_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={table.categoryFilter}
            onValueChange={table.setCategoryFilter}
          >
            <SelectTrigger className={FILTER_TRIGGER}>
              <SelectValue placeholder="Todas las categorías" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>Todas las categorías</SelectItem>
              {Object.values(GeneralCostType).map((costType) => (
                <SelectItem key={costType} value={costType}>
                  {GENERAL_COST_TYPE_LABELS[costType] || costType}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-20 bg-white w-full">
              <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
            </div>
          ) : rows.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-4 gap-4 bg-white w-full text-center">
              <CloudOff className="w-10 h-10 text-gray-300" />
              <p className="text-sm text-gray-400 font-medium">
                No hay registros en el historial de gastos de {label}.
              </p>
            </div>
          ) : table.totalRows === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-4 gap-4 bg-white w-full text-center">
              <SearchX className="w-10 h-10 text-gray-300" />
              <p className="text-sm text-gray-400 font-medium">
                No hay gastos que coincidan con los filtros elegidos.
              </p>
              <Button
                variant="outline"
                className="h-9 rounded-md text-xs"
                onClick={table.clearFilters}
              >
                Limpiar filtros
              </Button>
            </div>
          ) : (
            <div className="w-full">
              {/* table-fixed obliga a las columnas a ajustarse al 100% del ancho */}
              <Table className="w-full table-fixed">
                <colgroup>
                  <col className="w-[15%]" />
                  <col className="w-[22%]" />
                  <col className="w-auto" />
                  <col className="w-[18%]" />
                  <col className="w-[15%] sm:w-[15%]" />
                </colgroup>
                <TableHeader className="bg-[#E8EEF5]">
                  <TableRow className="border-0">
                    <TableHead className="text-left font-bold text-gray-900 text-[10px] sm:text-xs py-3 pl-2 sm:pl-6 whitespace-normal">
                      Fecha
                    </TableHead>
                    <TableHead className="text-left font-bold text-gray-900 text-[10px] sm:text-xs whitespace-normal">
                      Tipo de gasto
                    </TableHead>
                    <TableHead className="text-left font-bold text-gray-900 text-[10px] sm:text-xs whitespace-normal">
                      Descripción
                    </TableHead>
                    <TableHead className="text-right font-bold text-gray-900 text-[10px] sm:text-xs whitespace-normal">
                      Valor
                    </TableHead>
                    <TableHead className="text-center font-bold text-gray-900 text-[10px] sm:text-xs pr-2 sm:pr-6 whitespace-normal">
                      Acciones
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {table.pageRows.map((g) => (
                    <TableRow
                      key={g.id}
                      className="border-b border-gray-100 hover:bg-gray-50/50"
                    >
                      <TableCell className="text-[10px] sm:text-xs text-gray-800 py-3 pl-2 sm:pl-6 break-words whitespace-normal">
                        {g.date}
                      </TableCell>
                      <TableCell className="text-[10px] sm:text-xs font-bold text-[#14532D] break-words whitespace-normal">
                        {GENERAL_COST_TYPE_LABELS[
                          g.costType as GeneralCostType
                        ] ?? capitalize(g.costType)}
                      </TableCell>
                      <TableCell className="text-[10px] sm:text-xs text-gray-800 break-words whitespace-normal">
                        {g.description}
                      </TableCell>
                      <TableCell className="text-[10px] sm:text-xs text-gray-900 text-right break-words whitespace-normal">
                        $ {formatMoney(g.amount)}
                      </TableCell>

                      {/* CELDA DE ACCIONES (Botones en columna en celular, en fila en PC) */}
                      <TableCell className="text-center pr-2 sm:pr-6">
                        {!g.isAutomatic && !g.soloLectura ? (
                          <div className="flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 sm:h-8 sm:w-8 text-gray-400 hover:text-[#659711] hover:bg-[#659711]/10 transition-colors duration-200"
                              onClick={() => onEditClick(g)}
                              title="Editar"
                            >
                              <Pencil className="w-3 h-3 sm:w-4 sm:h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 sm:h-8 sm:w-8 text-gray-400 hover:text-[#659711] hover:bg-[#659711]/10 transition-colors duration-200"
                              onClick={() => handleDelete(g.id)}
                              disabled={isDeleting}
                              title="Eliminar"
                            >
                              <Trash2 className="w-3 h-3 sm:w-4 sm:h-4" />
                            </Button>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400">-</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          {/* PAGINACIÓN */}
          {table.totalRows > 0 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-4 sm:px-6 py-4 bg-white border-t border-gray-100">
              <span className="text-[10px] sm:text-xs text-gray-500 text-center sm:text-left">
                Página {table.page} de {table.totalPages} • {table.totalRows}{' '}
                registros
              </span>
              <div className="flex gap-1.5">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-7 w-7 rounded border-[#B6C8E0] bg-[#EEF3FA]"
                  onClick={table.goPrevPage}
                  disabled={table.page === 1}
                  aria-label="Página anterior"
                >
                  <ChevronLeft className="w-4 h-4 text-gray-500" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-7 w-7 rounded border-[#B6C8E0] bg-[#EEF3FA]"
                  onClick={table.goNextPage}
                  disabled={table.page >= table.totalPages}
                  aria-label="Página siguiente"
                >
                  <ChevronRight className="w-4 h-4 text-gray-500" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <RegisterNewCost
        open={openRegister}
        costToEdit={costToEdit}
        onClose={() => setOpenRegister(false)}
      />
    </div>
  )
}

export default GeneralCosts
