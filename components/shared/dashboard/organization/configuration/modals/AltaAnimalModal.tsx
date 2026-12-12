'use client'

import { Loader2 } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useAltaForm } from '@/hooks/establishment/useAltaForm'

interface Props {
  open: boolean
  onClose: () => void
  onSuccess?: () => void
  motivoInicial?: string
}

interface Option {
  value: string
  label: string
}

const CATEGORIAS_FIJAS: Option[] = [
  { value: 'ORDENE', label: 'Ordeñe' },
  { value: 'SECAS', label: 'Secas' },
]

// Estilos visuales idénticos al Figma
const LABEL = 'text-sm font-medium text-slate-900 mb-1.5 block'
const TRIGGER =
  'h-10 data-[size=default]:h-10 w-full rounded-lg border-none bg-white text-sm text-slate-900 data-placeholder:text-slate-400 focus:ring-2 focus:ring-[#659711] disabled:opacity-100 disabled:cursor-default'
const INPUT =
  'h-10 w-full rounded-lg border-none bg-white text-sm text-slate-900 placeholder:text-slate-400 focus-visible:ring-2 focus-visible:ring-[#659711]'
const TEXTAREA =
  'w-full resize-none rounded-lg border-none bg-white px-3 py-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus-visible:ring-2 focus-visible:ring-[#659711]'
const CONTENT =
  'max-h-[calc(100dvh-2rem)] gap-5 overflow-y-auto bg-[#F0F0F0] p-6 sm:max-w-[480px] [&>button]:hidden rounded-xl [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden'

// ─────────────────────────────────────────────────────────────
// Select reutilizable: mismo tamaño en todos los campos
// ─────────────────────────────────────────────────────────────
interface SelectFieldProps {
  label: string
  value: string
  onChange: (value: string) => void
  options?: Option[]
  className?: string
  disabled?: boolean
  emptyText?: string
}

const SelectField = ({
  label,
  value,
  onChange,
  options,
  className,
  disabled,
  emptyText = 'Sin opciones disponibles',
}: SelectFieldProps) => {
  // Radix lanza error si un SelectItem tiene value vacío, así que se descartan
  const validOptions = (options ?? []).filter((o) => o && o.value)

  return (
    <div className={className}>
      <label className={LABEL}>{label}</label>
      <Select value={value} onValueChange={onChange} disabled={disabled}>
        <SelectTrigger className={TRIGGER}>
          <SelectValue placeholder="Seleccionar" />
        </SelectTrigger>
        <SelectContent position="popper" className="z-[9999] max-h-60">
          {validOptions.length === 0 ? (
            <div className="px-3 py-2 text-xs text-slate-400">{emptyText}</div>
          ) : (
            validOptions.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))
          )}
        </SelectContent>
      </Select>
    </div>
  )
}

export function AltaAnimalModal({
  open,
  onClose,
  onSuccess,
  motivoInicial,
}: Props) {
  const f = useAltaForm({ open, onClose, onSuccess, motivoInicial })

  const bloqueado =
    f.submitting || f.loadingForm || !!f.formError || f.sinOpciones

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className={CONTENT}>
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-slate-900">
            Registro de Alta
          </DialogTitle>
        </DialogHeader>

        {f.loadingForm ? (
          <div className="flex h-32 items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-[#659711]" />
          </div>
        ) : f.formError ? (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {f.formError}
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {f.sinOpciones && (
              <p className="rounded-lg bg-amber-50 p-2.5 text-xs text-amber-800 sm:col-span-2">
                El backend no devolvió motivos para este formulario.
              </p>
            )}

            <SelectField
              className="sm:col-span-2"
              label="Motivo"
              value={f.motivo}
              onChange={f.setMotivo}
              options={f.motivos}
            />

            <SelectField
              className="sm:col-span-2"
              label="Destino"
              value={f.destino}
              onChange={f.setDestino}
              options={f.opcionesDestino}
            />

            {/* ───── MODO INDIVIDUAL (animal por animal) ───── */}
            {f.esIndividual && (
              <>
                <div>
                  <label className={LABEL}>ID / RP</label>
                  <Input
                    className={INPUT}
                    placeholder="Ingresar"
                    value={f.animal.codigo}
                    onChange={(e) => f.setCampoAnimal('codigo', e.target.value)}
                  />
                </div>

                <div>
                  <label className={LABEL}>Nombre</label>
                  <Input
                    className={INPUT}
                    placeholder="Ingresar"
                    value={f.animal.nombre}
                    onChange={(e) => f.setCampoAnimal('nombre', e.target.value)}
                  />
                </div>

                <SelectField
                  label="Categoría"
                  value={f.animal.categoria}
                  onChange={(v) => f.setCampoAnimal('categoria', v)}
                  options={f.categorias}
                />

                <SelectField
                  label="Estado"
                  value={f.animal.estado}
                  onChange={(v) => f.setCampoAnimal('estado', v)}
                  options={f.estadosIndividual}
                />

                <SelectField
                  className="sm:col-span-2"
                  label="Raza"
                  value={f.animal.raza}
                  onChange={(v) => f.setCampoAnimal('raza', v)}
                  options={f.razas}
                />
              </>
            )}

            {/* ───── MODO RODEO / RODEO ÚNICO ───── */}
            {!f.esIndividual && (
              <>
                {/* La categoría se deduce del rodeo destino */}
                <SelectField
                  label="Categoría"
                  value={f.categoriaRodeo}
                  onChange={() => {}}
                  options={CATEGORIAS_FIJAS}
                  disabled
                />

                <SelectField
                  label="Estado"
                  value={f.rodeoAnimal.estado}
                  onChange={(v) => f.setCampoRodeo('estado', v)}
                  options={f.estadosRodeo}
                  emptyText={
                    f.destino
                      ? 'Sin opciones disponibles'
                      : 'Elegí el destino primero'
                  }
                />

                <SelectField
                  className="sm:col-span-2"
                  label="Raza"
                  value={f.rodeoAnimal.raza}
                  onChange={(v) => f.setCampoRodeo('raza', v)}
                  options={f.razas}
                />
              </>
            )}

            <div className="sm:col-span-2 mt-2">
              <label className={LABEL}>Observación</label>
              <textarea
                rows={4}
                className={TEXTAREA}
                value={f.observacion}
                onChange={(e) => f.setObservacion(e.target.value)}
              />
            </div>
          </div>
        )}

        {/* Error + Botones */}
        <div className="flex flex-col gap-3 mt-2">
          {f.error && !f.loadingForm && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
              {f.error}
            </p>
          )}
          <div className="grid grid-cols-2 gap-4">
            <Button
              variant="outline"
              className="h-11 rounded-lg border-2 border-slate-900 bg-white text-sm font-bold text-slate-900 hover:bg-slate-50"
              onClick={onClose}
              disabled={f.submitting}
            >
              Cancelar
            </Button>
            <Button
              onClick={f.submit}
              disabled={bloqueado}
              className="h-11 rounded-lg bg-[#659711] text-sm font-bold text-white hover:bg-[#537d0d]"
            >
              {f.submitting ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                'Alta'
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
