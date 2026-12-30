import { getCurrentMonth } from '@/utils/api/dashboard.api'
import { queryKeys } from '@/utils/queryKeys'
import { MesActualData } from '@/types/dashboard'
import { useQuery } from '@tanstack/react-query'
import { AxiosError } from 'axios'
import { useParams } from 'next/navigation'

export function useCurrentMonth() {
  const params = useParams()
  const orgId = params?.orgId as string | undefined
  const estId = params?.id as string | undefined
  const hasContext = !!orgId && !!estId

  return useQuery<MesActualData, AxiosError<{ message: string }>>({
    // La key incluye org y establecimiento para no mezclar datos entre tambos
    queryKey: [...queryKeys.dashboard.current(), orgId, estId],
    queryFn: async () => {
      const { data } = await getCurrentMonth()
      return data.data
    },
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 1,
    enabled: hasContext,
  })
}
