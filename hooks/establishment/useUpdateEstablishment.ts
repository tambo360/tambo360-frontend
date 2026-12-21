import { updateEstablishment } from '@/utils/api/establishment.api'
import { UpdateEstablishmentPayload } from '@/types/establishment'
import { queryKeys } from '@/utils/queryKeys'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { AxiosError } from 'axios'

export function useUpdateEstablishment() {
  const queryClient = useQueryClient()

  return useMutation<
    unknown,
    AxiosError<{ message?: string }>,
    UpdateEstablishmentPayload
  >({
    mutationFn: (payload: UpdateEstablishmentPayload) =>
      updateEstablishment(payload),

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.auth.currentUser }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.establishment.configuration(),
        }),
        queryClient.invalidateQueries({
          queryKey: ['establishment'],
        }),
      ])
    },
  })
}
