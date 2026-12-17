'use client'

import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { ConnectionErrorModal } from '@/components/ConnectionErrorModal'
import { useCostCategories } from '@/hooks/generalCost/useCostCategories'
import { useGeneralCostForm } from '@/hooks/generalCost/useGeneralCostForm'
import {
  COST_DESCRIPTION_MAX,
  CostToEdit,
  getCostDateRange,
} from '@/types/generalCost'
import { Controller } from 'react-hook-form'

interface RegisterNewCostProps {
  open: boolean
  costToEdit?: CostToEdit | null
  onClose: () => void
  onOpen?: () => void
}

const RegisterNewCost = ({
  open,
  costToEdit,
  onClose,
  onOpen,
}: RegisterNewCostProps) => {
  // Rango de fechas calculado con la fecha local de hoy
  const { min: minDate, max: maxDate } = getCostDateRange()
  const { categories } = useCostCategories()
  const {
    register,
    control,
    errors,
    onSubmit,
    isEditing,
    busy,
    showConnectionError,
    retry,
    cancelRetry,
  } = useGeneralCostForm({ open, costToEdit, onClose, onOpen })

  return (
    <>
      <Dialog open={open} onOpenChange={(value) => !value && onClose()}>
        {/* [&>button]:hidden oculta la X automática del diálogo; usamos la del diseño */}
        <DialogContent className="w-full max-w-125 bg-white rounded-xl p-0 overflow-hidden gap-0 border-gray-200 [&>button]:hidden">
          <DialogHeader className="px-6 pt-5 pb-3">
            <div className="flex items-start gap-4">
              {/* Espaciador para que el título quede centrado */}
              <span className="w-9 shrink-0" aria-hidden />
              <DialogTitle className="flex-1 text-center text-2xl font-extrabold uppercase text-gray-900">
                {isEditing ? 'Editar gasto' : 'Nuevo gasto'}
              </DialogTitle>
              <button
                type="button"
                onClick={onClose}
                disabled={busy}
                aria-label="Cerrar"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-gray-200 bg-white text-gray-700 shadow-sm transition-colors hover:bg-gray-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </DialogHeader>

          {/* noValidate: evita el globo nativo del navegador y deja que zod muestre los errores debajo de cada campo */}
          <form
            onSubmit={onSubmit}
            noValidate
            className="px-6 pb-5 pt-2 space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-[2fr_1fr] gap-4">
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-gray-900">
                  Tipo de gasto
                </Label>
                <Controller
                  name="tipoCosto"
                  control={control}
                  render={({ field }) => (
                    <Select
                      value={field.value ?? ''}
                      onValueChange={field.onChange}
                      disabled={busy}
                    >
                      <SelectTrigger className="w-full data-[size=default]:h-11 rounded-xl border-slate-100 bg-white shadow-md">
                        <SelectValue placeholder="Seleccionar tipo de gasto" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {/* Las categorías vienen del endpoint (con respaldo local si no hay conexión) */}
                          {categories.map((category) => (
                            <SelectItem
                              key={category.value}
                              value={category.value}
                            >
                              {category.label}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.tipoCosto && (
                  <span className="text-[11px] text-red-500 font-medium">
                    {errors.tipoCosto.message}
                  </span>
                )}
              </div>

              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-gray-900">
                  Fecha
                </Label>
                <Input
                  id="fecha"
                  type="date"
                  min={isEditing ? undefined : minDate}
                  max={maxDate}
                  className="h-11 rounded-xl border-slate-100 bg-white shadow-md"
                  {...register('fecha')}
                  disabled={busy}
                />
                {errors.fecha && (
                  <span className="text-[11px] text-red-500 font-medium">
                    {errors.fecha.message}
                  </span>
                )}
              </div>
              {/* Hora: pendiente hasta que el backend la integre.
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-gray-900">
                  Hora
                </Label>
                <Input
                  type="time"
                  className="h-10 rounded-lg border-0 bg-slate-100 shadow-none"
                  disabled={busy}
                />
              </div>
              */}
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-gray-900">
                Descripción
              </Label>
              <Textarea
                id="descripcion"
                placeholder="Ej:Compra balanceado alta proteína (20 tn)"
                rows={3}
                maxLength={COST_DESCRIPTION_MAX}
                className="min-w-0 field-sizing-fixed resize-none break-all rounded-xl border-slate-100 bg-white shadow-md"
                {...register('descripcion')}
                disabled={busy}
              />
              {errors.descripcion && (
                <span className="text-[11px] text-red-500 font-medium">
                  {errors.descripcion.message}
                </span>
              )}
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-gray-900">Valor</Label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-500 font-medium">
                  $
                </span>
                <Input
                  id="monto"
                  type="number"
                  step="0.01"
                  min="0"
                  className="h-11 pl-8 rounded-xl border-slate-100 bg-white shadow-md"
                  {...register('monto')}
                  disabled={busy}
                />
              </div>
              {errors.monto && (
                <span className="text-[11px] text-red-500 font-medium">
                  {errors.monto.message}
                </span>
              )}
            </div>

            <div className="flex gap-4 pt-1">
              <Button
                type="button"
                variant="outline"
                className="flex-1 h-11 rounded-lg border-gray-200 bg-white text-black font-bold hover:bg-gray-50"
                onClick={onClose}
                disabled={busy}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                className="flex-1 h-11 rounded-lg bg-[#2a8459] hover:bg-[#226b48] text-white font-bold"
                disabled={busy}
              >
                {busy
                  ? 'Guardando...'
                  : isEditing
                    ? 'Guardar cambios'
                    : 'Agregar Gasto'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      <ConnectionErrorModal
        open={showConnectionError}
        onRetry={retry}
        onCancel={cancelRetry}
      />
    </>
  )
}

export default RegisterNewCost
