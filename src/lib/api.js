const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3002'

async function parseResponse(res, defaultMessage) {
  if (!res.ok) {
    let msg = defaultMessage
    try {
      const err = await res.json()
      msg = err.error || defaultMessage
    } catch (_e) {
      // keep default
    }
    throw new Error(msg)
  }
  return res.json()
}

export async function getEmprendimientos() {
  const res = await fetch(`${API_URL}/emprendimientos`)
  return parseResponse(res, 'No se pudo cargar emprendimientos')
}

export async function getCanvas(emprendimientoId, tipo) {
  const res = await fetch(`${API_URL}/emprendimientos/${emprendimientoId}/canvases/${tipo}`)
  return parseResponse(res, 'No se pudo cargar el canvas')
}

export async function guardarCanvas(emprendimientoId, tipo, contenido) {
  const res = await fetch(`${API_URL}/emprendimientos/${emprendimientoId}/canvases/${tipo}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contenido }),
  })
  return parseResponse(res, 'No se pudo guardar el canvas')
}
