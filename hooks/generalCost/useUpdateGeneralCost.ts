import { UpdateGeneralCostRequest } from '@/types/generalCost'
import { updateGeneralCost } from '@/utils/api/generalCost.api'
import { queryKeys } from '@/utils/queryKeys'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { AxiosError, AxiosResponse } from 'axios'

export function useUpdateGeneralCost() {
  const queryClient = useQueryClient()
  return useMutation<
    AxiosResponse,
    AxiosError<{ message: string }>,
    { id: string; values: UpdateGeneralCostRequest }
  >({
    mutationFn: async ({ id, values }) => {
      const { data } = await updateGeneralCost(id, values)
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.generalCost.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.current() })
      queryClient.invalidateQueries({
        queryKey: queryKeys.dashboard.freeLiters(),
      })
    },
  })
}
