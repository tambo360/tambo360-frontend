import { GeneralCostType } from '@/types/enums'
import { GENERAL_COST_TYPE_LABELS } from '@/types/generalCost'
import { getCostCategories } from '@/utils/api/generalCost.api'
import { queryKeys } from '@/utils/queryKeys'
import { useQuery } from '@tanstack/react-query'

export interface CostCategoryOption {
  label: string
  value: GeneralCostType
}

const VALID_VALUES = Object.values(GeneralCostType) as string[]

// Respaldo local: se usa si el endpoint falla o no hay internet
const FALLBACK_CATEGORIES: CostCategoryOption[] = Object.values(
  GeneralCostType
).map((value) => ({
  value,
  label: GENERAL_COST_TYPE_LABELS[value] || value,
}))

export function useCostCategories() {
  const query = useQuery<CostCategoryOption[]>({
    queryKey: [...queryKeys.generalCost.all, 'categories'],
    queryFn: async () => {
      const { data } = await getCostCategories()
      const categorias: { label: string; value: string }[] =
        data?.data?.categorias ?? []
      // Solo categorías que el schema de zod conoce, para que no rechace el envío
      return categorias.filter((c) =>
        VALID_VALUES.includes(c.value)
      ) as CostCategoryOption[]
    },
    staleTime: 1000 * 60 * 60,
  })

  const categories = query.data?.length ? query.data : FALLBACK_CATEGORIES

  return { categories, isLoading: query.isPending }
}
