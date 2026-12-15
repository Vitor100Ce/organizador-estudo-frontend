import { useEffect, useMemo, useRef, useState } from 'react'
import { request } from '../api/client.js'
import './ChartsPage.css'

const palette = ['#7067d8', '#42a588', '#d99448', '#cc6b82', '#4f8fbd', '#9a70b0', '#788f4d', '#c67a54']
const currentMonth = () => {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}
const formatStudyTime = (seconds) => {
  const minutes = Math.round(seconds / 60)
  return minutes >= 60 ? `${Math.floor(minutes / 60)}h${minutes % 60 ? ` ${minutes % 60}m` : ''}` : `${minutes} min`
}

function smoothLinePath(points) {
  return points.reduce((path, point, index) => {
    if (index === 0) return `M ${point.x},${point.y}`
    const previous = points[index - 1]
    const middleX = (previous.x + point.x) / 2
    return `${path} C ${middleX},${previous.y} ${middleX},${point.y} ${point.x},${point.y}`
  }, '')
}

function ChartAxes({ days, left, top, plotWidth, plotHeight, maximum, formatValue }) {
  return <>
    {Array.from({ length: 5 }, (_, index) => {
      const ratio = index / 4
      const y = top + plotHeight - ratio * plotHeight
      const value = maximum * ratio

      return <g key={index}>
        <line x1={left} y1={y} x2={left + plotWidth} y2={y} className="chart-grid-line"/>
        <text x={left - 10} y={y + 4} textAnchor="end" className="chart-axis-label">{formatValue(value)}</text>
      </g>
    })}
    {days.map((day, index) => {
      if (day !== 1 && day % 5 !== 0 && day !== days.length) return null
      const x = left + (days.length > 1 ? index * plotWidth / (days.length - 1) : plotWidth / 2)
      return <text key={day} x={x} y={top + plotHeight + 23} textAnchor="middle" className="chart-axis-label">{day}</text>
    })}
  </>
}

function StudyLineChart({ days, series }) {
  const width = 940
  const height = 330
  const left = 66
  const right = 20
  const top = 16
  const bottom = 42
  const plotWidth = width - left - right
  const plotHeight = height - top - bottom
  const maximum = Math.max(3600, ...series.flatMap((item) => item.values))
  const hasData = series.some((item) => item.values.some((value) => value > 0))

  return <>
    {hasData ? <div className="chart-scroll"><svg className="chart-svg" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Tempo estudado por dia e disciplina">
      <ChartAxes days={days} left={left} top={top} plotWidth={plotWidth} plotHeight={plotHeight} maximum={maximum} formatValue={(value) => formatStudyTime(value)}/>
      {series.map((item, seriesIndex) => {
        const color = palette[seriesIndex % palette.length]
        const points = item.values.map((value, index) => {
          const x = left + (days.length > 1 ? index * plotWidth / (days.length - 1) : plotWidth / 2)
          const y = top + plotHeight - value / maximum * plotHeight
          return { x, y }
        })
        const gradientId = `study-area-${item.key}`
        const linePath = smoothLinePath(points)
        const areaPath = `${linePath} L ${points.at(-1).x},${top + plotHeight} L ${points[0].x},${top + plotHeight} Z`

        return <g key={item.key}>
          <defs><linearGradient id={gradientId} x1="0" y1={top} x2="0" y2={top + plotHeight} gradientUnits="userSpaceOnUse"><stop stopColor={color} stopOpacity="0.16"/><stop offset="1" stopColor={color} stopOpacity="0"/></linearGradient></defs>
          <path d={areaPath} fill={`url(#${gradientId})`}/>
          <path d={linePath} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
          {item.values.map((value, index) => {
            const { x, y } = points[index]
            return value > 0 ? <circle key={index} cx={x} cy={y} r="3.5" fill="white" stroke={color} strokeWidth="2"><title>{`Dia ${days[index]}: ${formatStudyTime(value)}`}</title></circle> : null
          })}
        </g>
      })}
    </svg></div> : <p className="empty">Não há tempo estudado registrado neste período.</p>}
    {series.length > 0 && <div className="chart-legend chart-legend--lines">{series.map((item, index) => <span key={item.key}><i style={{ background: palette[index % palette.length] }}/>{item.course} · {item.subject}</span>)}</div>}
  </>
}

