'use client'
import React, { useMemo, useState } from 'react'
import { X } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useTransferFormData } from '@/hooks/transfer/useTransferFormData'
import { useTransferRodeo } from '@/hooks/transfer/useTransferRodeo'
import { submitTransferOffline } from '@/hooks/transfer/offlineTransferCache'
import { useQueryClient } from '@tanstack/react-query'
import {
  getCategoriaByRodeo,
  useTransferReasons,
  type CategoriaDestino,
  type TransferReasonsData,
} from '@/hooks/transfer/useTransferReasons'

// ─────────────────────────────────────────────────────────────
// Tipos
// ─────────────────────────────────────────────────────────────
interface FormOption {
  label: string
  value: string
}

interface RazaFormData {
  idRaza: string
  cantVacas: number
  nombre: FormOption
}

interface RodeoFormData {
  idRodeo: string
  TipoRodeo: FormOption
  cantVacas: number
  razas: RazaFormData[]
}

interface AnimalFormData {
  idAnimal: string
  nombre: string
  codigo: string
  raza: FormOption
  categoria?: FormOption | string
  estado?: FormOption | string
  situacion?: string
}

interface TransferFormData {
  tipoMovimiento: string
  tipoSeguimiento: 'RODEO' | 'RODEO_UNICO' | 'INDIVIDUAL'
  motivos: FormOption[]
  causas: Record<string, string[]>
  motivosPorDestino?: TransferReasonsData['motivosPorDestino']
  rodeos?: RodeoFormData[]
  animales?: AnimalFormData[]
}

export interface TransferSuccessResult {
  animalId?: string
  origen: string
  destino: string
}

interface TransferModalProps {
  open: boolean
  onClose: () => void
  preselectedIds?: string[]
  tipoSeguimiento?: string
  animales?: unknown
  onSuccess?: (result?: TransferSuccessResult) => void
}

// ─────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────
const formatLabel = (s: string) =>
  s
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase())

const MS_POR_DIA = 24 * 60 * 60 * 1000

const calcularRetorno = (dias: number): string | null =>
  dias > 0 ? new Date(Date.now() + dias * MS_POR_DIA).toISOString() : null

// Estado de salud del animal: usa `estado` (SANO / MASTITIS) y, si no viene, `situacion`
const getEstadoDisplay = (a: AnimalFormData): string => {
  const raw = a.estado ?? a.situacion
  if (!raw) return ''
  const text = typeof raw === 'string' ? raw : raw.label || raw.value
  if (!text) return ''
  const upper = String(text).toUpperCase()
  if (upper === 'NORMAL' || upper === 'SANO' || upper === 'SANA') return 'Sana'
  return formatLabel(upper)
}

// ─────────────────────────────────────────────────────────────
// Estilos compartidos (diseño Figma)
// ─────────────────────────────────────────────────────────────
const labelCls = 'text-sm font-normal text-gray-900'
const triggerCls =
  'w-full h-10 rounded-lg border-0 bg-white shadow-none text-sm text-gray-900 data-[placeholder]:text-slate-400'
const daysInputCls =
  'h-7 rounded-md border-0 bg-[#E6ECF4] text-center text-xs px-1 pr-9 text-slate-500 placeholder:text-slate-400 disabled:opacity-100 disabled:cursor-default'
const radioCls =
  'shrink-0 h-4 w-4 accent-green-main disabled:cursor-not-allowed'

// ─────────────────────────────────────────────────────────────
// Componentes visuales reutilizables
// ─────────────────────────────────────────────────────────────
interface ModalShellProps {
  open: boolean
  title: string
  onClose: () => void
  children: React.ReactNode
  footer: React.ReactNode
}

