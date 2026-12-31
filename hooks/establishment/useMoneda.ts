import { useConfiguration } from '@/hooks/establishment/useConfiguration'

export function useMoneda() {
  const { data: config, isLoading } = useConfiguration()

  const moneda: 'ARS' | 'USD' = config?.data?.moneda === 'USD' ? 'USD' : 'ARS'
  // Mientras carga no mostramos símbolo, para que no aparezca "$" y luego cambie a "US$"
  const simbolo = isLoading ? '' : moneda === 'USD' ? 'US$' : '$'

  return { moneda, simbolo, isLoading }
}
