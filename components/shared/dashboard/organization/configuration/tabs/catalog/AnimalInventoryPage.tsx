'use client'

import { useState } from 'react'
import {
  UserPlus,
  UserMinus,
  Plus,
  Search,
  ChevronLeft,
  ChevronRight,
  Loader2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

import { AltaAnimalModal as AltaModal } from '@/components/shared/dashboard/organization/configuration/modals/AltaAnimalModal'
import { BajaAnimalModal as BajaModal } from '@/components/shared/dashboard/organization/configuration/modals/BajaAnimalModal'
import { EditAnimalModal } from '@/components/shared/dashboard/organization/configuration/modals/EditAnimalModal'
import { TransferenciasTable } from '@/components/shared/dashboard/organization/configuration/TransferenciasTable'
import { TransferModal } from '@/components/shared/dashboard/organization/configuration/modals/TransferModal'
import { useInventarioRodeos } from '@/hooks/establishment/useInventarioRodeos'

import {
  useInventarioAnimales,
  type AnimalRow,
  type FiltroEstado,
} from '@/hooks/establishment/useInventarioAnimales'
import { useAnimalMutations } from '@/hooks/establishment/useAnimalMutations'

// Función para formatear la categoría como en el Figma (Texto simple)
function getCategoriaLabel(categoria: string) {
  if (categoria.includes('SECA')) return 'Secas'
  if (categoria.includes('ORDENE')) return 'Ordeñe'
  return categoria || '—'
}

function getObservacion(a: AnimalRow) {
  if (a.observacion) return a.observacion
  if (a.estado === 'MASTITIS') return 'Mastitis'
  if (a.estado === 'TRATAMIENTO') return 'Tratamiento'
  return '—'
}

// Clases de tabla adaptadas al Figma
// BUG 4 FIX: whitespace-nowrap evita que los encabezados se partan y se superpongan
const HEAD_CLASS =
  'whitespace-nowrap text-center text-xs font-bold text-slate-700 py-4 px-3'
const CELL_CLASS = 'whitespace-nowrap text-center text-xs px-3 py-5'

const BTN_BASE =
  'flex items-center justify-center gap-2 whitespace-nowrap rounded-md px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-colors'

// ─── Barra de paginación reutilizable (solo para Inventario) ───────────
function PaginationBar({
  currentPage,
  totalPages,
  shown,
  total,
  onPrev,
  onNext,
}: {
  currentPage: number
  totalPages: number
  shown: number
  total: number
  onPrev: () => void
  onNext: () => void
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 shadow-sm">
      <span className="text-xs text-slate-500">
        Mostrando {shown} de {total} registros
        {totalPages > 1 ? ` · Página ${currentPage} de ${totalPages}` : ''}
      </span>
      <div className="flex items-center gap-1.5">
        <Button
          variant="outline"
          size="icon"
          className="h-7 w-7 rounded border-slate-200"
          onClick={onPrev}
          disabled={currentPage <= 1}
          aria-label="Página anterior"
        >
          <ChevronLeft className="w-4 h-4 text-slate-500" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="h-7 w-7 rounded border-slate-200"
          onClick={onNext}
          disabled={currentPage >= totalPages}
          aria-label="Página siguiente"
        >
          <ChevronRight className="w-4 h-4 text-slate-500" />
        </Button>
      </div>
    </div>
  )
}

export default function AnimalInventoryPage() {
  const [activeTab, setActiveTab] = useState<'inventario' | 'transferencias'>(
    'inventario'
  )

  const {
    loading,
    refetch,
    pageItems,
    totalFiltrados,
    stats,
    searchTerm,
    setSearchTerm,
    estadoFilter,
    setEstadoFilter,
    currentPage,
    totalPages,
    goPrev,
    goNext,
    isAltaOpen,
    isBajaOpen,
    abrirAlta,
    cerrarAlta,
    abrirBaja,
    cerrarBaja,
  } = useInventarioAnimales()

  const { deleteAnimal, isDeleting } = useAnimalMutations()

  // Hook para el historial de movimientos
  const { transferencias, refetch: refetchTransferencias } =
    useInventarioRodeos()

  const [isEditOpen, setIsEditOpen] = useState(false)
  const [selectedAnimal, setSelectedAnimal] = useState<AnimalRow | null>(null)
  const [isTransferOpen, setIsTransferOpen] = useState(false)

  const handleEditar = (animal: AnimalRow) => {
    setSelectedAnimal(animal)
    setIsEditOpen(true)
  }

  const handleEliminar = async (animal: AnimalRow) => {
    const confirmar = window.confirm(
      `¿Estás seguro que querés dar de baja a ${animal.codigo} - ${animal.nombre}?`
    )
    if (!confirmar) return

    try {
      await deleteAnimal(animal.id, 'EGRESO_VENTA')
      alert('✅ Animal dado de baja correctamente')
      refetch()
    } catch (error: any) {
      alert(`❌ ${error.message}`)
    }
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#659711]" />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6 w-full font-sans antialiased text-slate-800 animate-in fade-in duration-300">
      {/* Título Principal */}
      <h1 className="text-3xl font-bold text-slate-900 mb-2">Catálogo</h1>

      {/* Tarjetas de KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div>
            <h3 className="text-base font-bold leading-tight text-slate-900">
              Rodeo Alto
            </h3>
            <p className="mt-1 text-xs text-slate-500">Producción Intensiva</p>
          </div>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-bold text-[#659711]">
              {/* BUG 3.3 FIX: solo cabezas en Ordeñe, sin incluir Secas */}
              {stats.ordene}
            </span>
            <span className="text-sm font-semibold text-slate-700">
              cabezas
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div>
            <h3 className="text-base font-bold leading-tight text-slate-900">
              Rodeo Secas
            </h3>
            <p className="mt-1 text-xs text-slate-500">Período de Reposo</p>
          </div>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-bold text-[#659711]">
              {stats.secas}
            </span>
            <span className="text-sm font-semibold text-slate-700">
              cabezas
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div>
            <h3 className="text-base font-bold leading-tight text-slate-900">
              Prod. Promedio/Vaca
            </h3>
            {/* BUG 3.4 FIX: subtítulo correcto según el indicador */}
            <p className="mt-1 text-xs text-slate-500">Vacas en ordeñe</p>
          </div>
          <span className="text-3xl font-bold text-[#659711] mt-2">
            {stats.promedio !== null ? `${stats.promedio.toFixed(1)} Lts` : '—'}
          </span>
        </div>
      </div>

      {/* Botones de Acción
          BUG 4 FIX: en mobile se apilan a ancho completo y centrados;
          desde sm: vuelven a fila alineados a la derecha. */}
      <div className="grid grid-cols-1 gap-3 mt-2 sm:flex sm:flex-wrap sm:items-center sm:justify-end">
        <button
          onClick={abrirAlta}
          className={`${BTN_BASE} w-full sm:w-auto bg-[#659711] hover:bg-[#537d0d]`}
        >
          <UserPlus size={18} />
          <span>Registrar alta</span>
          <Plus size={18} className="ml-1" />
        </button>

        <button
          onClick={abrirBaja}
          className={`${BTN_BASE} w-full sm:w-auto bg-[#E53935] hover:bg-[#c62f2c]`}
        >
          <UserMinus size={18} />
          <span>Registrar baja</span>
        </button>

        <button
          onClick={() => setIsTransferOpen(true)}
          className={`${BTN_BASE} w-full sm:w-auto bg-[#D4A12A] hover:bg-[#b98a21]`}
        >
          <Plus size={18} />
          <span>Transferencias</span>
        </button>
      </div>

      {/* Historial de Movimientos */}
      <div className="flex flex-col gap-4 mt-2">
        <h2 className="text-lg font-bold text-slate-900">
          Historial de Movimientos
        </h2>

        {/* Fila de Tabs y Filtros */}
        <div className="flex flex-col gap-4 border-b border-slate-200 pb-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="flex items-center gap-6">
            <button
              onClick={() => setActiveTab('inventario')}
              className={`text-sm font-bold pb-2 transition-colors focus:outline-none focus:ring-0 ${
                activeTab === 'inventario'
                  ? 'text-[#659711] border-b-2 border-[#659711]'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Inventario
            </button>
            <button
              onClick={() => setActiveTab('transferencias')}
              className={`text-sm font-bold pb-2 transition-colors focus:outline-none focus:ring-0 ${
                activeTab === 'transferencias'
                  ? 'text-[#659711] border-b-2 border-[#659711]'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Transferencias
            </button>
          </div>

          {activeTab === 'inventario' && (
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 z-10" />
                <Input
                  type="text"
                  placeholder="Buscar por RP o nombre..."
                  className="!h-10 w-full rounded-md border border-slate-200 bg-white pl-9 pr-3 !py-0 text-sm outline-none focus-visible:ring-1 focus-visible:ring-[#659711] focus-visible:border-[#659711]"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="w-full sm:w-48">
                <Select
                  value={estadoFilter}
                  onValueChange={(v) => setEstadoFilter(v as FiltroEstado)}
                >
                  <SelectTrigger className="!h-10 w-full rounded-md border border-slate-200 bg-white text-sm outline-none focus:ring-1 focus:ring-[#659711] focus:border-[#659711] px-3 !py-0 !shadow-none flex items-center justify-between">
                    <SelectValue placeholder="Todos los estados" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="todos">Todos los estados</SelectItem>
                      <SelectItem value="normal">Sana</SelectItem>
                      <SelectItem value="mastitis">Mastitis</SelectItem>
                      <SelectItem value="tratamiento">Tratamiento</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
        </div>

        {/* Tablas */}
        {activeTab === 'inventario' ? (
          <div className="flex flex-col gap-4 relative mt-2">
            {isDeleting && (
              <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/50 backdrop-blur-sm rounded-lg">
                <Loader2 className="w-8 h-8 animate-spin text-[#659711]" />
              </div>
            )}

            {/* BUG 4 FIX: wrapper con scroll horizontal + tabla sin table-fixed */}
            <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              <div className="w-full overflow-x-auto">
                <Table className="w-full min-w-[880px]">
                  <TableHeader className="bg-[#E8EEF5]">
                    <TableRow className="hover:bg-[#E8EEF5] border-none">
                      <TableHead className={HEAD_CLASS}>RP/N°</TableHead>
                      <TableHead className={HEAD_CLASS}>Nombre</TableHead>
                      <TableHead className={HEAD_CLASS}>Categoría</TableHead>
                      <TableHead className={HEAD_CLASS}>
                        DEL (Días de Leche)
                      </TableHead>
                      <TableHead className={HEAD_CLASS}>Promedio</TableHead>
                      <TableHead className={HEAD_CLASS}>Estado</TableHead>
                      <TableHead className={HEAD_CLASS}>OBS.</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pageItems.map((a) => {
                      const sana = a.estado === 'NORMAL'
                      const obs = getObservacion(a)
                      return (
                        <TableRow
                          key={a.id}
                          className="border-b border-slate-100 hover:bg-slate-50/50"
                        >
                          <TableCell
                            className={`${CELL_CLASS} font-bold text-slate-900`}
                          >
                            {a.codigo}
                          </TableCell>
                          <TableCell className={`${CELL_CLASS} text-slate-700`}>
                            {a.nombre}
                          </TableCell>
                          <TableCell
                            className={`${CELL_CLASS} font-bold text-slate-900`}
                          >
                            {getCategoriaLabel(a.categoria)}
                          </TableCell>
                          <TableCell
                            className={`${CELL_CLASS} font-bold text-slate-900`}
                          >
                            {a.del && a.del > 0 ? a.del : '—'}
                          </TableCell>
                          <TableCell
                            className={`${CELL_CLASS} font-bold text-slate-900`}
                          >
                            {sana
                              ? a.promedioLitros !== null
                                ? `${a.promedioLitros.toFixed(1)} L`
                                : '—'
                              : '—'}
                          </TableCell>
                          <TableCell
                            className={`${CELL_CLASS} font-bold ${sana ? 'text-slate-900' : 'text-[#E8200C]'}`}
                          >
                            {sana ? 'Sana' : 'Tratamiento'}
                          </TableCell>
                          <TableCell className={`${CELL_CLASS} text-slate-700`}>
                            <span
                              className="block max-w-[180px] truncate"
                              title={obs}
                            >
                              {obs}
                            </span>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                    {pageItems.length === 0 && (
                      <TableRow>
                        <TableCell
                          colSpan={7}
                          className="py-8 text-center text-sm text-slate-400"
                        >
                          Sin animales para mostrar
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>

            <PaginationBar
              currentPage={currentPage}
              totalPages={totalPages}
              shown={pageItems.length}
              total={totalFiltrados}
              onPrev={goPrev}
              onNext={goNext}
            />
          </div>
        ) : (
          /* BUG 3.6 FIX: TransferenciasTable ya pagina internamente.
             Se pasa el array completo y se elimina el PaginationBar externo. */
          <div className="mt-2 flex flex-col gap-4">
            <TransferenciasTable transferencias={transferencias} />
          </div>
        )}
      </div>

      {/* Modal de Transferencia */}
      <TransferModal
        open={isTransferOpen}
        onClose={() => setIsTransferOpen(false)}
        onSuccess={() => {
          refetch()
          refetchTransferencias()
        }}
      />

      {/* Otros Modales */}
      <AltaModal open={isAltaOpen} onClose={cerrarAlta} onSuccess={refetch} />
      <BajaModal open={isBajaOpen} onClose={cerrarBaja} onSuccess={refetch} />
      <EditAnimalModal
        open={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        animal={selectedAnimal}
        onSuccess={refetch}
      />
    </div>
  )
}