const ModalShell = ({
  open,
  title,
  onClose,
  children,
  footer,
}: ModalShellProps) => (
  <Dialog open={open} onOpenChange={onClose}>
    <DialogContent className="w-[95vw] sm:max-w-md p-0 gap-0 max-h-[92vh] flex flex-col bg-[#F1F1F1] rounded-3xl border-0 shadow-xl overflow-hidden [&>button]:hidden">
      <DialogHeader className="flex flex-row items-center justify-between space-y-0 px-6 pt-6 pb-4 shrink-0">
        <DialogTitle className="text-base font-bold text-gray-900">
          {title}
        </DialogTitle>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar"
          className="h-10 w-10 flex items-center justify-center rounded-lg border border-gray-200 bg-white shadow-sm text-gray-600 hover:bg-gray-50"
        >
          <X className="h-4 w-4" />
        </button>
      </DialogHeader>

      {/* BUG 1 FIX: se eliminó el <p>Nueva Transferencia</p> hardcodeado.
          Ahora el único título es el DialogTitle de arriba. */}
      <div className="px-6 pb-4 space-y-3 flex-1 min-h-0 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        {children}
      </div>

      <DialogFooter className="px-6 pb-6 pt-3 shrink-0 sm:justify-center">
        {footer}
      </DialogFooter>
    </DialogContent>
  </Dialog>
)

interface SelectFieldProps {
  label: string
  value: string
  onChange: (value: string) => void
  options: FormOption[]
  placeholder?: string
  disabled?: boolean
}

const SelectField = ({
  label,
  value,
  onChange,
  options,
  placeholder = 'Seleccionar',
  disabled,
}: SelectFieldProps) => (
  <div className="space-y-1.5">
    <Label className={labelCls}>{label}</Label>
    <Select value={value} onValueChange={onChange} disabled={disabled}>
      <SelectTrigger className={triggerCls}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  </div>
)

const DaysInput = ({
  value,
  onChange,
  disabled,
}: {
  value: string
  onChange: (v: string) => void
  disabled: boolean
}) => (
  <div className="relative">
    <Input
      inputMode="numeric"
      placeholder="0"
      value={value}
      onChange={(e) => onChange(e.target.value.replace(/\D/g, ''))}
      disabled={disabled}
      className={daysInputCls}
    />
    <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 pointer-events-none">
      Días
    </span>
  </div>
)

// BUG 2 FIX: TransferButton ahora acepta `disabled` y combina con `isPending`
const TransferButton = ({
  isPending,
  onClick,
  disabled,
}: {
  isPending: boolean
  onClick: () => void
  disabled: boolean
}) => (
  <Button
    type="button"
    disabled={isPending || disabled}
    onClick={onClick}
    className="h-10 px-14 text-sm font-semibold rounded-lg bg-[#D4A52D] hover:bg-[#BF9326] text-white shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
  >
    {isPending ? 'Transfiriendo...' : 'Transferir'}
  </Button>
)

// ─────────────────────────────────────────────────────────────
// Wrapper
// ─────────────────────────────────────────────────────────────
export const TransferModal = ({
  open,
  onClose,
  onSuccess,
}: TransferModalProps) => {
  const { data, isLoading, isError, error } = useTransferFormData()
  const formData = data as TransferFormData | undefined

  if (isLoading) {
    return (
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="max-w-md bg-white rounded-3xl p-6">
          <p className="text-sm text-gray-500">Cargando configuración...</p>
        </DialogContent>
      </Dialog>
    )
  }

  if (isError || !formData?.tipoSeguimiento) {
    return (
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="max-w-md bg-white rounded-3xl p-6 space-y-2">
          <p className="text-sm font-bold text-red-600">
            No se pudo cargar el formulario de transferencia
          </p>
          <p className="text-xs text-gray-500">
            {(error as Error)?.message ?? 'Respuesta inválida del backend'}
          </p>
        </DialogContent>
      </Dialog>
    )
  }

  if (formData.tipoSeguimiento === 'INDIVIDUAL') {
    return (
      <IndividualTransferModal
        open={open}
        onClose={onClose}
        formData={formData}
        onSuccess={onSuccess}
      />
    )
  }

  return (
    <RodeoTransferModal
      open={open}
      onClose={onClose}
      formData={formData}
      onSuccess={onSuccess}
    />
  )
}