function QuestionBarChart({ days, questions }) {
  const width = 940
  const height = 330
  const left = 66
  const right = 20
  const top = 16
  const bottom = 42
  const plotWidth = width - left - right
  const plotHeight = height - top - bottom
  const values = [...questions.correct, ...questions.incorrect]
  const maximum = Math.max(1, ...values)
  const slotWidth = plotWidth / days.length
  const barWidth = Math.min(9, slotWidth * 0.34)
  const hasData = values.some((value) => value > 0)

  return <>
    {hasData ? <div className="chart-scroll"><svg className="chart-svg" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Acertos e erros por dia">
      <ChartAxes days={days} left={left} top={top} plotWidth={plotWidth} plotHeight={plotHeight} maximum={maximum} formatValue={(value) => Math.round(value)}/>
      {days.map((day, index) => {
        const center = left + index * slotWidth + slotWidth / 2
        const correctHeight = questions.correct[index] / maximum * plotHeight
        const incorrectHeight = questions.incorrect[index] / maximum * plotHeight

        return <g key={day}>
          <rect x={center - barWidth - 1} y={top + plotHeight - correctHeight} width={barWidth} height={correctHeight} rx="3" fill="#56ad8d"><title>{`Dia ${day}: ${questions.correct[index]} acertos`}</title></rect>
          <rect x={center + 1} y={top + plotHeight - incorrectHeight} width={barWidth} height={incorrectHeight} rx="3" fill="#df8790"><title>{`Dia ${day}: ${questions.incorrect[index]} erros`}</title></rect>
        </g>
      })}
    </svg></div> : <p className="empty">Não há questões registradas neste período.</p>}
    <div className="chart-legend chart-legend--bars"><span><i className="legend-correct"/>Acertos</span><span><i className="legend-incorrect"/>Erros</span></div>
  </>
}

export default function ChartsPage({ courseOptions, subjectOptions }) {
  const monthInputRef = useRef(null)
  const [month, setMonth] = useState(currentMonth)
  const [courseId, setCourseId] = useState('')
  const [subjectId, setSubjectId] = useState('')
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const visibleSubjects = useMemo(() => subjectOptions.filter((subject) => !courseId || String(subject.course_id) === String(courseId)), [courseId, subjectOptions])

  useEffect(() => {
    let active = true
    const params = new URLSearchParams({ month })
    if (courseId) params.set('course_id', courseId)
    if (subjectId) params.set('subject_id', subjectId)

    setLoading(true)
    setError('')
    setData(null)
    request(`/analytics?${params}`)
      .then((result) => { if (active) setData(result) })
      .catch((loadError) => { if (active) setError(loadError.message || 'Não foi possível carregar os gráficos.') })
      .finally(() => { if (active) setLoading(false) })

    return () => { active = false }
  }, [month, courseId, subjectId])

  function changeCourse(value) {
    setCourseId(value)
    setSubjectId('')
  }

  function openMonthPicker() {
    monthInputRef.current?.showPicker?.()
  }

  return <>
    <section className="panel chart-filters">
      <label onClick={openMonthPicker}><span>Mês</span><input ref={monthInputRef} type="month" value={month} onChange={(event) => { if (event.target.value) setMonth(event.target.value) }}/></label>
      <label><span>Curso</span><select value={courseId} onChange={(event) => changeCourse(event.target.value)}><option value="">Todos os cursos</option>{courseOptions.map((course) => <option key={course.value} value={course.value}>{course.label}</option>)}</select></label>
      <label><span>Disciplina</span><select value={subjectId} onChange={(event) => setSubjectId(event.target.value)}><option value="">Todas as disciplinas</option>{visibleSubjects.map((subject) => <option key={subject.value} value={subject.value}>{subject.label}</option>)}</select></label>
    </section>
    {error && <div className="error-banner" role="alert">{error}</div>}
    {loading && <p className="loading">Carregando gráficos…</p>}
    {!loading && data && <>
      <section className="panel chart-panel">
        <div className="panel-heading"><div><h2>Tempo estudado</h2><p>Tempo diário no curso ou disciplina selecionados.</p></div></div>
        <StudyLineChart days={data.days} series={data.study_series}/>
      </section>
      <section className="panel chart-panel">
        <div className="panel-heading"><div><h2>Questões</h2><p>Acertos e erros registrados em cada dia do mês.</p></div></div>
        <QuestionBarChart days={data.days} questions={data.questions}/>
      </section>
    </>}
  </>
}
