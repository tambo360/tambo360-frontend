'use client'

import { useEffect, useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Plus,
  Filter,
  Loader2,
  ArrowLeft,
  Trash2,
  Edit,
  CheckCircle2,
  X,
  Pencil,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useBatch } from '@/hooks/batch/useBatch'
import { useConfiguration } from '@/hooks/establishment/useConfiguration'
import { useEstablishment } from '@/hooks/establishment/useEstablishment'
import { useOpcionesSeguimiento } from '@/hooks/establishment/useOpcionesSeguimiento'
import { TipoSeguimiento } from '@/types/enums'
import { useParams, useRouter } from 'next/navigation'
import ChangeBatch from '@/components/shared/dashboard/batch/ChangeBatch'
import { useBatchDecrease } from '@/hooks/decrease/useBatchDecrease'
import { useUpdateDecrease } from '@/hooks/decrease/useUpdateDecrease'
import { useDeleteBatch } from '@/hooks/batch/useDeleteBatch'
import { useOnlineStatus } from '@/hooks/connection/useOnlineStatus'
import { findCachedLote } from '@/hooks/batch/offlineBatchCache'
import { useErrorMessage } from '@/hooks/useErrorMessage'
import { Lote } from '@/types/batch'
import { Merma, TIPO_MERMA_LABELS } from '@/types/decrease'
import { api } from '@/services/api'
import { queryKeys } from '@/utils/queryKeys'
import {
  keepPreviousData,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import RegisterMermaModal from '@/components/shared/dashboard/organization/configuration/modals/RegisterMermaidModal'
import { CompleteBatchModal } from '@/components/shared/dashboard/batch/CompleteBatchModal'
import { useBatchOutbox } from '@/stores/useBatchOutbox'
import { currentEstablisment } from '@/lib/offlineId'
import { hasPendingComplete } from '@/hooks/batch/offlineBatchCache'

const ESTADO_PRODUCCION_LABELS: Record<string, string> = {
  SANO: 'Sano',
  MASTITIS: 'Mastitis',
  TRATAMIENTO: 'En tratamiento',
  PREPARTO: 'Preparto',
}

interface LoteConDetalles extends Lote {
  observaciones?: string
  lote?: any
}

interface BatchDetailModalProps {
  open: boolean
  onClose: () => void
  batchId: string
  onEditRequest?: (batch: Lote) => void
  onDeleted?: () => void
  /** Renderiza el mismo detalle como página (sin Dialog). `onClose` = volver. */
  asPage?: boolean
}

// Contenedor: Dialog en modo modal, div simple en modo página.
const Shell = ({
  asPage,
  open,
  onClose,
  className,
  children,
}: {
  asPage?: boolean
  open: boolean
  onClose: () => void
  className?: string
  children: React.ReactNode
}) =>
  asPage ? (
    <div className="w-full">{children}</div>
  ) : (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className={className}>{children}</DialogContent>
    </Dialog>
  )

/* ──────────────────────────────────────────────────────────
  Hooks internos
  ────────────────────────────────────────────────────────── */
// /mermas?id_lote=... trae `observacion` (a diferencia de /lote/buscar/:id)
function useBatchMermas(idLote: string, enabled: boolean) {
  const isOnline = useOnlineStatus()
  return useQuery({
    queryKey: ['mermas', 'lote', idLote],
    queryFn: async () => {
      const { data } = await api.get('/mermas', {
        params: { id_lote: idLote },
      })
      return (Array.isArray(data?.data) ? data.data : []) as Merma[]
    },
    enabled: enabled && !!idLote,
    // Offline: sirve las mermas visitadas sin reintentos ni errores.
    networkMode: 'offlineFirst',
    placeholderData: keepPreviousData,
    retry: isOnline ? 3 : false,
    refetchOnReconnect: true,
  })
}

/* ──────────────────────────────────────────────────────────
  Componente
  ────────────────────────────────────────────────────────── */

export const BatchDetailModal = ({
  open,
  onClose,
  batchId,
  onEditRequest,
  onDeleted,
  asPage,
}: BatchDetailModalProps) => {
  const queryClient = useQueryClient()
  const isOnline = useOnlineStatus()
  const batchOps = useBatchOutbox((s) => s.ops)
  const scope = currentEstablisment()

  const params = useParams()
  const estId = params?.id as string
  const { data: establishment } = useEstablishment({ id: estId })
  const establecimientoNombre =
    establishment?.data?.establecimiento?.nombre || 'Establecimiento'

  const { data: batchData, isLoading, error } = useBatch({ id: batchId })
  const { isLoading: configLoading } = useConfiguration()
  // Animales del establecimiento: para mostrar RP y nombre de cada producción
  const { data: opcionesData } = useOpcionesSeguimiento()

  const {
    isCreateOpen,
    openCreate,
    closeCreate,
    isCreating,
    handleCreate,
    decreaseToDelete,
    requestDelete,
    cancelDelete,
    confirmDelete,
    isDeleting,
  } = useBatchDecrease({ batchId })

  const { mutateAsync: updateDecrease, isPending: isUpdatingDecrease } =
    useUpdateDecrease({ idLote: batchId })

  const { data: mermasFull, isLoading: mermasLoading } = useBatchMermas(
    batchId,
    open
  )

  const [isDeletingBatch, setIsDeletingBatch] = useState(false)
  const [isCompleteModalOpen, setIsCompleteModalOpen] = useState(false)
  const { mutateAsync: deleteBatch } = useDeleteBatch()

  // ✅ Merma que se está editando (null = no hay edición)
  const [mermaToEdit, setMermaToEdit] = useState<Merma | null>(null)
  const { showErrorMessage } = useErrorMessage()

  useEffect(() => {
    setMermaToEdit(null)
  }, [batchId, open])

  // Refresca mermas + detalle cada vez que cambia el estado de los modales.
  // Sin red se omite: el dato cacheado ya está y se evita una tormenta de refetch.
  useEffect(() => {
    if (!open || !batchId || !isOnline) return
    queryClient.invalidateQueries({ queryKey: ['mermas', 'lote', batchId] })
    queryClient.invalidateQueries({ queryKey: queryKeys.batch.detail(batchId) })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, batchId, isCreateOpen, mermaToEdit, decreaseToDelete])

  const dialogClass =
    'w-[95vw] max-w-4xl md:max-w-5xl lg:max-w-6xl bg-white rounded-2xl md:rounded-3xl p-4 sm:p-6 md:p-8 shadow-xl max-h-[95vh] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [&>button]:hidden pt-0!'

  /* ─── Acciones ─── */

  const handleConfirmDeleteBatch = async () => {
    try {
      // Pasa por el hook con cola offline: sin red se encola y cierra igual.
      await deleteBatch({ id: batchId })
      setIsDeletingBatch(false)
      onDeleted?.()
      onClose()
    } catch (err) {
      const e = err as { response?: { data?: { message?: string } } }
      showErrorMessage(
        e?.response?.data?.message ||
          'No se pudo eliminar el lote. Intenta de nuevo.'
      )
      setIsDeletingBatch(false)
    }
  }

  // ✅ Editar merma → PUT /mermas/:id con `observaciones` (plural)
  const handleUpdateMerma = async (data: {
    tipo?: string
    cantidad: number
    observacion?: string
  }) => {
    if (!mermaToEdit) return
    try {
      await updateDecrease({
        id: mermaToEdit.idMerma,
        values: {
          tipo: data.tipo,
          cantidad: data.cantidad,
          observacion: data.observacion,
        } as never,
      })
      setMermaToEdit(null)
    } catch (err) {
      const e = err as { response?: { data?: { message?: string } } }
      showErrorMessage(
        e?.response?.data?.message ||
          'No se pudo actualizar la merma. Intenta de nuevo.'
      )
    }
  }

  /* ─── Guards de carga / error ─── */

  // Fallback offline: si el `detail` nunca se visitó pero el lote está en las
  // listas cacheadas, se muestra igual (misma forma `{ data: lote }`).
  const fallbackLote =
    !batchData?.data && batchId
      ? findCachedLote(queryClient, batchId)
      : undefined
  const effectiveData =
    batchData ?? (fallbackLote ? { data: fallbackLote } : undefined)

  if (isLoading || configLoading) {
    return (
      <Shell
        asPage={asPage}
        open={open}
        onClose={onClose}
        className={dialogClass}
      >
        {!asPage && (
          <DialogTitle className="sr-only">
            Cargando detalle del lote
          </DialogTitle>
        )}
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
        </div>
      </Shell>
    )
  }

  // Solo pantalla de error si no hay nada que mostrar (ni detail ni lista).
  // Con caché (típico offline) se ignora el error y se pinta el dato.
  if (!effectiveData?.data) {
    return (
      <Shell
        asPage={asPage}
        open={open}
        onClose={onClose}
        className={dialogClass}
      >
        {!asPage && (
          <DialogTitle className="sr-only">Error al cargar el lote</DialogTitle>
        )}
        <div className="flex flex-col items-center justify-center h-64 text-gray-500">
          <p>No se pudo cargar el lote</p>
          <p className="text-sm">{error?.message || 'ID inválido'}</p>
        </div>
      </Shell>
    )
  }

  /* ─── Datos ─── */
  const raw = (effectiveData as { data: unknown }).data as any
  const rawBatch = (raw?.lote ?? raw) as LoteConDetalles
  // Overlay offline: complete pendiente ⇒ Completado (aunque el caché diga
  // otra cosa por recarga sin red o refetch stale). Ver tabla de producción.
  const batch: LoteConDetalles = hasPendingComplete(
    batchOps,
    scope,
    rawBatch.idLote ?? batchId
  )
    ? { ...rawBatch, estado: true }
    : rawBatch

  const isLocked = Boolean(batch.estado)
  const isIncomplete = !isLocked

  const mermasList: Merma[] = mermasFull ?? batch.mermas ?? []
  const hasMermas = mermasList.length > 0
  const totalMerma = hasMermas
    ? mermasList.reduce((acc, m) => acc + Number(m.cantidad || 0), 0)
    : 0

  // Rodeo individual: producción de leche por animal del lote
  const producciones = batch.produccionesIndividuales ?? []
  const isIndividual =
    batch.tipoSeguimiento === TipoSeguimiento.INDIVIDUAL ||
    producciones.length > 0
  const animalesById = new Map(
    (opcionesData?.animales ?? []).map((a) => [a.idAnimal, a])
  )

  const rawLote = batch.lote ?? batch.numeroLote ?? batch.idLote
  const loteIdentificador =
    typeof rawLote === 'object' && rawLote !== null
      ? rawLote.numeroLote || rawLote.idLote || '1'
      : rawLote || '1'

  /* ─── Render ─── */

  return (
    <>
      <Shell
        asPage={asPage}
        open={open}
        onClose={onClose}
        className={dialogClass}
      >
        {!asPage && (
          <>
            <DialogTitle className="sr-only">
              Detalle del Lote {String(loteIdentificador)}
            </DialogTitle>
            <DialogDescription className="sr-only">
              Información completa del lote de producción y sus mermas.
            </DialogDescription>
          </>
        )}

        <div className="flex flex-col w-full gap-4 sm:gap-6">
          {/* Barra superior */}
          <div className="flex items-start justify-between pb-2 border-b border-gray-100">
            <div className="flex flex-col gap-2 min-w-0">
              <p className="text-sm text-gray-500 truncate pb-4">
                Tambo <b>{establecimientoNombre}</b>
              </p>
              <button
                onClick={onClose}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-gray-900 transition-colors w-fit cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" /> Lista de producción
              </button>
            </div>
            {!asPage && (
              <button
                onClick={onClose}
                className="p-1.5 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
                aria-label="Cerrar modal"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Cabecera */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge
                  variant="outline"
                  className={`${
                    isIncomplete
                      ? 'bg-red-50 text-[#D3A430] border-[#D3A430]/70'
                      : 'bg-green-50 text-green-main border-green-main/70'
                  } text-xs px-2.5 py-0.5 rounded-[7px] font-semibold`}
                >
                  {isIncomplete ? 'Incompleto' : 'Completado'}
                </Badge>
                <span className="text-xs text-gray-400 font-medium">
                  Inicio:{' '}
                  {batch.fechaProduccion
                    ? new Date(batch.fechaProduccion).toLocaleDateString(
                        'es-AR'
                      )
                    : '—'}
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-gray-900 wrap-break-words">
                Lote #{String(loteIdentificador)} —{' '}
                {batch.producto?.nombre || 'Sin producto'}
              </h2>
            </div>

            {/* ✅ Botón "Completar lote" SIEMPRE visible, deshabilitado si ya está cerrado */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-2.5 shrink-0">
              <Button
                onClick={() => setIsCompleteModalOpen(true)}
                disabled={isLocked}
                className="bg-[#D3A430] hover:bg-[#D3A430]/90 text-xs font-semibold h-10 rounded-[7px] gap-1.5 px-5 w-full sm:w-auto disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <CheckCircle2 className="w-4 h-4" /> Completar lote
              </Button>
              <Button
                variant="outline"
                onClick={() => onEditRequest?.(batch)}
                disabled={isLocked}
                className="border-gray-300 text-gray-600 text-xs font-semibold h-10 rounded-[7px] gap-1.5 px-5 hover:bg-gray-50 bg-white disabled:opacity-50 disabled:cursor-not-allowed w-full sm:w-auto"
              >
                <Edit className="w-4 h-4 text-gray-500" /> Editar lote
              </Button>
            </div>
          </div>

          {/* Tarjetas de resumen */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
              <div className="flex items-center gap-2 mb-3">
                <div className="p-2 bg-green-50 rounded-xl">
                  <svg
                    className="w-5 h-5 text-green-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                    />
                  </svg>
                </div>
                <span className="text-xs text-gray-500 font-medium">
                  Cantidad Producida
                </span>
              </div>
              <p className="text-xl sm:text-2xl font-bold text-gray-900">
                {batch.cantidad
                  ? Number(batch.cantidad).toLocaleString('es-AR')
                  : 0}{' '}
                <span className="text-sm font-normal text-gray-500">
                  {batch.unidad || 'L'}
                </span>
              </p>
            </div>

            <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
              <div className="flex items-center gap-2 mb-3">
                <div className="p-2 bg-orange-50 rounded-xl">
                  <svg
                    className="w-5 h-5 text-orange-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                    />
                  </svg>
                </div>
                <span className="text-xs text-gray-500 font-medium">
                  Merma Registrada
                </span>
              </div>
              <p className="text-xl sm:text-2xl font-bold text-gray-900">
                {totalMerma.toLocaleString('es-AR')}{' '}
                <span className="text-sm font-normal text-gray-500">L</span>
              </p>
            </div>
          </div>

          {/* Historial de producción (solo rodeo individual) */}
          {isIndividual && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 sm:p-5">
                <h3 className="text-sm sm:text-base font-bold text-gray-900">
                  Historial de Producción
                </h3>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-9 w-9 border-gray-200 text-gray-600 rounded-[7px] hover:bg-gray-50 shrink-0"
                  >
                    <Filter className="w-4 h-4" />
                  </Button>
                  <Button
                    onClick={() => onEditRequest?.(batch)}
                    disabled={isLocked}
                    className="bg-green-main hover:bg-[#236342] text-white text-xs font-semibold h-10 rounded-[7px] gap-1.5 px-3.5 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed flex-1 sm:flex-initial"
                  >
                    <Plus className="w-4 h-4" /> Agregar Producción
                  </Button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <Table>
                  <TableHeader className="bg-slate-100">
                    <TableRow>
                      <TableHead className="text-xs font-bold text-gray-600 py-3.5 pl-6">
                        RP/N°
                      </TableHead>
                      <TableHead className="text-xs font-bold text-gray-600">
                        Nombre
                      </TableHead>
                      <TableHead className="text-xs font-bold text-gray-600">
                        Litros
                      </TableHead>
                      <TableHead className="text-xs font-bold text-gray-600">
                        Estado
                      </TableHead>
                      <TableHead className="text-xs font-bold text-gray-600 text-right pr-6">
                        Acción
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {producciones.length > 0 ? (
                      producciones.map((p, i) => {
                        const animal = animalesById.get(p.idAnimal)
                        return (
                          <TableRow
                            key={p.idProduccionAnimal || `${p.idAnimal}-${i}`}
                            className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors"
                          >
                            <TableCell className="text-sm text-gray-600 pl-6 py-4 whitespace-nowrap">
                              {animal?.codigo || '—'}
                            </TableCell>
                            <TableCell className="text-sm text-gray-600">
                              {animal?.nombre || '—'}
                            </TableCell>
                            <TableCell className="text-sm text-gray-600 whitespace-nowrap">
                              {(Number(p.litros) || 0).toLocaleString('es-AR')}{' '}
                              L
                            </TableCell>
                            <TableCell className="text-sm text-gray-600">
                              {ESTADO_PRODUCCION_LABELS[p.estado] ??
                                p.estado ??
                                '—'}
                            </TableCell>
                            <TableCell className="text-right pr-6">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-gray-400 hover:text-gray-700 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                                onClick={() => onEditRequest?.(batch)}
                                disabled={isLocked}
                                aria-label="Editar producción"
                              >
                                <Pencil className="w-4 h-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        )
                      })
                    ) : (
                      <TableRow>
                        <TableCell
                          colSpan={5}
                          className="text-center py-8 text-gray-400 text-xs"
                        >
                          No hay producción registrada por animal para este
                          lote.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}

          {/* Historial de mermas */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 sm:p-5 border-b border-gray-100">
              <h3 className="text-sm sm:text-base font-bold text-gray-900">
                Historial de Mermas
              </h3>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-9 w-9 border-gray-200 text-gray-600 rounded-[7px] hover:bg-gray-50 shrink-0"
                >
                  <Filter className="w-4 h-4" />
                </Button>
                <Button
                  onClick={openCreate}
                  disabled={isLocked}
                  className="bg-green-main hover:bg-[#236342] text-white text-xs font-semibold h-10 rounded-[7px] gap-1.5 px-3.5 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed flex-1 sm:flex-initial"
                >
                  <Plus className="w-4 h-4" /> Agregar Merma
                </Button>
              </div>
            </div>

            {/* Vista desktop (tabla) */}
            <div className="hidden md:block">
              <Table>
                <TableHeader className="bg-gray-50/50">
                  <TableRow>
                    <TableHead className="text-xs font-bold text-gray-400 uppercase py-3.5 pl-6">
                      Fecha
                    </TableHead>
                    <TableHead className="text-xs font-bold text-gray-400 uppercase">
                      Tipo
                    </TableHead>
                    <TableHead className="text-xs font-bold text-gray-400 uppercase">
                      Cantidad
                    </TableHead>
                    <TableHead className="text-xs font-bold text-gray-400 uppercase">
                      Observación
                    </TableHead>
                    <TableHead className="text-xs font-bold text-gray-400 uppercase text-right pr-6">
                      Acción
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mermasLoading ? (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="text-center py-8 text-gray-400 text-xs"
                      >
                        <Loader2 className="h-4 w-4 animate-spin inline mr-2" />
                        Cargando mermas...
                      </TableCell>
                    </TableRow>
                  ) : hasMermas ? (
                    mermasList.map((merma) => (
                      <TableRow
                        key={merma.idMerma}
                        className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors"
                      >
                        <TableCell className="text-xs text-gray-600 font-medium pl-6 py-4 whitespace-nowrap">
                          {new Date(merma.fechaCreacion).toLocaleDateString(
                            'es-AR'
                          )}
                        </TableCell>
                        <TableCell className="text-xs text-gray-600 font-medium">
                          {TIPO_MERMA_LABELS[merma.tipo] ?? merma.tipo ?? '—'}
                        </TableCell>
                        <TableCell className="text-xs text-gray-600 font-medium whitespace-nowrap">
                          {Number(merma.cantidad) || 0} L
                        </TableCell>
                        <TableCell className="text-xs text-gray-600 font-medium max-w-70">
                          <span className="line-clamp-2 wrap-break-words">
                            {merma.observacion?.trim() || '—'}
                          </span>
                        </TableCell>
                        <TableCell className="text-right pr-6">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-gray-400 hover:text-gray-700 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                              onClick={() => setMermaToEdit(merma)}
                              disabled={isLocked}
                              aria-label="Editar merma"
                            >
                              <Pencil className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-gray-400 hover:text-red-600 hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed"
                              onClick={() => requestDelete(merma)}
                              disabled={isLocked}
                              aria-label="Eliminar merma"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="text-center py-8 text-gray-400 text-xs"
                      >
                        No hay mermas registradas para este lote.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>

            {/* Vista mobile (cards) */}
            <div className="md:hidden divide-y divide-gray-100">
              {mermasLoading ? (
                <div className="p-4 text-center text-gray-400 text-xs">
                  <Loader2 className="h-4 w-4 animate-spin inline mr-2" />
                  Cargando mermas...
                </div>
              ) : hasMermas ? (
                mermasList.map((merma) => (
                  <div key={merma.idMerma} className="p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-gray-900">
                        {TIPO_MERMA_LABELS[merma.tipo] ?? merma.tipo ?? '—'}
                      </span>
                      <span className="text-xs font-semibold text-gray-700">
                        {Number(merma.cantidad) || 0} L
                      </span>
                    </div>
                    <div className="text-[11px] text-gray-400">
                      {new Date(merma.fechaCreacion).toLocaleDateString(
                        'es-AR'
                      )}
                    </div>
                    {merma.observacion?.trim() && (
                      <p className="text-xs text-gray-600 leading-relaxed wrap-break-words">
                        {merma.observacion}
                      </p>
                    )}
                    <div className="flex items-center justify-end gap-2 pt-1">
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 rounded-lg px-3 border-gray-200 text-gray-600 text-xs font-semibold gap-1.5 disabled:opacity-50"
                        onClick={() => setMermaToEdit(merma)}
                        disabled={isLocked}
                      >
                        <Pencil className="w-3.5 h-3.5" /> Editar
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 rounded-lg px-3 border-red-100 text-red-600 hover:bg-red-50 text-xs font-semibold gap-1.5 disabled:opacity-50"
                        onClick={() => requestDelete(merma)}
                        disabled={isLocked}
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Eliminar
                      </Button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-6 text-center text-gray-400 text-xs">
                  No hay mermas registradas para este lote.
                </div>
              )}
            </div>
          </div>

          {/* Eliminar lote */}
          {!isLocked && (
            <div className="pt-2 pb-2">
              <button
                type="button"
                onClick={() => setIsDeletingBatch(true)}
                className="cursor-pointer w-full py-3.5 px-4 rounded-[7px] border bg-red-50 border-red-200 text-red-500 text-xs font-semibold tracking-wide transition-colors flex items-center justify-center shadow-sm"
              >
                Eliminar lote
              </button>
            </div>
          )}
        </div>
      </Shell>

      {/* ═══════════════════════════════════════════════════════
          Merma: crear
          key fuerza remount limpio cada vez que se abre
         ═══════════════════════════════════════════════════════ */}
      <RegisterMermaModal
        key={isCreateOpen ? 'create-open' : 'create-closed'}
        open={isCreateOpen}
        onClose={closeCreate}
        onSave={handleCreate}
        isLoading={isCreating}
        maxCantidad={Number(batch.cantidad)}
      />

      {/* ═══════════════════════════════════════════════════════
          Merma: editar
          key incluye el idMerma → remount garantizado al cambiar
          de merma o entre crear ↔ editar
         ═══════════════════════════════════════════════════════ */}
      <RegisterMermaModal
        key={mermaToEdit ? `edit-${mermaToEdit.idMerma}` : 'edit-closed'}
        open={!!mermaToEdit}
        onClose={() => setMermaToEdit(null)}
        onSave={handleUpdateMerma}
        isLoading={isUpdatingDecrease}
        maxCantidad={Number(batch.cantidad)}
        initialData={
          mermaToEdit
            ? {
                tipo: mermaToEdit.tipo,
                cantidad: mermaToEdit.cantidad,
                observacion: mermaToEdit.observacion ?? null,
              }
            : null
        }
      />

      {/* Confirmar eliminación de merma */}
      <Dialog
        open={!!decreaseToDelete}
        onOpenChange={(isOpen) => {
          if (!isOpen && !isDeleting) cancelDelete()
        }}
      >
        <DialogContent className="w-[95%] sm:max-w-md bg-white rounded-3xl p-6 shadow-2xl">
          <DialogTitle className="text-xl font-bold text-gray-900">
            Eliminar merma
          </DialogTitle>
          <DialogDescription className="text-sm text-gray-500 leading-relaxed">
            Se eliminará la merma de {Number(decreaseToDelete?.cantidad) || 0} L
            {decreaseToDelete?.tipo
              ? ` (${TIPO_MERMA_LABELS[decreaseToDelete.tipo] ?? decreaseToDelete.tipo})`
              : ''}
            . Esta acción no se puede deshacer.
          </DialogDescription>
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={cancelDelete}
              disabled={isDeleting}
              className="h-11 rounded-xl px-6 border-gray-200 text-gray-700 font-semibold w-full sm:w-auto"
            >
              Cancelar
            </Button>
            <Button
              type="button"
              onClick={confirmDelete}
              disabled={isDeleting}
              className="h-11 rounded-xl px-6 bg-red-600 hover:bg-red-700 text-white font-semibold w-full sm:w-auto"
            >
              {isDeleting ? 'Eliminando...' : 'Eliminar'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Confirmar eliminación de LOTE */}
      <Dialog
        open={isDeletingBatch}
        onOpenChange={(isOpen) => {
          if (!isOpen) setIsDeletingBatch(false)
        }}
      >
        <DialogContent className="w-[95%] sm:max-w-md bg-white rounded-3xl p-6 shadow-2xl">
          <DialogTitle className="text-xl font-bold text-gray-900">
            Eliminar lote
          </DialogTitle>
          <DialogDescription className="text-sm text-gray-500 leading-relaxed">
            Se eliminará el lote{' '}
            <span className="font-semibold text-gray-700">
              #{String(loteIdentificador)}
            </span>{' '}
            y todas sus mermas asociadas. Esta acción no se puede deshacer.
          </DialogDescription>
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsDeletingBatch(false)}
              className="h-11 rounded-xl px-6 border-gray-200 text-gray-700 font-semibold w-full sm:w-auto"
            >
              Cancelar
            </Button>
            <Button
              type="button"
              onClick={handleConfirmDeleteBatch}
              className="h-11 rounded-xl px-6 bg-red-600 hover:bg-red-700 text-white font-semibold w-full sm:w-auto"
            >
              Eliminar
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Completar lote */}
      <CompleteBatchModal
        open={isCompleteModalOpen}
        onClose={() => setIsCompleteModalOpen(false)}
        batchId={batchId}
        onSuccess={() => {
          setIsCompleteModalOpen(false)
          if (asPage) {
            // En página se queda en el detalle y refresca el estado.
            queryClient.invalidateQueries({
              queryKey: queryKeys.batch.detail(batchId),
            })
            return
          }
          onDeleted?.()
          onClose()
        }}
      />
    </>
  )
}

/* ──────────────────────────────────────────────────────────
  Página de detalle del lote
  Mismo contenido que el modal (`asPage`), todo centralizado en este archivo.
  ────────────────────────────────────────────────────────── */

export default function BatchDetails({ id }: { id: string }) {
  const router = useRouter()
  const params = useParams()
  const orgId = params?.orgId as string
  const estId = params?.id as string
  const produccionUrl =
    orgId && estId
      ? `/organizaciones/${orgId}/${estId}/produccion`
      : '/produccion'

  const [batchToEdit, setBatchToEdit] = useState<Lote | null>(null)
  const [isEditOpen, setIsEditOpen] = useState(false)

  const goBack = () => router.push(produccionUrl)

  return (
    // Anula el padding superior del layout (p-4 sm:p-6 lg:p-8) solo en esta página
    <div className="w-full -mt-4 sm:-mt-6 lg:-mt-8">
      <BatchDetailModal
        asPage
        open
        batchId={id}
        onClose={goBack}
        onDeleted={goBack}
        onEditRequest={(batch) => {
          setBatchToEdit(batch)
          setIsEditOpen(true)
        }}
      />

      <ChangeBatch
        open={isEditOpen}
        onOpen={() => setIsEditOpen(true)}
        onClose={() => {
          setIsEditOpen(false)
          setBatchToEdit(null)
        }}
        batch={batchToEdit ?? undefined}
      />
    </div>
  )
}
