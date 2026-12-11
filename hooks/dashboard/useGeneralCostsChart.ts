import { getGeneralCostsChart } from '@/utils/api/dashboard.api'
import { GeneralCostsChart, GeneralCostsPeriod } from '@/types/dashboard'
import { queryKeys } from '@/utils/queryKeys'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { AxiosError } from 'axios'
import { useParams } from 'next/navigation'

export function useGeneralCostsChart(periodo: GeneralCostsPeriod) {
  const params = useParams()
  const orgId = params?.orgId as string | undefined
  const estId = params?.id as string | undefined
  const hasContext = !!orgId && !!estId

  return useQuery<GeneralCostsChart, AxiosError<{ message: string }>>({
    queryKey: queryKeys.dashboard.generalCostsChart(periodo),
    queryFn: async () => {
      const { data } = await getGeneralCostsChart(periodo)
      return data.data as GeneralCostsChart
    },
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: false,
    placeholderData: keepPreviousData,
    enabled: hasContext,
  })
}
