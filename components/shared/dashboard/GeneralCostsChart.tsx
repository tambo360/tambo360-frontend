'use client'
import { useMemo, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useGeneralCostsChart } from '@/hooks/dashboard/useGeneralCostsChart'
import type { GeneralCostsPeriod } from '@/types/dashboard'

const COLORS = [
  '#52C49A',
  '#2F3FD0',
  '#F5A524',
  '#E5484D',
  '#8E4EC6',
  '#0EA5E9',
  '#94A3B8',
]

const PERIOD_OPTIONS: { value: GeneralCostsPeriod; label: string }[] = [
  { value: '7dias', label: 'Últimos 7 días' },
  { value: '1mes', label: 'Mes actual' },
  { value: '6meses', label: '6 meses anteriores' },
]

const PERIOD_HINT: Record<GeneralCostsPeriod, string> = {
  '7dias': 'Hoy y los 6 días anteriores',
  '1mes': 'Mes actual, hasta hoy',
  '6meses': 'Los 6 meses anteriores, sin incluir el mes actual',
}

const formatTick = (tick: number) =>
  tick >= 1000000
    ? `${(tick / 1000000).toFixed(1)}M`
    : tick >= 1000
      ? `${(tick / 1000).toFixed(0)}k`
      : String(tick)

const formatMoney = (value: number) =>
  new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 }).format(value)

const formatCategory = (name: string) => {
  const text = name.replace(/_/g, ' ')
  return text.charAt(0).toUpperCase() + text.slice(1)
}

const GeneralCostsChart = () => {
  const [periodo, setPeriodo] = useState<GeneralCostsPeriod>('6meses')
  const { data, isPending, isError, error } = useGeneralCostsChart(periodo)

  const rows = useMemo(() => data?.datos ?? [], [data])
  const categorias = useMemo(() => data?.categorias ?? [], [data])
  const hasData = rows.some((row) => Number(row.total) > 0)

  const { yMax, yTicks } = useMemo(() => {
    const maxVal = Math.max(0, ...rows.map((row) => Number(row.total) || 0))
    if (maxVal === 0) return { yMax: 100, yTicks: [0, 25, 50, 75, 100] }

    const ceiling = maxVal * 1.15
    const magnitude = Math.pow(10, Math.floor(Math.log10(ceiling)))
    const step = magnitude / 2 || 10
    const yMaxRounded = Math.ceil(ceiling / step) * step
    const ticks = Array.from({ length: 5 }, (_, i) =>
      Math.round((yMaxRounded / 4) * i)
    )
    return { yMax: yMaxRounded, yTicks: ticks }
  }, [rows])

  const CHART_H = 200
  const BAR_W = 42
  const BAR_GAP = 30
  const Y_AXIS_W = 56
  const PAD_TOP = 20
  const PAD_RIGHT = 20
  const X_LABEL_H = 30

  const barAreaH = CHART_H - PAD_TOP
  const baseY = PAD_TOP + barAreaH
  const toY = (val: number) => PAD_TOP + barAreaH - (val / yMax) * barAreaH

  const svgW = Y_AXIS_W + (rows.length || 6) * (BAR_W + BAR_GAP) + PAD_RIGHT
  const svgH = CHART_H + X_LABEL_H

  const labelFor = (label: string) =>
    periodo === '7dias' ? label : label.substring(0, 3)

  return (
    <Card className="w-full overflow-hidden">
      <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <CardTitle className="text-lg font-bold text-slate-800">
            Costos generales
          </CardTitle>
          <p className="text-muted-foreground text-xs">
            {PERIOD_HINT[periodo]}
          </p>
        </div>

        <Select
          value={periodo}
          onValueChange={(v: GeneralCostsPeriod) => setPeriodo(v)}
        >
          <SelectTrigger size="sm" className="w-44">
            <SelectValue placeholder="Período" />
          </SelectTrigger>
          <SelectContent>
            {PERIOD_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </CardHeader>

      <CardContent className="pt-0">
        {isPending ? (
          <div className="h-60 flex items-center justify-center">
            <span className="text-sm text-muted-foreground animate-pulse">
              Cargando datos...
            </span>
          </div>
        ) : isError ? (
          <div className="h-60 flex items-center justify-center p-6 text-center">
            <span className="text-sm text-muted-foreground">
              {error?.response?.data?.message ??
                'No se pudo cargar el gráfico de costos generales.'}
            </span>
          </div>
        ) : !hasData ? (
          <div className="h-60 flex items-center justify-center p-6 text-center">
            <span className="text-sm text-muted-foreground">
              No hay costos generales registrados en este período.
            </span>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto pb-4 custom-scrollbar">
              <svg
                viewBox={`0 0 ${svgW} ${svgH}`}
                className="block overflow-visible mx-auto min-w-125 w-full h-full"
              >
                {yTicks.map((tick) => (
                  <g key={tick}>
                    <line
                      x1={Y_AXIS_W}
                      y1={toY(tick)}
                      x2={svgW}
                      y2={toY(tick)}
                      className="stroke-slate-200"
                      strokeWidth="1"
                      strokeDasharray="4 4"
                    />
                    <text
                      x={Y_AXIS_W - 8}
                      y={toY(tick) + 4}
                      textAnchor="end"
                      className="fill-slate-400 text-[10px] font-medium"
                    >
                      {formatTick(tick)}
                    </text>
                  </g>
                ))}

                {rows.map((row, i) => {
                  const x = Y_AXIS_W + i * (BAR_W + BAR_GAP) + BAR_GAP / 2
                  const total = Number(row.total) || 0
                  let accumulated = 0

                  return (
                    <g key={row.clave} className="group cursor-default">
                      {total === 0 ? (
                        <rect
                          x={x}
                          y={baseY - 3}
                          width={BAR_W}
                          height={3}
                          fill="#E2E8F0"
                          rx="2"
                        />
                      ) : (
                        categorias.map((categoria, index) => {
                          const value = Number(row[categoria]) || 0
                          if (value <= 0) return null
                          const height = (value / yMax) * barAreaH
                          const y = baseY - accumulated - height
                          accumulated += height
                          return (
                            <rect
                              key={categoria}
                              x={x}
                              y={y}
                              width={BAR_W}
                              height={height}
                              fill={COLORS[index % COLORS.length]}
                              rx="3"
                            />
                          )
                        })
                      )}
                      <text
                        x={x + BAR_W / 2}
                        y={CHART_H + 20}
                        textAnchor="middle"
                        className="fill-slate-500 text-[10px] font-semibold"
                      >
                        {labelFor(row.periodo)}
                      </text>
                      <title>
                        {`${row.periodo} ${row.anio}: total $${formatMoney(total)}`}
                      </title>
                    </g>
                  )
                })}
              </svg>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pb-2 text-xs text-slate-500">
              {categorias.map((categoria, index) => (
                <span key={categoria} className="flex items-center gap-2">
                  <span
                    className="inline-block size-2.5 rounded-sm"
                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                  />
                  {formatCategory(categoria)}
                </span>
              ))}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}

export default GeneralCostsChart
