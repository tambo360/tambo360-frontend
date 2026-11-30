'use client'
import ComparacionHistorica from '@/components/shared/dashboard/ComparacionHistorica'
import GeneralCostsChart from '@/components/shared/dashboard/GeneralCostsChart'
import DailyProductionLog from '@/components/shared/dashboard/DailyProductionLog'
import AlertsSection from '@/components/shared/dashboard/AlertsSection'
import { useCurrentMonth } from '@/hooks/dashboard/useCurrentMonth'
import { useFreeLiters } from '@/hooks/dashboard/useFreeLiters'
import { useMarketPrice } from '@/hooks/dashboard/useMarketPrice'
import { useCurrentUser } from '@/hooks/auth/useCurrentUser'
import { StatCard } from '@/components/shared/StatCard'
import { useEstablishment } from '@/hooks/establishment/useEstablishment'
import { useParams } from 'next/navigation'

const Dashboard = () => {
  const { data, isPending } = useCurrentMonth()
  const {
    data: freeLiters,
    isPending: isFreeLitersPending,
    error: freeLitersError,
  } = useFreeLiters()
  const {
    data: marketPrice,
    isPending: isMarketPricePending,
    error: marketPriceError,
  } = useMarketPrice()
  const params = useParams()
  const estId = params?.id as string
  const { data: establishment } = useEstablishment({
    id: estId,
  })
  const { data: currentUser } = useCurrentUser()
  const primerNombre = currentUser?.data?.nombre?.split(' ')[0]

  // GET /dashboard/mes-actual: actual.{leches,quesos,mermas,costos},
  // variaciones.* (null si el mes previo es 0) y mesPrevio
  const actual = data?.data.actual
  const variaciones = data?.data.variaciones
  const comparacion = data?.data.mesPrevio
    ? `vs ${data.data.mesPrevio}`
    : undefined

  const freeLitersNote = freeLitersError
    ? (freeLitersError.response?.data?.message ??
      'No se pudo calcular los litros libres')
    : undefined

  // 503 = el backend todavía no tiene un precio nacional válido guardado
  const marketPriceNote = marketPriceError
    ? marketPriceError.response?.status === 503
      ? 'Aún no hay un precio de mercado disponible'
      : (marketPriceError.response?.data?.message ??
        'No se pudo obtener el precio de mercado')
    : undefined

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

      {/* Grid de 5 tarjetas, como en el diseño */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
        {/* GET /dashboard/mes-actual → actual.leches y variaciones.leches */}
        <StatCard
          title="Líquidos"
          value={actual?.leches}
          trend={
            variaciones?.leches != null
              ? {
                  value: variaciones.leches,
                  isPositive: variaciones.leches >= 0,
                }
              : null
          }
          unit="L"
          description={comparacion}
          isPending={isPending}
        />

        {/* GET /dashboard/mes-actual → actual.mermas (suma de mermas de los lotes del mes) y variaciones.mermas */}
        <StatCard
          title="Mermas totales"
          value={actual?.mermas}
          unit=""
          trend={
            variaciones?.mermas != null
              ? {
                  value: variaciones.mermas,
                  isPositive: variaciones.mermas <= 0, // Mermas: si baja es positivo (verde)
                }
              : null
          }
          description={comparacion}
          isPending={isPending}
        />

        {/* GET /dashboard/mes-actual → actual.costos (costos directos de los lotes del mes) y variaciones.costos */}
        <StatCard
          title="Costos totales"
          value={actual?.costos}
          unit="$ "
          trend={
            variaciones?.costos != null
              ? {
                  value: variaciones.costos,
                  isPositive: variaciones.costos <= 0, // Costos: si baja es positivo (verde)
                }
              : null
          }
          description={comparacion}
          isPending={isPending}
        />

        {/* GET /dashboard/litros-libres (sin variación en el backend; puede ser negativo) */}
        <StatCard
          title="Litros Libres (100% Grasa)"
          value={freeLiters ? Math.round(freeLiters.litrosLibres) : '—'}
          unit="L"
          note={freeLitersNote}
          isPending={isFreeLitersPending}
        />

        {/* GET /dashboard/precio-mercado (precio nacional, ARS/L) */}
        <StatCard
          title="Precio de mercado hoy"
          value={marketPrice ? marketPrice.precioLitro.toFixed(2) : '—'}
          unit="$ "
          description={
            marketPrice
              ? `Precio nacional ${marketPrice.mes}/${marketPrice.anio}`
              : undefined
          }
          trend={
            marketPrice?.variacion != null
              ? {
                  value: marketPrice.variacion,
                  isPositive: marketPrice.variacion >= 0, // Si sube o se mantiene, verde. Si baja, rojo.
                }
              : null
          }
          note={marketPriceNote}
          isPending={isMarketPricePending}
        />
      </div>

      <div className="flex flex-col lg:flex-row gap-6 w-full">
        <div className="flex-1 flex flex-col gap-6 min-w-0">
          {/* GET /dashboard/grafico (cantidad y mermas) */}
          <ComparacionHistorica />
          {/* GET /dashboard/costos-generales (por período y categoría) */}
          <GeneralCostsChart />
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
