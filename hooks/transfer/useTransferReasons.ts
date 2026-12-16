import { useState } from 'react'

export type CategoriaDestino = 'ORDENE' | 'SECAS'

export interface ReasonOption {
  value: string
  label: string
}

export interface MotivoPorDestino extends ReasonOption {
  causas: ReasonOption[]
}

export interface TransferReasonsData {
  motivosPorDestino?: Partial<Record<CategoriaDestino, MotivoPorDestino[]>>
  // Formato anterior: respaldo si el backend aún no envía motivosPorDestino
  motivos?: ReasonOption[]
  causas?: Record<string, string[]>
}

const TIPOS_RODEO_SECOS = ['VACAS_SECAS', 'UNICO_SECA']

// En rodeo el destino es un uuid: la categoría sale del tipo de rodeo
export const getCategoriaByRodeo = (
  tipoRodeo?: string
): CategoriaDestino | '' => {
  if (!tipoRodeo) return ''
  return TIPOS_RODEO_SECOS.includes(tipoRodeo) ? 'SECAS' : 'ORDENE'
}

const formatLabel = (value: string) => {
  const text = value.replace(/_/g, ' ').toLowerCase()
  return text.charAt(0).toUpperCase() + text.slice(1)
}

const getMotivos = (
  data: TransferReasonsData,
  categoria: CategoriaDestino | ''
): MotivoPorDestino[] => {
  if (!categoria) return []
  if (data.motivosPorDestino) return data.motivosPorDestino[categoria] ?? []
  return (data.motivos ?? []).map((m) => ({
    ...m,
    causas: (data.causas?.[m.value] ?? []).map((c) => ({
      value: c,
      label: formatLabel(c),
    })),
  }))
}

export function useTransferReasons(
  data: TransferReasonsData,
  categoria: CategoriaDestino | ''
) {
  const [selectedMotivo, setSelectedMotivo] = useState('')
  const [selectedCausa, setSelectedCausa] = useState('')

  const motivos = getMotivos(data, categoria)
  // Si cambia el destino y la selección ya no existe, queda vacía
  const motivoActual = motivos.find((m) => m.value === selectedMotivo)
  const causas = motivoActual?.causas ?? []
  const causa = causas.some((c) => c.value === selectedCausa)
    ? selectedCausa
    : ''

  const setMotivo = (value: string) => {
    setSelectedMotivo(value)
    setSelectedCausa('')
  }

  return {
    motivos,
    causas,
    motivo: motivoActual?.value ?? '',
    causa,
    setMotivo,
    setCausa: setSelectedCausa,
    resetReasons: () => setMotivo(''),
  }
}
