import { useEffect, useMemo, useState } from 'react'
import { getCanvas, getEmprendimientos, guardarCanvas } from './lib/api.js'

const TEMPLATES = {
  empathy: [
    'Piensa y siente',
    'Ve',
    'Oye',
    'Dice y hace',
    'Dolores',
    'Ganancias',
  ],
  bmc: [
    'Socios clave',
    'Actividades clave',
    'Recursos clave',
    'Propuesta de valor',
    'Relacion con clientes',
    'Canales',
    'Segmentos de clientes',
    'Estructura de costos',
    'Fuentes de ingresos',
  ],
  vpc: [
    'Trabajos del cliente',
    'Dolores del cliente',
    'Ganancias del cliente',
    'Productos y servicios',
    'Aliviadores de dolor',
    'Creadores de ganancia',
  ],
  arbol: ['Causas', 'Problema central', 'Efectos'],
}

const TABS = [
  { key: 'empathy', label: 'Mapa de empatía' },
  { key: 'bmc', label: 'Business Model Canvas' },
  { key: 'vpc', label: 'Propuesta de valor' },
  { key: 'arbol', label: 'Árbol del problema' },
]

export default function App() {
  const [emprendimientos, setEmprendimientos] = useState([])
  const [emprendimientoId, setEmprendimientoId] = useState('')
  const [tab, setTab] = useState('empathy')
  const [contenido, setContenido] = useState({})
  const [estado, setEstado] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    getEmprendimientos()
      .then(data => {
        const list = data.emprendimientos || []
        setEmprendimientos(list)
        if (list[0]?.id) setEmprendimientoId(list[0].id)
      })
      .catch(err => setError(err.message))
  }, [])

  useEffect(() => {
    if (!emprendimientoId) return
    setEstado('Cargando canvas...')
    setError('')

    getCanvas(emprendimientoId, tab)
      .then(data => {
        setContenido(data.canvas?.contenido || {})
        setEstado('Canvas cargado')
      })
      .catch(err => {
        setError(err.message)
        setEstado('')
      })
  }, [emprendimientoId, tab])

  const fields = useMemo(() => TEMPLATES[tab] || [], [tab])

  const handleChange = (section, value) => {
    setContenido(prev => ({ ...prev, [section]: value }))
  }

  const handleSave = async () => {
    if (!emprendimientoId) return

    setEstado('Guardando...')
    setError('')
    try {
      await guardarCanvas(emprendimientoId, tab, contenido)
      setEstado('Guardado correctamente')
    } catch (err) {
      setError(err.message)
      setEstado('')
    }
  }

  return (
    <div className="page">
      <div className="header">
        <div>
          <div className="brand">Pizarra Aprendalia</div>
          <div>Plantillas estructuradas para mentoría</div>
        </div>
        <select
          className="select"
          value={emprendimientoId}
          onChange={e => setEmprendimientoId(e.target.value)}
        >
          {emprendimientos.map(e => (
            <option key={e.id} value={e.id}>{e.nombre}</option>
          ))}
        </select>
      </div>

      <div className="tabs">
        {TABS.map(t => (
          <button
            key={t.key}
            className={`tab-btn ${tab === t.key ? 'active' : ''}`}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="canvas-grid">
        {fields.map(section => (
          <div className="card" key={section}>
            <h3>{section}</h3>
            <textarea
              value={contenido[section] || ''}
              onChange={e => handleChange(section, e.target.value)}
              placeholder="Escribe aquí tus notas..."
            />
          </div>
        ))}
      </div>

      <div className="footer">
        <button className="save-btn" onClick={handleSave}>Guardar canvas</button>
        {estado && <span className="badge">{estado}</span>}
      </div>

      {error && <div className="error">{error}</div>}
    </div>
  )
}
