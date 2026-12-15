import Icon from './Icon.jsx'
import { dateLabel } from '../format.js'

export function Stat({ label, value, icon }) { return <article className="stat-card"><span className="stat-icon"><Icon name={icon}/></span><span>{label}</span><strong>{value}</strong></article> }
export function Progress({ value, max }) { return <div className="progress"><span style={{ width: `${Math.min(100, Math.round(value / max * 100))}%` }}/></div> }
export function Empty({ text }) { return <p className="empty">{text}</p> }
export function ScheduleList({ items, onComplete, onEdit, onDelete }) {
  return items.length ? <div className="schedule-list">{items.map((item) => <article className="schedule-row" key={item.id}><button className={`check ${item.status}`} title="Alterar situação" onClick={() => onComplete(item)}><Icon name="check" size={15}/></button><div className="schedule-main"><strong>{item.lesson?.name || 'Aula'}</strong><span>{item.lesson?.subject?.course?.name} · {item.lesson?.subject?.name}</span><small>{dateLabel(item.scheduled_date)} {item.start_time ? `· ${String(item.start_time).slice(0, 5)}` : ''}{item.duration_minutes ? ` · ${item.duration_minutes} min` : item.end_time ? `–${String(item.end_time).slice(0, 5)}` : ''}</small></div><span className={`status ${item.status}`}>{item.status === 'completed' ? 'Concluído' : 'Pendente'}</span><div className="row-actions"><button className="icon-button" onClick={() => onEdit(item)} aria-label="Editar"><Icon name="edit" size={16}/></button><button className="icon-button danger-text" onClick={() => onDelete(`/schedule/${item.id}`, 'este agendamento')} aria-label="Excluir"><Icon name="trash" size={16}/></button></div></article>)}</div> : <Empty text="Nenhum agendamento. Crie um para organizar seus estudos."/>
}
export function QuestionResultList({ items, onEdit, onDelete }) {
  return items.length ? <div className="record-list">{items.map((item) => {
    const context = [item.course?.name, item.subject?.name].filter(Boolean).join(' · ')
    const title = item.name || item.lesson?.name || item.subject?.name || item.course?.name || 'Registro de questões'

    return <article key={item.id}><div><strong>{title}</strong><span>{context}</span></div><strong>{item.correct}/{item.total} questões</strong><small>{dateLabel(item.recorded_on)}</small>{item.id != null && <div className="row-actions"><button className="icon-button" onClick={() => onEdit(item)} aria-label="Editar questões"><Icon name="edit" size={16}/></button><button className="icon-button danger-text" onClick={() => onDelete(`/question-results/${item.id}`, 'este resultado de questões')} aria-label="Excluir questões"><Icon name="trash" size={16}/></button></div>}</article>
  })}</div> : <Empty text="Ainda não há resultados de questões."/>
}