// ─────────────────────────────────────────────────────────────
// RODEO / RODEO_UNICO
// ─────────────────────────────────────────────────────────────
interface RodeoTransferModalProps {
  open: boolean
  onClose: () => void
  formData: TransferFormData
  onSuccess?: (result?: TransferSuccessResult) => void
}

const RodeoTransferModal = ({
  open,
  onClose,
  formData,
  onSuccess,
}: RodeoTransferModalProps) => {
  const rodeos = formData.rodeos ?? []
  const tipoSeguimiento = formData.tipoSeguimiento

  const [origenId, setOrigenId] = useState('')
  const [destinoId, setDestinoId] = useState('')
  const [razaId, setRazaId] = useState('')
  const [cantidades, setCantidades] = useState<Record<string, string>>({})
  const [plazos, setPlazos] = useState<Record<string, string>>({})
  const [observacion, setObservacion] = useState('')
  const [error, setError] = useState<string | null>(null)

  const { mutateAsync, isPending } = useTransferRodeo()
  const queryClient = useQueryClient()

  const rodeoOrigen = rodeos.find((r) => r.idRodeo === origenId)
  const razas = rodeoOrigen?.razas ?? []

  const rodeoDestino = rodeos.find((r) => r.idRodeo === destinoId)
  const categoriaDestino = getCategoriaByRodeo(rodeoDestino?.TipoRodeo.value)
  const { motivos, causas, motivo, causa, setMotivo, setCausa, resetReasons } =
    useTransferReasons(formData, categoriaDestino)

  const rodeoOptions = (excludeId?: string): FormOption[] =>
    rodeos
      .filter((r) => r.idRodeo !== excludeId)
      .map((r) => ({
        value: r.idRodeo,
        label: `${r.TipoRodeo.label} · ${r.cantVacas} cab.`,
      }))

  const handleOrigenChange = (value: string) => {
    setOrigenId(value)
    setRazaId('')
    setCantidades({})
    setPlazos({})
  }

  const resetForm = () => {
    setOrigenId('')
    setDestinoId('')
    setRazaId('')
    setCantidades({})
    setPlazos({})
    resetReasons()
    setObservacion('')
    setError(null)
  }

  const handleClose = () => {
    if (isPending) return
    resetForm()
    onClose()
  }

  const setCant = (id: string, v: string) =>
    setCantidades((prev) => ({ ...prev, [id]: v.replace(/\D/g, '') }))
  const setPlazo = (id: string, v: string) =>
    setPlazos((prev) => ({ ...prev, [id]: v.replace(/\D/g, '') }))

  // BUG 2 FIX: validación derivada para habilitar/deshabilitar el botón
  const razaSel = razas.find((r) => r.idRaza === razaId)
  const cantSeleccionada = Number(cantidades[razaId] || 0)
  const cantValida =
    !!razaSel && cantSeleccionada > 0 && cantSeleccionada <= razaSel.cantVacas
  const isTransferDisabled =
    !origenId ||
    !destinoId ||
    origenId === destinoId ||
    !razaId ||
    !cantValida ||
    !motivo ||
    !causa

  const handleTransfer = async () => {
    setError(null)
    if (isTransferDisabled) return
    if (!origenId) return setError('Elegí el estado de origen')
    if (!destinoId) return setError('Elegí el estado de destino')
    if (origenId === destinoId)
      return setError('Origen y destino deben ser distintos')
    if (!razaId) return setError('Elegí una raza')

    if (!razaSel) return setError('Raza inválida')
    if (!cantSeleccionada || cantSeleccionada <= 0)
      return setError('Cantidad inválida')
    if (cantSeleccionada > razaSel.cantVacas)
      return setError(
        `Máximo ${razaSel.cantVacas} cabezas para ${razaSel.nombre.label}`
      )
    if (!motivo) return setError('Elegí una causa')
    if (!causa) return setError('Elegí un motivo')

    try {
      const dias = Number(plazos[razaId] || 0)
      const rodeoPayload = {
        tipo: 'TRANSFERENCIA',
        motivo: motivo as any,
        causa,
        tipoSeguimiento: tipoSeguimiento as 'RODEO' | 'RODEO_UNICO',
        origen: origenId,
        destino: destinoId,
        animal: { raza: razaId, cantVacas: cantSeleccionada },
        retorno: calcularRetorno(dias),
        observacion: observacion || undefined,
      } as any

      if (typeof window !== 'undefined' && !navigator.onLine) {
        submitTransferOffline(queryClient, rodeoPayload)
        resetForm()
        onSuccess?.({ origen: origenId, destino: destinoId })
        onClose()
        return
      }
      await mutateAsync(rodeoPayload)
      resetForm()
      onSuccess?.({ origen: origenId, destino: destinoId })
      onClose()
    } catch (e) {
      const err = e as any
      setError(
        err?.response?.data?.message ?? err?.message ?? 'Error al transferir'
      )
    }
  }

  return (
    <ModalShell
      open={open}
      // BUG 1 FIX: título coherente con la acción (antes "Inventario de Rodeos")
      title="Nueva Transferencia"
      onClose={handleClose}
      footer={
        <TransferButton
          isPending={isPending}
          onClick={handleTransfer}
          disabled={isTransferDisabled}
        />
      }
    >
      <SelectField
        label="Estado Origen"
        value={origenId}
        onChange={handleOrigenChange}
        options={rodeoOptions()}
      />
      <SelectField
        label="Estado Destino"
        value={destinoId}
        onChange={setDestinoId}
        options={rodeoOptions(origenId)}
      />

      <div className="rounded-lg border border-slate-400 bg-[#EDEDED] p-3 max-h-[240px] overflow-y-auto">
        <div className="grid grid-cols-[1fr_60px_84px] gap-2 text-xs text-gray-900 pb-2">
          <span>Seleccionar animal</span>
          <span className="text-center">Cantidad</span>
          <span className="text-center leading-tight">Plazos de Retorno</span>
        </div>

        {razas.length === 0 && (
          <p className="py-2 text-xs text-slate-500">
            {origenId
              ? 'Sin razas cargadas en este rodeo'
              : 'Elegí un origen para ver las razas'}
          </p>
        )}

        {razas.map((r, i) => {
          const selected = razaId === r.idRaza
          const blocked = razaId !== '' && !selected
          return (
            <div
              key={r.idRaza}
              className={`grid grid-cols-[1fr_60px_84px] items-center gap-2 py-1.5 transition-opacity ${blocked ? 'opacity-40' : ''}`}
            >
              <label
                className={`flex items-center gap-2 min-w-0 ${blocked ? 'cursor-not-allowed' : 'cursor-pointer'}`}
              >
                <input
                  type="radio"
                  name="raza"
                  value={r.idRaza}
                  checked={selected}
                  onChange={() => setRazaId(r.idRaza)}
                  disabled={blocked}
                  className={radioCls}
                />
                <span className="text-xs text-gray-900 truncate">
                  {String(i + 1).padStart(3, '0')} - {r.nombre.label}
                </span>
              </label>
              <Input
                inputMode="numeric"
                placeholder="000"
                value={cantidades[r.idRaza] ?? ''}
                onChange={(e) => setCant(r.idRaza, e.target.value)}
                disabled={!selected}
                className="h-7 rounded-md border-0 bg-[#E6ECF4] text-center text-xs px-1 text-slate-500 placeholder:text-slate-400 disabled:opacity-100 disabled:cursor-default"
              />
              <DaysInput
                value={plazos[r.idRaza] ?? ''}
                onChange={(v) => setPlazo(r.idRaza, v)}
                disabled={!selected}
              />
            </div>
          )
        })}
      </div>

      <SelectField
        label="Causa"
        value={motivo}
        onChange={setMotivo}
        disabled={motivos.length === 0}
        placeholder={motivos.length ? 'Seleccionar' : 'Elegí destino primero'}
        options={motivos}
      />

      <SelectField
        label="Motivo"
        value={causa}
        onChange={setCausa}
        disabled={!motivo}
        placeholder={motivo ? 'Seleccionar' : 'Elegí causa primero'}
        options={causas}
      />

      <div className="space-y-1.5">
        <Label className={labelCls}>Observación</Label>
        <Textarea
          className="rounded-lg border-0 bg-white shadow-none resize-none h-24 text-sm"
          value={observacion}
          onChange={(e) => setObservacion(e.target.value)}
        />
      </div>

      {error && (
        <p className="text-xs text-red-600 bg-red-50 rounded-lg px-3 py-2">
          {error}
        </p>
      )}
    </ModalShell>
  )
}

