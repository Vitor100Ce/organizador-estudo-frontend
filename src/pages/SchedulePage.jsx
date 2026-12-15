import { useMemo, useState } from 'react'
import Icon from '../components/Icon.jsx'

const weekDays = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom']
const dateKey = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
const scheduleTimeLabel = (item) => {
  const start = item.start_time ? String(item.start_time).slice(0, 5) : ''
  if (item.duration_minutes) return [start, `${item.duration_minutes} min`].filter(Boolean).join(' · ')
  if (start && item.end_time) return `${start}–${String(item.end_time).slice(0, 5)}`
  return start || 'Sem horário'
}

export default function SchedulePage({ schedule, filters, setFilters, courses, subjects, onAdd, onMove, onRequestStatusChange, onEdit, onDelete }) {
  const [visibleMonth, setVisibleMonth] = useState(() => {
    const currentDate = new Date()
    return new Date(currentDate.getFullYear(), currentDate.getMonth(), 1)
  })
  const [draggedId, setDraggedId] = useState(null)
  const [dropTarget, setDropTarget] = useState('')
  const year = visibleMonth.getFullYear()
  const month = visibleMonth.getMonth()
  const today = dateKey(new Date())
  const monthTitle = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(visibleMonth)
  const days = useMemo(() => {
    const firstDay = new Date(year, month, 1)
    const offset = (firstDay.getDay() + 6) % 7
    const numberOfDays = new Date(year, month + 1, 0).getDate()
    const cellCount = Math.ceil((offset + numberOfDays) / 7) * 7

    return Array.from({ length: cellCount }, (_, index) => new Date(year, month, index - offset + 1))
  }, [month, year])
  const filtered = schedule.filter((item) => {
    const itemDate = String(item.scheduled_date).slice(0, 10)
    return (!filters.from || itemDate >= filters.from)
      && (!filters.to || itemDate <= filters.to)
      && (!filters.status || item.status === filters.status)
      && (!filters.course_id || String(item.lesson?.subject?.course_id) === filters.course_id)
      && (!filters.subject_id || String(item.lesson?.subject_id) === filters.subject_id)
  })
  const itemsByDate = useMemo(() => {
    const grouped = new Map()
    for (const item of filtered) {
      const key = String(item.scheduled_date).slice(0, 10)
      grouped.set(key, [...(grouped.get(key) || []), item])
    }
    for (const items of grouped.values()) {
      items.sort((left, right) => (left.start_time || '').localeCompare(right.start_time || ''))
    }
    return grouped
  }, [filtered])
  const changeFilter = (key, value) => setFilters((current) => ({ ...current, [key]: value }))

  function handleDragStart(event, item) {
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', String(item.id))
    setDraggedId(String(item.id))
  }

  function handleDragOver(event, day) {
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
    setDropTarget(day)
  }

  function handleDrop(event, day) {
    event.preventDefault()
    const itemId = event.dataTransfer.getData('text/plain')
    const item = schedule.find((scheduleItem) => String(scheduleItem.id) === itemId)
    setDraggedId(null)
    setDropTarget('')
    if (item && String(item.scheduled_date).slice(0, 10) !== day) onMove(item, day)
  }

  return <section className="panel calendar-panel">
    <div className="calendar-toolbar">
      <div className="calendar-month-heading">
        <h2>{monthTitle}</h2>
        <span>{filtered.filter((item) => String(item.scheduled_date).slice(0, 7) === `${year}-${String(month + 1).padStart(2, '0')}`).length} aulas no mês</span>
      </div>
      <div className="calendar-navigation" aria-label="Navegação do calendário">
        <button className="icon-button calendar-arrow" type="button" onClick={() => setVisibleMonth(new Date(year, month - 1, 1))} aria-label="Mês anterior"><Icon name="chevron-left"/></button>
        <button className="button secondary calendar-today" type="button" onClick={() => { const currentDate = new Date(); setVisibleMonth(new Date(currentDate.getFullYear(), currentDate.getMonth(), 1)) }}>Hoje</button>
        <button className="icon-button calendar-arrow next" type="button" onClick={() => setVisibleMonth(new Date(year, month + 1, 1))} aria-label="Próximo mês"><Icon name="chevron-left"/></button>
      </div>
    </div>

    <div className="filters calendar-filters">
      <label>De<input type="date" value={filters.from} onChange={(event) => changeFilter('from', event.target.value)}/></label>
      <label>Até<input type="date" value={filters.to} onChange={(event) => changeFilter('to', event.target.value)}/></label>
      <label>Curso<select value={filters.course_id} onChange={(event) => setFilters((current) => ({ ...current, course_id: event.target.value, subject_id: '' }))}><option value="">Todos os cursos</option>{courses.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
      <label>Disciplina<select value={filters.subject_id} onChange={(event) => changeFilter('subject_id', event.target.value)}><option value="">Todas</option>{subjects.filter((item) => !filters.course_id || String(item.course_id) === filters.course_id).map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
      <label>Situação<select value={filters.status} onChange={(event) => changeFilter('status', event.target.value)}><option value="">Todas</option><option value="pending">Pendentes</option><option value="completed">Concluídas</option></select></label>
      <button className="text-button" type="button" onClick={() => setFilters({ from: '', to: '', course_id: '', subject_id: '', status: '' })}>Limpar filtros</button>
    </div>

    <div className="calendar-scroll">
      <div className="calendar-grid" role="grid" aria-label={`Calendário de ${monthTitle}`}>
        {weekDays.map((day) => <div className="calendar-weekday" role="columnheader" key={day}>{day}</div>)}
        {days.map((day) => {
          const key = dateKey(day)
          const dayItems = itemsByDate.get(key) || []
          const outsideMonth = day.getMonth() !== month
          return <div className={`calendar-day ${outsideMonth ? 'outside-month' : ''} ${key === today ? 'is-today' : ''} ${dropTarget === key ? 'drag-target' : ''}`} role="gridcell" key={key} onDragOver={(event) => handleDragOver(event, key)} onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setDropTarget('') }} onDrop={(event) => handleDrop(event, key)}>
            <div className="calendar-day-header"><span className="calendar-day-number">{day.getDate()}</span>{dayItems.length > 0 && <span className="day-count">{dayItems.length}</span>}</div>
            <div className="calendar-events">{dayItems.map((item) => <article className={`calendar-event ${item.status} ${draggedId === String(item.id) ? 'is-dragging' : ''}`} key={item.id} draggable onDragStart={(event) => handleDragStart(event, item)} onDragEnd={() => { setDraggedId(null); setDropTarget('') }}>
              <div className="calendar-event-top"><button className="event-details" type="button" onClick={() => onEdit(item)} title="Editar aula agendada"><span className="event-time">{scheduleTimeLabel(item)}</span><strong>{item.lesson?.name || 'Aula'}</strong><span className="event-course">{item.lesson?.subject?.course?.name} · {item.lesson?.subject?.name}</span></button><button className="event-delete" type="button" onClick={() => onDelete(`/schedule/${item.id}`, 'este agendamento')} aria-label="Excluir agendamento" title="Excluir agendamento"><Icon name="trash" size={13}/></button></div>
              <button className={`event-status-badge ${item.status}`} type="button" onClick={() => onRequestStatusChange(item)} aria-label={`Status: ${item.status === 'completed' ? 'Concluída' : 'Pendente'}. Clique para alterar.`} title="Clique para alterar o status"><Icon name={item.status === 'completed' ? 'check' : 'clock'} size={12}/><span>{item.status === 'completed' ? 'Concluída' : 'Pendente'}</span></button>
            </article>)}</div>
            <button className="calendar-add" type="button" onClick={() => onAdd(key)} aria-label={`Adicionar aula em ${key}`}><Icon name="plus" size={14}/><span>Adicionar aula</span></button>
          </div>
        })}
      </div>
    </div>
  </section>
}
