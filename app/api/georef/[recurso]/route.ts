import { NextRequest, NextResponse } from 'next/server'

const GEOREF_BASE = 'https://apis.datos.gob.ar/georef/api/v2.0'

// Proxy interno a Georef: el navegador nunca habla con datos.gob.ar (sin CORS
// ni errores en consola). Si Georef falla (ej. 521 de Cloudflare), responde
// con el JSON local, que tiene la misma forma.
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ recurso: string }> }
) {
  const { recurso } = await params
  if (recurso !== 'provincias' && recurso !== 'localidades-censales') {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  try {
    const res = await fetch(`${GEOREF_BASE}/${recurso}${req.nextUrl.search}`, {
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(5000),
    })
    if (!res.ok) throw new Error(`Georef ${res.status}`)
    return NextResponse.json(await res.json())
  } catch {
    if (recurso === 'provincias') {
      const { default: provincias } =
        await import('@/utils/assets/ubications/provinces.json')
      return NextResponse.json({ provincias })
    }

    const provincia = req.nextUrl.searchParams.get('provincia')
    const { default: localidades } =
      await import('@/utils/assets/ubications/localities.json')
    return NextResponse.json({
      localidades_censales: localidades.filter(
        (loc) => loc.provincia.id === provincia
      ),
    })
  }
}