// ─────────────────────────────────────────────────────────────
// INDIVIDUAL (Muestra los datos REALES del backend)
// ─────────────────────────────────────────────────────────────
interface IndividualTransferModalProps {
  open: boolean
  onClose: () => void
  formData: TransferFormData
  onSuccess?: (result?: TransferSuccessResult) => void
}

const CATEGORIAS: FormOption[] = [
  { value: 'ORDENE', label: 'Ordeñe' },
  { value: 'SECAS', label: 'Secas' },
]

const IndividualTransferModal = ({
  open,
  onClose,
  formData,
  onSuccess,
}: IndividualTransferModalProps) => {
  const animales = useMemo(() => {
    const list = formData.animales ?? []
    return [...list].sort((x, y) =>
      `${x.codigo ?? ''}${x.nombre ?? ''}`.localeCompare(
        `${y.codigo ?? ''}${y.nombre ?? ''}`
      )
    )
  }, [formData.animales])

  const [animalId, setAnimalId] = useState('')
  const [origen, setOrigen] = useState('')
  const [destino, setDestino] = useState('')
  const [plazo, setPlazo] = useState('')
  const [observacion, setObservacion] = useState('')
  const [error, setError] = useState<string | null>(null)

  const { mutateAsync, isPending } = useTransferRodeo()
  const queryClient = useQueryClient()
  const { motivos, causas, motivo, causa, setMotivo, setCausa, resetReasons } =
    useTransferReasons(formData, destino as CategoriaDestino | '')

  const resetForm = () => {
    setAnimalId('')
    setOrigen('')
    setDestino('')
    setPlazo('')
    resetReasons()
    setObservacion('')
    setError(null)
  }

  const handleClose = () => {
    if (isPending) return
    resetForm()
    onClose()
  }

  const handleSelectAnimal = (a: AnimalFormData) => {
    setAnimalId(a.idAnimal)
    // Autocompletar el Origen basándonos en la categoría del backend
    const catValue =
      typeof a.categoria === 'string' ? a.categoria : a.categoria?.value
    if (catValue) {
      setOrigen(catValue)
      setDestino(catValue === 'SECAS' ? 'ORDENE' : 'SECAS')
    }
  }

  // BUG 2 FIX: validación derivada para habilitar/deshabilitar el botón
  const isTransferDisabled =
    !animalId || !origen || !destino || origen === destino || !motivo || !causa

  const handleTransfer = async () => {
    setError(null)
    if (isTransferDisabled) return
    if (!animalId) return setError('Elegí un animal')
    if (!origen) return setError('Elegí la categoría de origen')
    if (!destino) return setError('Elegí la categoría de destino')
    if (origen === destino)
      return setError('Origen y destino deben ser distintos')
    if (!motivo) return setError('Elegí una causa')
    if (!causa) return setError('Elegí un motivo')

    try {
      const dias = Number(plazo || 0)
      const payload = {
        tipo: 'TRANSFERENCIA',
        motivo: motivo as any,
        causa,
        tipoSeguimiento: 'INDIVIDUAL',
        origen,
        destino,
        animal: { id: animalId, categoria: origen },
        retorno: calcularRetorno(dias),
        observacion: observacion || undefined,
      }

      if (typeof window !== 'undefined' && !navigator.onLine) {
        submitTransferOffline(queryClient, payload as any)
        resetForm()
        onSuccess?.({ animalId, origen, destino })
        onClose()
        return
      }
      await mutateAsync(payload as any)
      resetForm()
      onSuccess?.({ animalId, origen, destino })
      onClose()
    } catch (e) {
      const err = e as any
      setError(
        err?.response?.data?.message ?? err?.message ?? 'Error al transferir'
      )
    }
  }

  return (
    <ModalShell
      open={open}
      title="Nueva Transferencia"
      onClose={handleClose}
      footer={
        <TransferButton
          isPending={isPending}
          onClick={handleTransfer}
          disabled={isTransferDisabled}
        />
      }
    >
      <SelectField
        label="Estado Origen"
        value={origen}
        onChange={setOrigen}
        options={CATEGORIAS}
      />
      <SelectField
        label="Estado Destino"
        value={destino}
        onChange={setDestino}
        options={CATEGORIAS.filter((c) => c.value !== origen)}
      />

      <div className="rounded-lg border border-slate-400 bg-[#EDEDED] p-3 max-h-[240px] overflow-y-auto">
        <div className="grid grid-cols-[1fr_64px_84px] gap-2 text-xs text-gray-900 pb-2">
          <span>Seleccionar animal</span>
          <span />
          <span className="text-center leading-tight">Plazos de Retorno</span>
        </div>

        {animales.length === 0 && (
          <p className="py-2 text-xs text-slate-500">
            No hay animales disponibles
          </p>
        )}

        {animales.map((a) => {
          const selected = animalId === a.idAnimal
          return (
            <div
              key={a.idAnimal}
              className="grid grid-cols-[1fr_64px_84px] items-center gap-2 py-1.5"
            >
              <label className="flex items-center gap-2 min-w-0 cursor-pointer">
                <input
                  type="radio"
                  name="animal"
                  value={a.idAnimal}
                  checked={selected}
                  onChange={() => handleSelectAnimal(a)}
                  className={radioCls}
                />
                <span className="text-xs text-gray-900 truncate">
                  {a.codigo} - {a.nombre || 'Sin nombre'}
                </span>
              </label>
              <span className="text-[11px] text-slate-500 text-center truncate">
                {getEstadoDisplay(a)}
              </span>
              <DaysInput
                value={selected ? plazo : ''}
                onChange={setPlazo}
                disabled={!selected}
              />
            </div>
          )
        })}
      </div>

      <SelectField
        label="Causa"
        value={motivo}
        onChange={setMotivo}
        disabled={motivos.length === 0}
        placeholder={motivos.length ? 'Seleccionar' : 'Elegí destino primero'}
        options={motivos}
      />

      <SelectField
        label="Motivo"
        value={causa}
        onChange={setCausa}
        disabled={!motivo}
        placeholder={motivo ? 'Seleccionar' : 'Elegí causa primero'}
        options={causas}
      />

      <div className="space-y-1.5">
        <Label className={labelCls}>Observación</Label>
        <Textarea
          className="rounded-lg border-0 bg-white shadow-none resize-none h-24 text-sm"
          value={observacion}
          onChange={(e) => setObservacion(e.target.value)}
        />
      </div>

      {error && (
        <p className="text-xs text-red-600 bg-red-50 rounded-lg px-3 py-2">
          {error}
        </p>
      )}
    </ModalShell>
  )
}

export default TransferModal
