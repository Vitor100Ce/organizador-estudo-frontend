import { useState } from 'react'
import Icon from './Icon.jsx'

export default function Modal({ title, description, onClose, onSubmit, fields, initial = {}, submitLabel = 'Salvar' }) {
  const [values, setValues] = useState(() => Object.fromEntries(fields.map((field) => [field.name, initial[field.name] ?? field.default ?? ''])))
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  async function submit(event) {
    event.preventDefault(); setSaving(true); setError('')
    try { await onSubmit(values); onClose() } catch (err) { setError(err.message) } finally { setSaving(false) }
  }
  function updateField(field, value) {
    setValues((current) => {
      const updated = { ...current, [field.name]: value }
      field.resetFields?.forEach((name) => { updated[name] = '' })
      if (value !== '') field.clearFields?.forEach((name) => { updated[name] = '' })
      return updated
    })
  }

  return <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}><section className="modal" role="dialog" aria-modal="true" aria-labelledby="dialog-title"><header><div><small>ESTUDA · ORGANIZAÇÃO</small><h2 id="dialog-title">{title}</h2>{description && <p className="modal-description">{description}</p>}</div><button className="icon-button" onClick={onClose} aria-label="Fechar"><Icon name="close"/></button></header><form onSubmit={submit}>{fields.map((field) => {
    const disabled = typeof field.disabled === 'function' ? field.disabled(values) : Boolean(field.disabled)
    const options = typeof field.options === 'function' ? field.options(values) : field.options || []
    const placeholder = typeof field.placeholder === 'function' ? field.placeholder(values) : field.placeholder || 'Selecione'
    return <label className="field" key={field.name}><span>{field.label}</span>{field.type === 'select' ? <select required={field.required} disabled={disabled} value={values[field.name]} onChange={(event) => updateField(field, event.target.value)}><option value="">{placeholder}</option>{options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select> : field.type === 'textarea' ? <textarea rows="3" required={field.required} disabled={disabled} value={values[field.name]} onChange={(event) => updateField(field, event.target.value)}/> : <input type={field.type || 'text'} placeholder={field.placeholder} min={field.min} max={field.max} required={field.required} disabled={disabled} value={values[field.name]} onChange={(event) => updateField(field, event.target.value)}/>}</label>
  })}{error && <p className="error-text" role="alert">{error}</p>}<footer><button className="button secondary" type="button" onClick={onClose}>Cancelar</button><button className="button primary" disabled={saving}>{saving ? 'Salvando…' : submitLabel}</button></footer></form></section></div>
}
