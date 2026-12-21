'use client'
import ComparacionHistorica from '@/components/shared/dashboard/ComparacionHistorica'
import DailyProductionLog from '@/components/shared/dashboard/DailyProductionLog'
import AlertsSection from '@/components/shared/dashboard/AlertsSection'
import { useCurrentMonth } from '@/hooks/dashboard/useCurrentMonth'
import { useDashboardCards } from '@/hooks/dashboard/useDashboardCards'
import { useCurrentUser } from '@/hooks/auth/useCurrentUser'
import { StatCard } from '@/components/shared/StatCard'
import { useEstablishment } from '@/hooks/establishment/useEstablishment'
import { useParams } from 'next/navigation'
import { Info, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'

const Dashboard = () => {
  const { data, isPending, isError, error, refetch, isRefetching } =
    useCurrentMonth()
  const params = useParams()
  const estId = params?.id as string
  const { data: establishment } = useEstablishment({
    id: estId,
  })
  const { data: currentUser } = useCurrentUser()
  const primerNombre = currentUser?.data?.nombre?.split(' ')[0]

  // GET /dashboard/mes-actual: una sola llamada alimenta las 5 cards
  const { cards, errorMessage } = useDashboardCards({ data, isPending, error })

  return (
    <div className="space-y-6 w-full max-w-full overflow-x-hidden">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-6">
        <div>
          <p className="text-muted-foreground text-xs sm:text-sm">
            Dashboard /{' '}
            {establishment?.data.establecimiento?.nombre || 'Establecimiento'}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#252525] tracking-tight">
            {primerNombre ? `¡Bienvenido ${primerNombre}!` : 'Reporte Mensual'}
          </h1>
        </div>
      </div>

      {isError && (
        <div className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            <div>
              <p className="text-sm font-semibold text-amber-900">
                No se pudo mostrar el resumen del mes
              </p>
              <p className="text-sm text-amber-800">
                {errorMessage ??
                  'Puede ser una cuenta nueva sin registros, o que el precio de mercado no esté disponible en este momento.'}
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isRefetching}
            className="shrink-0 bg-white"
          >
            <RefreshCw
              className={`mr-2 h-4 w-4 ${isRefetching ? 'animate-spin' : ''}`}
            />
            Reintentar
          </Button>
        </div>
      )}

      {/* Grid de 5 tarjetas, como en el diseño */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
        <StatCard
          title="Líquidos"
          isPending={isPending}
          {...cards.litros}
          unit="L"
        />

        <StatCard
          title="Mermas totales"
          isPending={isPending}
          {...cards.mermas}
          unit="L"
        />

        <StatCard
          title="Costos totales"
          isPending={isPending}
          {...cards.costos}
          unit="$ "
        />

        {/* Sin variación en el backend; puede ser negativo */}
        <StatCard
          title="Litros Libres"
          isPending={isPending}
          {...cards.litrosLibres}
          unit="L"
        />

        {/* TODO Bug 3: agregar href cuando se confirme a dónde lleva el detalle */}
        <StatCard
          title="Precio de mercado hoy"
          isPending={isPending}
          {...cards.precioMercado}
          unit="$ "
        />
      </div>

      <div className="flex flex-col lg:flex-row gap-6 w-full">
        <div className="flex-1 flex flex-col gap-6 min-w-0">
          {/* GET /dashboard/grafico (cantidad y mermas) */}
          <ComparacionHistorica />
          <DailyProductionLog />
        </div>

        <aside className="w-full lg:w-80 shrink-0">
          <AlertsSection />
        </aside>
      </div>
    </div>
  )
}

export default Dashboard
