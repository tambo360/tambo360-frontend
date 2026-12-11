'use client'
import ComparacionHistorica from '@/components/shared/dashboard/ComparacionHistorica'
import DailyProductionLog from '@/components/shared/dashboard/DailyProductionLog'
import AlertsSection from '@/components/shared/dashboard/AlertsSection'
import { useCurrentMonth } from '@/hooks/dashboard/useCurrentMonth'
import { useCurrentUser } from '@/hooks/auth/useCurrentUser'
import { StatCard } from '@/components/shared/StatCard'
import { useEstablishment } from '@/hooks/establishment/useEstablishment'
import { useParams } from 'next/navigation'
import { Info, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'

const Dashboard = () => {
  const { data, isPending, isError, refetch, isRefetching } = useCurrentMonth()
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

  const sinDatos = !isPending && !actual
  const sinDatosNote = sinDatos ? 'Sin registros este mes' : undefined

  const litrosLibresNote =
    !isPending && litrosLibres == null
      ? sinDatos
        ? 'Se calcula al registrar producción'
        : 'No se pudo calcular los litros libres'
      : undefined

  const precioMercadoNote =
    !isPending && precioMercado == null
      ? sinDatos
        ? 'Disponible cuando haya datos del mes'
        : 'No se pudo obtener el precio de mercado'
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
        <div className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            <div>
              <p className="text-sm font-semibold text-amber-900">
                Todavía no hay resumen para este mes
              </p>
              <p className="text-sm text-amber-800">
                Si es una cuenta nueva, empezá registrando lotes, mermas o
                costos y los indicadores aparecerán acá. Si ya cargaste datos,
                intentá de nuevo en unos segundos.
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
          note={sinDatosNote}
          isPending={isPending}
        />

        {/* actual.mermas y variaciones.mermas */}
        <StatCard
          title="Mermas totales"
          value={actual?.mermas}
          unit=""
          note={sinDatosNote}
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
          note={sinDatosNote}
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
