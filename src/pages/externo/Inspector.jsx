import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useStore } from '../../store/Store'
import Icon from '../../components/Icons'

const COLORS = ['#dcfce7', '#fee2e2', '#fef3c7', '#dbeafe', '#fce7f3', '#e5e7eb', '#ede9fe', '#ccfbf1']

export default function Inspector() {
  const { id } = useParams()
  const { cases, updateCase, toast } = useStore()
  const c = cases.find((x) => x.id === id) || cases[0]
  const [photos, setPhotos] = useState(() => COLORS.slice(0, 6).map((bg, i) => ({ bg, name: `foto_${i + 1}.jpg` })))
  const [acta, setActa] = useState({ revisados: 20, danio: 3, lab: true })
  const [pdf, setPdf] = useState(null)
  const [sent, setSent] = useState(false)

  const addPhoto = (files) => {
    const list = files ? Array.from(files) : [null]
    setPhotos((p) => [...p, ...list.map((f, i) => ({ bg: COLORS[(p.length + i) % COLORS.length], name: f?.name || `foto_${p.length + i + 1}.jpg`, url: f ? URL.createObjectURL(f) : null }))])
  }

  const send = () => {
    updateCase(c.id, (cur) => ({
      docs: [...(cur.docs || []), { name: `Fotos de la inspección (${photos.length})`, meta: `${photos.length} fotos · inspector · hoy`, isNew: true }, ...(pdf ? [{ name: pdf, meta: 'PDF · inspector · hoy', isNew: true }] : [])],
      stages: (cur.stages || []).map((s) => (s.name === 'Inspección' ? { ...s, st: 'Hecho · hoy', cls: 'p-normal', text: `En destino: ${acta.danio} de ${acta.revisados} pallets con daño.${acta.lab ? ' Muestras a laboratorio.' : ''}` } : s)),
      stage: Math.max(cur.stage, 3),
    }))
    toast('Inspección enviada al caso. Queda en los documentos con fecha y autor.')
    setSent(true)
  }

  return (
    <div className="grid" style={{ gridTemplateColumns: 'minmax(0,1fr) 400px', gap: 40, alignItems: 'center' }}>
      <div>
        <span className="chip new">Mail o WhatsApp › Enlace al caso</span>
        <h1 className="page-title mt12" style={{ fontSize: 28 }}>El inspector entra al caso con un enlace</h1>
        <div className="col gap12 mt16 small" style={{ color: 'var(--ink-2)', maxWidth: 520 }}>
          {['El área de siniestros lo asigna desde el caso. Le llega un enlace por mail y WhatsApp.',
            'No tiene usuario de SIMON. Ve solo ese caso y carga solo lo suyo.',
            'Sube fotos y el acta desde el celular, o desde la web.',
            'Todo queda en los documentos del caso, con fecha y autor. El enlace vence al cerrar la inspección.'].map((t) => (
            <div key={t} className="row-top gap8"><span className="dotc" style={{ background: 'var(--brand)', marginTop: 5 }} />{t}</div>
          ))}
        </div>
      </div>

      <div style={{ border: '10px solid #0b1220', borderRadius: 42, background: '#f4f6f8', height: 780, overflow: 'hidden', boxShadow: 'var(--shadow-lg)', position: 'relative' }}>
        <div style={{ height: 26, display: 'flex', justifyContent: 'center', alignItems: 'center' }}><div style={{ width: 90, height: 20, background: '#0b1220', borderRadius: 12 }} /></div>
        <div style={{ height: 'calc(100% - 26px)', overflowY: 'auto', padding: '6px 14px 18px' }}>
          <div className="row between"><span className="xs b" style={{ color: 'var(--brand)' }}>SIMON MIPS</span><span className="pill p-amber" style={{ height: 19, fontSize: 10 }}>Inspector</span></div>
          <div className="b mt8" style={{ fontSize: 17 }}>{c.id} · Inspección</div>
          <div className="xs muted">{c.client} · {c.trip} · {c.route.split('→').pop().trim()}</div>

          {sent ? (
            <div className="card pad mt16" style={{ textAlign: 'center' }}>
              <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'var(--brand)', color: '#fff', display: 'grid', placeItems: 'center', margin: '8px auto' }}><Icon name="check" size={24} stroke={3} /></div>
              <div className="b">Inspección enviada</div>
              <div className="xs muted mt4">{photos.length} fotos y el acta quedaron en el caso. El área de siniestros ya lo ve. Este enlace vence al cerrar la inspección.</div>
            </div>
          ) : (
            <>
              <div className="notice mt12 xs">Entraste con el enlace del caso. Solo ves este caso. El enlace vence al cerrar la inspección.</div>

              <div className="card mt12" style={{ padding: 12 }}>
                <div className="xs b muted" style={{ letterSpacing: '.05em' }}>LO QUE PASÓ EN EL VIAJE</div>
                <div className="small mt4">3 h 10 min fuera de rango · pico 7,8 °C · sensor 3 (puerta), fondo del contenedor</div>
              </div>

              <div className="card mt12" style={{ padding: 12 }}>
                <div className="xs b muted" style={{ letterSpacing: '.05em' }}>FOTOS · {photos.length} DE 24</div>
                <div className="grid mt8" style={{ gridTemplateColumns: 'repeat(4,1fr)', gap: 6 }}>
                  {photos.map((p, i) => (
                    <div key={i} title={p.name} style={{ aspectRatio: '1', borderRadius: 8, background: p.url ? `center/cover url(${p.url})` : p.bg, display: 'grid', placeItems: 'center' }}>
                      {!p.url && <Icon name="camera" size={14} style={{ opacity: .35 }} />}
                    </div>
                  ))}
                </div>
                <label className="btn primary block mt12" style={{ cursor: 'pointer' }}>
                  <Icon name="camera" size={14} />Sacar foto
                  <input type="file" accept="image/*" capture="environment" multiple hidden onChange={(e) => { addPhoto(e.target.files); e.target.value = '' }} />
                </label>
                <button className="link xs mt8" onClick={() => addPhoto()}>Simular foto</button>
              </div>

              <div className="card mt12" style={{ padding: 12 }}>
                <div className="xs b muted" style={{ letterSpacing: '.05em' }}>ACTA DE INSPECCIÓN</div>
                <div className="row between small mt8">Pallets revisados<input className="input num" style={{ height: 28 }} type="number" value={acta.revisados} onChange={(e) => setActa({ ...acta, revisados: +e.target.value })} /></div>
                <div className="row between small mt8">Pallets con daño<input className="input num" style={{ height: 28, color: '#b91c1c' }} type="number" value={acta.danio} onChange={(e) => setActa({ ...acta, danio: +e.target.value })} /></div>
                <label className="row between small mt8">Muestras a laboratorio<input type="checkbox" checked={acta.lab} style={{ accentColor: 'var(--brand)', width: 18, height: 18 }} onChange={(e) => setActa({ ...acta, lab: e.target.checked })} /></label>
                <label className="btn dashed block mt12" style={{ cursor: 'pointer' }}>
                  <Icon name="upload" size={13} />{pdf ? pdf : 'Subir acta firmada (PDF)'}
                  <input type="file" accept=".pdf,image/*" hidden onChange={(e) => setPdf(e.target.files[0]?.name || null)} />
                </label>
              </div>

              <button className="btn dark block lg mt16" onClick={send}>Enviar inspección al caso</button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
