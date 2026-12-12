'use client'

import { useCallback, useEffect, useState } from 'react'
import { getAltaFormData, postAltaAnimal } from '@/utils/api/catalog.api'

export interface Opcion {
  label: string
  value: string
}

export interface RodeoDestino {
  idRodeo: string
  label: string
  tipoRodeo: string // ALTA_PRODUCCION | BAJA_PRODUCCION | VACAS_SECAS | UNICO_ORDENIE | UNICO_SECA
}

// Modo RODEO / RODEO_UNICO: la categoría se deduce del rodeo destino
export interface AnimalRodeoForm {
  estado: string
  raza: string
}

// Modo INDIVIDUAL
export interface AnimalForm {
  codigo: string
  nombre: string
  categoria: string
  estado: string
  raza: string
}

interface Params {
  open: boolean
  onClose: () => void
  onSuccess?: () => void
  motivoInicial?: string
}

// ─── Helpers ───────────────────────────────────

function leerLabel(x: any, fallback = ''): string {
  if (!x) return fallback
  if (typeof x === 'string') return x
  return x.label ?? x.nombre ?? x.value ?? fallback
}

function mensajeError(e: any, fallback: string): string {
  return e?.response?.data?.message ?? e?.message ?? fallback
}

// 'ORDENE' -> 'Ordeñe', 'EN_TRATAMIENTO' -> 'En tratamiento'
function formatearTexto(s: string): string {
  if (s.toUpperCase() === 'ORDENE') return 'Ordeñe'
  const t = s.replace(/_/g, ' ').toLowerCase()
  return t.charAt(0).toUpperCase() + t.slice(1)
}

// Acepta strings ("SECAS") u objetos con distintos nombres de campo
function aOpciones(lista: any): Opcion[] {
  if (!Array.isArray(lista)) return []
  return lista
    .map((x: any): Opcion | null => {
      if (x === null || x === undefined) return null
      if (typeof x === 'string') {
        return { value: x, label: formatearTexto(x) }
      }
      const value = x.value ?? x.id ?? x.idRaza ?? x.codigo
      if (value === undefined || value === null || value === '') return null
      return {
        value: String(value),
        label: String(x.label ?? x.nombre ?? x.value ?? value),
      }
    })
    .filter((o): o is Opcion => o !== null)
}

// Reglas del backend: tipoRodeo -> categoría
const TIPOS_RODEO_SECA = ['VACAS_SECAS', 'UNICO_SECA']
const categoriaDeTipoRodeo = (tipoRodeo: string): string => {
  if (!tipoRodeo) return ''
  return TIPOS_RODEO_SECA.includes(tipoRodeo) ? 'SECAS' : 'ORDENE'
}

const ESTADO_SANO: Opcion = { value: 'SANO', label: 'Sano' }

// Ordeñe solo admite SANO; si el backend no manda SANO en la lista, se usa el respaldo
const soloSano = (estados: Opcion[]): Opcion[] => {
  const sano = estados.filter((e) => e.value === 'SANO')
  return sano.length > 0 ? sano : [ESTADO_SANO]
}

const ANIMAL_RODEO_VACIO: AnimalRodeoForm = { estado: '', raza: '' }

const ANIMAL_VACIO: AnimalForm = {
  codigo: '',
  nombre: '',
  categoria: '',
  estado: '',
  raza: '',
}

