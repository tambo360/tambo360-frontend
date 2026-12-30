'use client'
import { useEstablishment } from '@/hooks/establishment/useEstablishment'
import { useUpdateEstablishment } from '@/hooks/establishment/useUpdateEstablishment'
import { useConfiguration } from '@/hooks/establishment/useConfiguration'
import {
  establishmentFormSchema,
  EstablishmentFormData,
} from '@/types/establishment'
import { TipoOrdenie } from '@/types/enums'
import { useParams } from 'next/navigation'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { AxiosError } from 'axios'

type ApiRecord = Record<string, unknown>

// Quita tildes y la ñ para comparar sin depender de cómo venga escrita
const sinTildes = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

// Lee un campo de la respuesta del backend aunque la clave tenga ñ o tildes
// (ej. "tipo_ordeñe" y "tipo_ordene" se tratan igual)
const leerCampo = (obj: ApiRecord, ...claves: string[]): unknown => {
  const buscadas = claves.map(sinTildes)
  const clave = Object.keys(obj).find((k) => buscadas.includes(sinTildes(k)))
  return clave ? obj[clave] : undefined
}

// Convierte el valor del backend (ej. "BALDE" o "balde") al valor del enum
const toTipoOrdenie = (raw: unknown): string => {
  const value = sinTildes(String(raw ?? '').trim()).replace(/\s+/g, '_')
  return Object.values(TipoOrdenie).find((t) => t === value) ?? ''
}

const toPositiveNumber = (raw: unknown, fallback: number): number => {
  const n = Number(raw)
  return Number.isFinite(n) && n > 0 ? n : fallback
}

const toOptionalNumber = (raw: unknown): number | undefined => {
  if (raw === null || raw === undefined || raw === '') return undefined
  const n = Number(raw)
  return Number.isFinite(n) && n >= 0 ? n : undefined
}

const toText = (raw: unknown): string => String(raw ?? '').trim()

export function useEstablishmentForm() {
  const params = useParams()
  const id = params?.id as string

  const { data: establishmentData, isLoading: isLoadingEstablishment } =
    useEstablishment({ id })
  const { data: config, isLoading: isLoadingConfig } = useConfiguration()
  const { mutateAsync: updateEstablishment, isPending } =
    useUpdateEstablishment()

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isDirty },
  } = useForm<EstablishmentFormData>({
    resolver: zodResolver(establishmentFormSchema),
    defaultValues: {
      nombre: '',
      // cuencaLechera: '',
      tipoOrdenie: '',
      ordenie_dia: 2,
      promLitros: 0,
      precioLitro: undefined,
      provincia: '',
      localidad: '',
    },
  })

  useEffect(() => {
    if (!establishmentData?.data) return
    const est = establishmentData.data?.establecimiento
    const cfg = (config?.data ?? {}) as ApiRecord

    reset({
      nombre: est?.nombre ?? '',
      // cuencaLechera: est?.provincia ?? '',
      tipoOrdenie: toTipoOrdenie(
        leerCampo(cfg, 'tipo_ordeñe', 'tipoOrdenie', 'tipo_ordenie')
      ),
      ordenie_dia: toPositiveNumber(
        leerCampo(cfg, 'ordeñe_por_dia', 'cantOrdenies', 'cantOrdenie'),
        1
      ),
      promLitros: toPositiveNumber(
        leerCampo(cfg, 'litros_por_dia', 'promLitros'),
        1
      ),
      precioLitro: toOptionalNumber(
        leerCampo(
          cfg,
          'precioLitro',
          'precio_litro',
          'precio_venta_leche',
          'precioVentaLeche',
          'precio_leche',
          'precioLeche'
        )
      ),
      // Si el establecimiento no trae la ubicación, usamos la del cuestionario
      // (el onboarding la guarda ahí) para no mandar vacío al guardar
      provincia: toText(est?.provincia) || toText(cfg.provincia),
      localidad: toText(est?.localidad) || toText(cfg.localidad),
    })
  }, [establishmentData, config, reset])

  // Radix Select puede emitir '' por su cuenta cuando el valor se carga después
  // del montaje. Se ignora para no borrar el dato guardado.
  const setSelectValue = (
    field: 'tipoOrdenie' | 'provincia' | 'localidad',
    value: string
  ) => {
    if (!value) return
    setValue(field, value, { shouldValidate: true, shouldDirty: true })
    // Al cambiar de provincia, la localidad anterior deja de ser válida
    if (field === 'provincia') {
      setValue('localidad', '', { shouldDirty: true })
    }
  }

  const onSubmit = async (data: EstablishmentFormData) => {
    try {
      await updateEstablishment({
        idEst:
          establishmentData?.data?.establecimiento?.idEstablecimiento ?? id,
        nombre: data.nombre,
        //cuenca_lechera: data.cuencaLechera,
        tipo_ordenie: data.tipoOrdenie,
        ordenie_dia: data.ordenie_dia,
        promLitros: data.promLitros,
        ...(data.precioLitro !== undefined
          ? { precioLitro: data.precioLitro }
          : {}),
        ubicacion: {
          provincia: data.provincia,
          localidad: data.localidad,
        },
      })
      reset(data)
      toast.success('Cambios guardados correctamente', {
        position: 'top-center',
        duration: 4000,
      })
    } catch (error) {
      const body = (
        error as AxiosError<{
          message?: string
          data?: Record<string, string> | null
        }>
      )?.response?.data

      // El backend manda el detalle por campo dentro de "data"
      // (ej. { ordenie_dia: "La cantidad de ordeñes por día no puede ser mayor a 3" })
      const detalleCampo =
        body?.data && typeof body.data === 'object'
          ? Object.values(body.data)[0]
          : undefined

      toast.error(
        detalleCampo ?? body?.message ?? 'No se pudieron guardar los cambios',
        { position: 'top-center' }
      )
    }
  }

  // Si la validación falla, avisamos en vez de quedarnos sin respuesta
  const onInvalid = () => {
    toast.error('Revisa los campos marcados en rojo antes de guardar', {
      position: 'top-center',
    })
  }

  const submitForm = handleSubmit(onSubmit, onInvalid)

  const onCancel = () => {
    reset()
  }

  return {
    register,
    handleSubmit,
    submitForm,
    setSelectValue,
    watch,
    errors,
    isDirty,
    isPending,
    isLoading: isLoadingEstablishment || isLoadingConfig,
    onSubmit,
    onCancel,
  }
}
