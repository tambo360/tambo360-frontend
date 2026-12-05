'use client'
import ComparacionHistorica from '@/components/shared/dashboard/ComparacionHistorica'
import DailyProductionLog from '@/components/shared/dashboard/DailyProductionLog'
import AlertsSection from '@/components/shared/dashboard/AlertsSection'
import { useCurrentMonth } from '@/hooks/dashboard/useCurrentMonth'
import { useCurrentUser } from '@/hooks/auth/useCurrentUser'
import { StatCard } from '@/components/shared/StatCard'
import { useEstablishment } from '@/hooks/establishment/useEstablishment'
import { useParams } from 'next/navigation'

const Dashboard = () => {
  const { data, isPending, isError } = useCurrentMonth()
  const params = useParams()
  const estId = params?.id as string
  const { data: establishment } = useEstablishment({
    id: estId,
  })
  const { data: currentUser } = useCurrentUser()
  const primerNombre = currentUser?.data?.nombre?.split(' ')[0]

  // GET /dashboard/mes-actual: una sola llamada alimenta las 5 cards
  const actual = data?.actual
  const variaciones = data?.variaciones
  const comparacion = data?.mesPrevio ? `vs ${data.mesPrevio}` : undefined

  const litrosLibres = actual?.litrosLibres ?? null
  const precioMercado = actual?.precioMercado ?? null

  const litrosLibresNote =
    !isPending && litrosLibres == null
      ? 'No se pudo calcular los litros libres'
      : undefined

  const precioMercadoNote =
    !isPending && precioMercado == null
      ? 'No se pudo obtener el precio de mercado'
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

      {isError && (
        <p className="text-sm text-red-600">
          No se pudo cargar el resumen del mes.
        </p>
      )}

      {/* Grid de 5 tarjetas, como en el diseño */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
        {/* actual.litros y variaciones.litros */}
        <StatCard
          title="Líquidos"
          value={actual?.litros}
          trend={
            variaciones?.litros != null
              ? {
                  value: variaciones.litros,
                  isPositive: variaciones.litros >= 0,
                }
              : null
          }
          unit="L"
          description={comparacion}
          isPending={isPending}
        />

        {/* actual.mermas y variaciones.mermas */}
        <StatCard
          title="Mermas totales"
          value={actual?.mermas}
          unit=""
          trend={
            variaciones?.mermas != null
              ? {
                  value: variaciones.mermas,
                  isPositive: variaciones.mermas <= 0, // Si baja es positivo (verde)
                }
              : null
          }
          description={comparacion}
          isPending={isPending}
        />

        {/* actual.costos y variaciones.costos */}
        <StatCard
          title="Costos totales"
          value={actual?.costos}
          unit="$ "
          trend={
            variaciones?.costos != null
              ? {
                  value: variaciones.costos,
                  isPositive: variaciones.costos <= 0, // Si baja es positivo (verde)
                }
              : null
          }
          description={comparacion}
          isPending={isPending}
        />

        {/* actual.litrosLibres (sin variación en el backend; puede ser negativo) */}
        <StatCard
          title="Litros Libres (100% Grasa)"
          value={litrosLibres != null ? Math.round(litrosLibres) : '—'}
          unit="L"
          note={litrosLibresNote}
          isPending={isPending}
        />

        {/* actual.precioMercado y variaciones.precioMercado (ARS/L) */}
        <StatCard
          title="Precio de mercado hoy"
          value={precioMercado ? precioMercado.precio.toFixed(2) : '—'}
          unit="$ "
          description={
            precioMercado
              ? `Precio nacional ${precioMercado.mes}/${precioMercado.anio}`
              : undefined
          }
          trend={
            variaciones?.precioMercado != null
              ? {
                  value: variaciones.precioMercado,
                  isPositive: variaciones.precioMercado >= 0, // Si sube o se mantiene, verde
                }
              : null
          }
          note={precioMercadoNote}
          isPending={isPending}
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
