'use client'
import { formatHora } from '@/utils/formatHora'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useState } from 'react'
import ChangeBatch from '@/components/shared/dashboard/batch/ChangeBatch'
import { BatchDetailModal } from '@/components/shared/dashboard/batch/BatchDetails'
import { Lote } from '@/types/batch'
import { useBatchesDay } from '@/hooks/batch/useBatchesDay'

// Lotes visibles por página
const PAGE_SIZE = 5

// Helper: formatea la hora de forma segura

// Helper: suma de mermas
const calcularMerma = (batch: Lote) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mermas = (batch as any).mermas as
    | { cantidad?: string | number }[]
    | undefined
  if (!Array.isArray(mermas)) return 0
  return mermas.reduce((total, m) => {
    const qty =
      typeof m.cantidad === 'string'
        ? parseFloat(m.cantidad)
        : (m.cantidad ?? 0)
    return total + (isNaN(qty) ? 0 : qty)
  }, 0)
}

// Helper: suma de costos
const calcularCostoTotal = (batch: Lote) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const costos = (batch as any).costosDirectos as
    | { monto?: string | number }[]
    | undefined
  if (!Array.isArray(costos)) return 0
  return costos.reduce((total, c) => {
    const monto =
      typeof c.monto === 'string' ? parseFloat(c.monto) : (c.monto ?? 0)
    return total + (isNaN(monto) ? 0 : monto)
  }, 0)
}

const DailyProductionLog = () => {
  const [open, setOpen] = useState(false)
  const [detailOpen, setDetailOpen] = useState(false)
  const [selectedBatchId, setSelectedBatchId] = useState('')
  const [page, setPage] = useState(1)
  const { data, error, isLoading } = useBatchesDay()

  // ✅ El array está en data.data.lotes (o data.data dependiendo del hook)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const raw = data as any
  const lotes: Lote[] = Array.isArray(raw?.data?.lotes)
    ? raw.data.lotes.map((item: any) => item.lote ?? item)
    : Array.isArray(raw?.data)
      ? raw.data
      : []

  // Más recientes primero; se muestran PAGE_SIZE por página.
  const lotesOrdenados = [...lotes].sort(
    (a, b) =>
      new Date(b.fechaProduccion).getTime() -
      new Date(a.fechaProduccion).getTime()
  )
  const totalPages = Math.max(1, Math.ceil(lotesOrdenados.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const lotesPagina = lotesOrdenados.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  )

  const hasLotes = lotes.length > 0
  const isEmpty = !isLoading && !error && lotes.length === 0

  return (
    <Card>
      <CardHeader className="flex items-center justify-between">
        <div className="flex flex-col gap-2">
          <h2 className="text-lg font-bold">Producción de hoy</h2>
          <p className="text-xs">
            {new Date().toLocaleDateString('es-ES', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
            })}
          </p>
        </div>

        <div className="flex justify-end gap-2">
          <Button
            variant="outline"
            className="p-6"
            onClick={() => setOpen(true)}
          >
            Crear lote
            <Plus className="size-4" />
          </Button>
        </div>
      </CardHeader>

      <CardContent>
        {hasLotes ? (
          <Table className="rounded-md border">
            <TableHeader className="bg-tables">
              <TableRow className="border-none">
                <TableHead className="w-18 text-sm font-light text-[#707070]">
                  Lote
                </TableHead>
                <TableHead className="w-18 text-sm font-light text-[#707070]">
                  Hora
                </TableHead>
                <TableHead className="w-60 text-sm font-light text-[#707070]">
                  Producto
                </TableHead>
                <TableHead className="text-sm font-light text-[#707070]">
                  Cantidad
                </TableHead>
                <TableHead className="text-sm font-light text-[#707070]">
                  Merma
                </TableHead>
                <TableHead className="text-sm font-light text-[#707070]">
                  Costo total
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {lotesPagina.map((batch: Lote) => {
                const mermaTotal = calcularMerma(batch)
                const unidad = batch.unidad || 'L'

                return (
                  <TableRow key={batch.idLote}>
                    <TableCell>
                      #{String(batch.numeroLote).padStart(3, '0')}
                    </TableCell>
                    <TableCell suppressHydrationWarning>
                      {formatHora(batch.fechaProduccion)}
                    </TableCell>
                    <TableCell>{batch.producto?.nombre || '—'}</TableCell>
                    <TableCell>
                      {batch.cantidad
                        ? `${Number(batch.cantidad).toLocaleString('es-AR')} ${unidad}`
                        : '—'}
                    </TableCell>
                    <TableCell>
                      {`${mermaTotal.toLocaleString('es-AR')} ${unidad}`}
                    </TableCell>
                    <TableCell>
                      ${calcularCostoTotal(batch).toLocaleString('es-AR')}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        ) : null}

        {totalPages > 1 ? (
          <div className="mt-4 flex items-center justify-between">
            <span className="text-xs text-gray-400">
              Página {currentPage} de {totalPages} · {lotes.length} lotes
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                className="size-8 rounded-lg"
                disabled={currentPage === 1}
                onClick={() => setPage(currentPage - 1)}
                aria-label="Página anterior"
              >
                <ChevronLeft className="size-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="size-8 rounded-lg"
                disabled={currentPage === totalPages}
                onClick={() => setPage(currentPage + 1)}
                aria-label="Página siguiente"
              >
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>
        ) : null}

        {isEmpty ? (
          <div className="w-full h-36 flex justify-center items-center border border-dashed rounded-md">
            <p className="text-center text-sm text-gray-500">
              Aún no hay producción registrada hoy
            </p>
          </div>
        ) : null}

        {error && !hasLotes ? (
          <div className="w-full h-36 flex justify-center items-center border border-dashed rounded-md">
            <p className="text-center text-sm text-red-500">
              No pudimos cargar la producción de hoy
            </p>
          </div>
        ) : null}
      </CardContent>

      <ChangeBatch
        open={open}
        onOpen={() => setOpen(true)}
        onClose={() => setOpen(false)}
        onViewDetail={(id) => {
          setSelectedBatchId(id)
          setDetailOpen(true)
        }}
      />

      <BatchDetailModal
        open={detailOpen}
        onClose={() => setDetailOpen(false)}
        batchId={selectedBatchId}
      />
    </Card>
  )
}

export default DailyProductionLog
