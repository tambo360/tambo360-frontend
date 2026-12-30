import { useEffect } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useConnectionError } from '@/hooks/connection/useConnectionError'
import { useCreateGeneralCost } from '@/hooks/generalCost/useCreateGeneralCost'
import { useUpdateGeneralCost } from '@/hooks/generalCost/useUpdateGeneralCost'
import { useErrorMessage } from '@/hooks/useErrorMessage'
import { GeneralCostType } from '@/types/enums'
import {
  CostToEdit,
  getCostDateRange,
  getGeneralCostSchema,
} from '@/types/generalCost'

interface UseGeneralCostFormProps {
  open: boolean
  costToEdit?: CostToEdit | null
  onClose: () => void
  onOpen?: () => void
}

// Valores iniciales: vacíos al crear, los del registro al editar
const getDefaultValues = (cost?: CostToEdit | null) => ({
  tipoCosto: cost?.tipoCosto as GeneralCostType,
  descripcion: cost?.descripcion ?? '',
  monto: cost ? String(cost.monto) : '',
  // La fecha se guarda a medianoche UTC: tomamos solo YYYY-MM-DD
  fecha: cost ? cost.fecha.slice(0, 10) : getCostDateRange().max,
})

export function useGeneralCostForm({
  open,
  costToEdit,
  onClose,
  onOpen,
}: UseGeneralCostFormProps) {
  const isEditing = !!costToEdit
  const originalDate = costToEdit?.fecha.slice(0, 10)

  const create = useCreateGeneralCost()
  const update = useUpdateGeneralCost()
  const { showErrorMessage } = useErrorMessage()
  const {
    showConnectionError,
    handleSubmitWithConnectionCheck,
    retry,
    dismiss,
  } = useConnectionError({
    onServerError: showErrorMessage,
    closeParentDialog: onClose,
    openParentDialog: onOpen,
  })

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(getGeneralCostSchema(originalDate)),
    defaultValues: getDefaultValues(costToEdit),
  })

  // Cada vez que se abre el modal cargamos los valores que correspondan
  useEffect(() => {
    if (open) reset(getDefaultValues(costToEdit))
  }, [open, costToEdit, reset])

  const onSubmit = handleSubmit(
    handleSubmitWithConnectionCheck(async (data) => {
      const descripcion = data.descripcion?.trim() ?? ''
      const fecha = new Date(data.fecha).toISOString()

      if (costToEdit) {
        await update.mutateAsync({
          id: costToEdit.id,
          values: {
            tipoCosto: data.tipoCosto,
            monto: data.monto,
            // Se envía aunque esté vacía, para poder borrar la observación
            descripcion,
            // La fecha solo viaja si cambió
            ...(data.fecha !== originalDate && { fecha }),
          },
        })
      } else {
        await create.mutateAsync({
          values: {
            tipoCosto: data.tipoCosto,
            monto: data.monto,
            descripcion: descripcion || undefined,
            fecha,
          },
        })
      }
      onClose()
    })
  )

  return {
    register,
    control,
    errors,
    onSubmit,
    isEditing,
    busy: isSubmitting || create.isPending || update.isPending,
    showConnectionError,
    retry,
    cancelRetry: () => dismiss(() => reset()),
  }
}