export function useAltaForm({
  open,
  onClose,
  onSuccess,
  motivoInicial,
}: Params) {
  const [loadingForm, setLoadingForm] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Opciones que vienen del backend (GET /conf/animal/alta/form-data)
  const [tipoSeguimiento, setTipoSeguimiento] = useState('')
  const [tipoMovimiento, setTipoMovimiento] = useState('INGRESO')
  const [motivos, setMotivos] = useState<Opcion[]>([])
  const [rodeos, setRodeos] = useState<RodeoDestino[]>([])
  const [razas, setRazas] = useState<Opcion[]>([])
  const [categorias, setCategorias] = useState<Opcion[]>([])
  const [estadosSanitarios, setEstadosSanitarios] = useState<Opcion[]>([])

  // Valores del formulario (comunes)
  const [motivo, setMotivo] = useState('')
  const [observacion, setObservacion] = useState('')
  const [destino, setDestinoState] = useState('')

  // Valores del formulario (modo rodeo / rodeo único)
  const [rodeoAnimal, setRodeoAnimal] = useState<AnimalRodeoForm>({
    ...ANIMAL_RODEO_VACIO,
  })

  // Valores del formulario (modo individual)
  const [animal, setAnimal] = useState<AnimalForm>({ ...ANIMAL_VACIO })

  useEffect(() => {
    if (!open) return
    let activo = true

    const cargar = async () => {
      try {
        setLoadingForm(true)
        setFormError(null)
        setError(null)
        const data: any = await getAltaFormData()
        if (!activo) return

        // TEMPORAL: borrar cuando se confirme cómo llegan las listas
        console.log('[alta form-data]', data)

        const listaMotivos = aOpciones(data?.motivos)

        setTipoSeguimiento(
          data?.tipoSeguimiento ?? data?.tipo_seguimiento ?? ''
        )
        setTipoMovimiento(data?.tipoMovimiento ?? 'INGRESO')
        setMotivos(listaMotivos)
        setRazas(aOpciones(data?.razas ?? data?.Razas))
        setCategorias(aOpciones(data?.Categorias ?? data?.categorias))
        setEstadosSanitarios(
          aOpciones(
            data?.EstadoSanitarios ??
              data?.estadosSanitarios ??
              data?.estadoSanitarios ??
              data?.estados
          )
        )
        setRodeos(
          (data?.rodeos ?? []).map((r: any) => ({
            idRodeo: String(r.idRodeo ?? r.id),
            label: leerLabel(r.TipoRodeo ?? r.tipoRodeo) || r.label || 'Rodeo',
            tipoRodeo: String(
              r.TipoRodeo?.value ?? r.tipoRodeo?.value ?? r.value ?? ''
            ),
          }))
        )

        // Reinicia el formulario; si el botón pasó un motivo, lo preselecciona
        setMotivo(
          motivoInicial && listaMotivos.some((m) => m.value === motivoInicial)
            ? motivoInicial
            : ''
        )
        setObservacion('')
        setDestinoState('')
        setRodeoAnimal({ ...ANIMAL_RODEO_VACIO })
        setAnimal({ ...ANIMAL_VACIO })
      } catch (e) {
        if (activo)
          setFormError(mensajeError(e, 'No se pudieron cargar las opciones.'))
      } finally {
        if (activo) setLoadingForm(false)
      }
    }

    cargar()
    return () => {
      activo = false
    }
  }, [open, motivoInicial])

  // ─── Campos del animal (modo rodeo / rodeo único) ───
  const setCampoRodeo = (campo: keyof AnimalRodeoForm, valor: string) =>
    setRodeoAnimal((prev) => ({ ...prev, [campo]: valor }))

  // Al cambiar el destino cambia la categoría, así que se limpia el estado
  const setDestino = (valor: string) => {
    setDestinoState(valor)
    setRodeoAnimal((prev) => ({ ...prev, estado: '' }))
  }

  // ─── Campos del animal (modo individual) ───────
  const setCampoAnimal = (campo: keyof AnimalForm, valor: string) =>
    setAnimal((prev) => ({
      ...prev,
      [campo]: valor,
      // Al cambiar la categoría, el estado puede dejar de ser válido
      ...(campo === 'categoria' ? { estado: '' } : {}),
    }))

  // ─── Derivados ─────────────────────────────────
  const esIndividual = tipoSeguimiento === 'INDIVIDUAL'
  const sinOpciones = !loadingForm && !formError && motivos.length === 0

  // Destino: rodeos (uuid) en modo rodeo; categorías en individual
  const opcionesDestino: Opcion[] = esIndividual
    ? categorias
    : rodeos.map((r) => ({ label: r.label, value: r.idRodeo }))

  // Modo rodeo: categoría y estados válidos según el rodeo destino
  const rodeoDestino = rodeos.find((r) => r.idRodeo === destino)
  const categoriaRodeo = rodeoDestino
    ? categoriaDeTipoRodeo(rodeoDestino.tipoRodeo)
    : ''
  const estadosRodeo: Opcion[] = !rodeoDestino
    ? estadosSanitarios
    : categoriaRodeo === 'ORDENE'
      ? soloSano(estadosSanitarios)
      : estadosSanitarios.filter((e) => e.value !== 'SANO')

  // Modo individual: un animal ORDENE solo puede estar SANO
  const estadosIndividual: Opcion[] =
    animal.categoria === 'ORDENE'
      ? soloSano(estadosSanitarios)
      : estadosSanitarios

  // ─── Enviar ────────────────────────────────────
  const submit = useCallback(async () => {
    setError(null)

    if (!motivo) {
      setError('Seleccioná un motivo.')
      return
    }

    let payload: any

    if (esIndividual) {
      if (!animal.codigo.trim() && !animal.nombre.trim()) {
        setError('Ingresá el código o el nombre del animal.')
        return
      }
      if (!animal.categoria || !animal.estado || !animal.raza) {
        setError('Completá categoría, estado sanitario y raza.')
        return
      }

      // En individual "destino" es lo mismo que "categoria" y no se envía.
      payload = {
        tipoSeguimiento,
        tipo: tipoMovimiento,
        motivo,
        observacion: observacion.trim() || undefined,
        animales: [
          {
            codigo: animal.codigo.trim(),
            nombre: animal.nombre.trim(),
            categoria: animal.categoria,
            estado: animal.estado,
            raza: animal.raza,
          },
        ],
      }
    } else {
      if (!destino || !rodeoDestino) {
        setError('Seleccioná el destino.')
        return
      }
      if (!rodeoAnimal.estado) {
        setError('Seleccioná el estado.')
        return
      }
      if (!rodeoAnimal.raza) {
        setError('Seleccioná la raza.')
        return
      }

      // El backend exige estado y tipoRodeo, y que coincidan entre sí
      // (ALTA/BAJA_PRODUCCION y UNICO_ORDENIE -> SANO; VACAS_SECAS y UNICO_SECA -> no SANO)
      payload = {
        tipoSeguimiento,
        tipo: tipoMovimiento,
        motivo,
        estado: rodeoAnimal.estado,
        tipoRodeo: rodeoDestino.tipoRodeo,
        destino,
        // TODO: cantVacas fijo en 1 porque el diseño no tiene campo de cantidad
        razas: [{ raza: rodeoAnimal.raza, cantVacas: 1 }],
        observacion: observacion.trim() || undefined,
      }
    }

    try {
      setSubmitting(true)
      await postAltaAnimal(payload)
      onSuccess?.()
      onClose()
    } catch (e) {
      setError(mensajeError(e, 'No se pudo registrar el alta.'))
    } finally {
      setSubmitting(false)
    }
  }, [
    motivo,
    observacion,
    esIndividual,
    animal,
    destino,
    rodeoDestino,
    rodeoAnimal,
    tipoSeguimiento,
    tipoMovimiento,
    onSuccess,
    onClose,
  ])

  return {
    loadingForm,
    formError,
    sinOpciones,
    esIndividual,
    submitting,
    error,

    // opciones
    motivos,
    opcionesDestino,
    razas,
    categorias,
    estadosIndividual,
    estadosRodeo,
    categoriaRodeo,

    // comunes
    motivo,
    setMotivo,
    destino,
    setDestino,
    observacion,
    setObservacion,

    // rodeo / rodeo único
    rodeoAnimal,
    setCampoRodeo,

    // individual
    animal,
    setCampoAnimal,

    submit,
  }
}
