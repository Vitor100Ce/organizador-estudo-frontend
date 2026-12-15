import { useCallback, useEffect, useMemo, useState } from 'react'
import { clearAuthToken, getAuthToken, list, request, save, remove } from './api/client.js'
import Icon from './components/Icon.jsx'
import AuthPage from './components/AuthPage.jsx'
import Modal from './components/Modal.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import CoursesPage from './pages/CoursesPage.jsx'
import SchedulePage from './pages/SchedulePage.jsx'
import PerformancePage from './pages/PerformancePage.jsx'
import ChartsPage from './pages/ChartsPage.jsx'
import './App.css'

const navigation = [
  { id: 'dashboard', label: 'Visão geral', icon: 'grid' },
  { id: 'courses', label: 'Cursos e aulas', icon: 'book' },
  { id: 'schedule', label: 'Cronograma', icon: 'calendar' },
  { id: 'performance', label: 'Desempenho', icon: 'check' },
  { id: 'charts', label: 'Gráficos', icon: 'chart' },
]
const today = () => {
  const date = new Date()
  const offset = date.getTimezoneOffset() * 60_000
  return new Date(date.getTime() - offset).toISOString().slice(0, 10)
}
const emptyScheduleFilters = { from: '', to: '', course_id: '', subject_id: '', status: '' }

function flattenLessons(courses) {
  return courses.flatMap((course) => (course.subjects || []).flatMap((subject) => (subject.lessons || []).map((lesson) => ({ ...lesson, subject, course }))))
}

export default function App() {
  const [page, setPage] = useState('dashboard')
  const [user, setUser] = useState(null)
  const [authChecking, setAuthChecking] = useState(() => Boolean(getAuthToken()))
  const [theme, setTheme] = useState(() => window.localStorage.getItem('estuda-theme') === 'dark' ? 'dark' : 'light')
  const [courses, setCourses] = useState([])
  const [dashboard, setDashboard] = useState(null)
  const [schedule, setSchedule] = useState([])
  const [results, setResults] = useState([])
  const [date, setDate] = useState(today())
  const [filters, setFilters] = useState(emptyScheduleFilters)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(() => Boolean(getAuthToken()))
  const [error, setError] = useState('')
  const [dialog, setDialog] = useState(null)
  const [toast, setToast] = useState('')
  const lessons = useMemo(() => flattenLessons(courses), [courses])
  const courseOptions = courses.map((course) => ({ value: course.id, label: course.name }))
  const subjectOptions = courses.flatMap((course) => (course.subjects || []).map((subject) => ({ value: subject.id, course_id: course.id, label: `${course.name} · ${subject.name}` })))
  const lessonOptions = lessons.map((lesson) => ({ value: lesson.id, course_id: lesson.course.id, subject_id: lesson.subject.id, label: `${lesson.course.name} · ${lesson.subject.name} · ${lesson.name}` }))

  const reload = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [courseRows, dashboardData, scheduleRows, resultRows] = await Promise.all([
        list('/courses'), request(`/dashboard?date=${date}`), list('/schedule'), list('/question-results'),
      ])
      const fullCourses = await Promise.all(courseRows.map(async (course) => {
        const subjects = await list(`/courses/${course.id}/subjects`)
        const populated = await Promise.all(subjects.map(async (subject) => ({ ...subject, lessons: await list(`/subjects/${subject.id}/lessons`) })))
        return { ...course, subjects: populated }
      }))
      setCourses(fullCourses)
      setDashboard(dashboardData)
      setSchedule(scheduleRows)
      setResults(resultRows)
    } catch (loadError) {
      setError(loadError.message || 'Falha ao carregar dados da API.')
    } finally {
      setLoading(false)
    }
  }, [date])

  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null)
      setCourses([])
      setDashboard(null)
      setSchedule([])
      setResults([])
    }
    window.addEventListener('estuda:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('estuda:unauthorized', handleUnauthorized)
  }, [])
  useEffect(() => {
    if (!getAuthToken()) return

    request('/auth/me')
      .then((response) => setUser(response.user))
      .catch(() => clearAuthToken())
      .finally(() => setAuthChecking(false))
  }, [])
  useEffect(() => {
    if (!user) return undefined
    const timeout = window.setTimeout(() => void reload(), 0)
    return () => window.clearTimeout(timeout)
  }, [reload, user])
  useEffect(() => {
    if (!toast) return undefined
    const timeout = window.setTimeout(() => setToast(''), 3000)
    return () => window.clearTimeout(timeout)
  }, [toast])
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    window.localStorage.setItem('estuda-theme', theme)
  }, [theme])

  async function update(action, message) {
    await action()
    await reload()
    setDialog(null)
    setToast(message)
  }
  async function logout() {
    try {
      await request('/auth/logout', { method: 'POST' })
    } catch {
      // Clear the local session even if the server is unavailable.
    }
    clearAuthToken()
    setUser(null)
    setCourses([])
    setDashboard(null)
    setSchedule([])
    setResults([])
  }
  async function deleteItem(path, label) {
    if (!window.confirm(`Excluir ${label}?`)) return
    try { await update(() => remove(path), 'Item excluído.') } catch (deleteError) { setToast(deleteError.message) }
  }
  function confirmScheduleStatusChange(item) {
    const isCompleted = item.status === 'completed'
    const lessonName = item.lesson?.name || 'esta aula'

    if (isCompleted) {
      setDialog({
        title: 'Marcar aula como pendente?',
        description: `Confirma que deseja reabrir “${lessonName}”?`,
        fields: [],
        submitLabel: 'Marcar pendente',
        onSubmit: () => update(() => save(`/schedule/${item.id}`, { status: 'pending' }, 'PATCH'), 'Aula marcada como pendente.'),
      })
      return
    }

    const fields = [
      { name: 'start_time', label: 'Início (opcional)', type: 'time', resetFields: ['end_time'] },
      { name: 'end_time', label: 'Fim (opcional)', type: 'time', disabled: (values) => !values.start_time || Boolean(values.duration_minutes), clearFields: ['duration_minutes'] },
      { name: 'duration_minutes', label: 'Duração (minutos, opcional)', type: 'number', min: 1, disabled: (values) => Boolean(values.end_time), clearFields: ['end_time'] },
    ]
    const initial = {
      start_time: item.start_time?.slice(0, 5) || '',
      end_time: item.end_time?.slice(0, 5) || '',
      duration_minutes: item.duration_minutes ?? '',
    }

    setDialog({
      title: 'Concluir aula?',
      description: `Deseja registrar o início e o fim ou informar uma duração para ${lessonName}? O preenchimento é opcional.`,
      fields,
      initial,
      submitLabel: 'Concluir aula',
      onSubmit: (values) => update(() => save(`/schedule/${item.id}`, {
        status: 'completed',
        start_time: values.start_time || null,
        end_time: values.end_time || null,
        duration_minutes: values.duration_minutes ? Number(values.duration_minutes) : null,
      }, 'PATCH'), 'Aula finalizada.'),
    })
  }
  async function moveSchedule(item, scheduledDate) {
    if (String(item.scheduled_date).slice(0, 10) === scheduledDate) return
    try {
      await save(`/schedule/${item.id}`, { scheduled_date: scheduledDate }, 'PATCH')
      setSchedule((current) => current.map((entry) => entry.id === item.id ? { ...entry, scheduled_date: scheduledDate } : entry))
      const formattedDate = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long' }).format(new Date(`${scheduledDate}T12:00:00`))
      setToast(`Aula movida para ${formattedDate}.`)
    } catch (moveError) {
      setToast(moveError.message || 'Não foi possível mover a aula.')
    }
  }

  function openCourse(course) {
    const fields = [
      { name: 'name', label: 'Nome', required: true },
      { name: 'description', label: 'Descrição', type: 'textarea' },
      { name: 'daily_goal_minutes', label: 'Meta diária (minutos)', type: 'number', min: 1, max: 1440, required: true, default: 60 },
    ]
    setDialog({ title: course ? 'Editar curso' : 'Novo curso', fields, initial: course || {}, onSubmit: (values) => update(() => save(course ? `/courses/${course.id}` : '/courses', { ...values, daily_goal_minutes: Number(values.daily_goal_minutes) }, course ? 'PUT' : 'POST'), 'Curso salvo.') })
  }
  function openSubject(course, subject) {
    const fields = [{ name: 'name', label: 'Nome da disciplina', required: true }, { name: 'description', label: 'Descrição', type: 'textarea' }]
    setDialog({ title: subject ? 'Editar disciplina' : `Disciplina · ${course.name}`, fields, initial: subject || {}, onSubmit: (values) => update(() => save(`/courses/${course.id}/subjects${subject ? `/${subject.id}` : ''}`, values, subject ? 'PUT' : 'POST'), 'Disciplina salva.') })
  }
  function openCourseGoal(course) {
    const fields = [{ name: 'daily_goal_minutes', label: 'Meta diária (minutos)', type: 'number', min: 1, max: 1440, required: true }]
    setDialog({ title: `Meta diária · ${course.name}`, fields, initial: course, onSubmit: (values) => update(() => save(`/courses/${course.id}`, { daily_goal_minutes: Number(values.daily_goal_minutes) }, 'PATCH'), 'Meta atualizada.') })
  }
  function openSubjectName(course, subject) {
    const fields = [{ name: 'name', label: 'Nome da disciplina', required: true }]
    setDialog({ title: `Renomear · ${subject.name}`, fields, initial: subject, onSubmit: (values) => update(() => save(`/courses/${course.id}/subjects/${subject.id}`, { name: values.name }, 'PATCH'), 'Nome da disciplina atualizado.') })
  }
  function openLesson(subject, lesson) {
    const fields = [{ name: 'name', label: 'Nome da aula', required: true }, { name: 'description', label: 'Descrição', type: 'textarea' }, { name: 'estimated_minutes', label: 'Duração estimada (minutos)', type: 'number', min: 1 }, { name: 'position', label: 'Posição', type: 'number', min: 0, default: 0 }]
    setDialog({ title: lesson ? 'Editar aula' : `Aula · ${subject.name}`, fields, initial: lesson || {}, onSubmit: (values) => update(() => save(`/subjects/${subject.id}/lessons${lesson ? `/${lesson.id}` : ''}`, { ...values, estimated_minutes: values.estimated_minutes ? Number(values.estimated_minutes) : null, position: Number(values.position || 0) }, lesson ? 'PUT' : 'POST'), 'Aula salva.') })
  }
  function openSchedule(item, scheduledDate = today()) {
    const requiresCourse = (values) => !values.course_id
    const fields = [
      { name: 'course_id', label: 'Curso', type: 'select', options: courseOptions, required: true, placeholder: 'Selecione primeiro o curso', resetFields: ['lesson_id'] },
      { name: 'lesson_id', label: 'Aula', type: 'select', options: (values) => lessonOptions.filter((lesson) => String(lesson.course_id) === String(values.course_id)), required: true, disabled: requiresCourse, placeholder: (values) => lessonOptions.some((lesson) => String(lesson.course_id) === String(values.course_id)) ? 'Selecione uma aula' : 'Este curso ainda não tem aulas' },
      { name: 'scheduled_date', label: 'Data', type: 'date', required: true, disabled: requiresCourse },
      { name: 'start_time', label: 'Início', type: 'time', disabled: requiresCourse, resetFields: ['end_time'] },
      { name: 'end_time', label: 'Fim', type: 'time', disabled: (values) => requiresCourse(values) || !values.start_time || Boolean(values.duration_minutes), clearFields: ['duration_minutes'] },
      { name: 'duration_minutes', label: 'Duração (minutos)', type: 'number', min: 1, disabled: (values) => requiresCourse(values) || Boolean(values.end_time), clearFields: ['end_time'] },
      { name: 'notes', label: 'Observações', type: 'textarea', disabled: requiresCourse },
    ]
    const initial = item ? { ...item, course_id: item.lesson?.subject?.course_id, scheduled_date: String(item.scheduled_date).slice(0, 10), start_time: item.start_time?.slice(0, 5) || '', end_time: item.end_time?.slice(0, 5) || '', duration_minutes: item.duration_minutes ?? '' } : { scheduled_date: scheduledDate }
    setDialog({ title: item ? 'Editar agendamento' : 'Agendar aula', fields, initial, onSubmit: (values) => {
      const payload = { ...values, lesson_id: Number(values.lesson_id), duration_minutes: values.duration_minutes ? Number(values.duration_minutes) : null, end_time: values.end_time || null }
      delete payload.course_id
      return update(() => save(item ? `/schedule/${item.id}` : '/schedule', payload, item ? 'PATCH' : 'POST'), 'Cronograma atualizado.')
    } })
  }
  function openResult(result = null) {
    if (result && !/^\d+$/.test(String(result.id ?? ''))) {
      setToast('Não foi possível identificar este resultado. Atualize a página e tente novamente.')
      return
    }

    const fields = [
      { name: 'course_id', label: 'Curso', type: 'select', options: courseOptions, required: true, placeholder: 'Selecione um curso', resetFields: ['subject_id', 'lesson_id'] },
      { name: 'subject_id', label: 'Disciplina (opcional)', type: 'select', options: (values) => subjectOptions.filter((subject) => String(subject.course_id) === String(values.course_id)), disabled: (values) => !values.course_id, placeholder: 'Todas as disciplinas', resetFields: ['lesson_id'] },
      { name: 'lesson_id', label: 'Aula (opcional)', type: 'select', options: (values) => lessonOptions.filter((lesson) => String(lesson.course_id) === String(values.course_id) && (!values.subject_id || String(lesson.subject_id) === String(values.subject_id))), disabled: (values) => !values.course_id, placeholder: 'Todas as aulas' },
      { name: 'name', label: 'Nome (opcional)', placeholder: 'Ex: simulado, revisão...' },
      { name: 'correct', label: 'Acertos', type: 'number', min: 0, required: true },
      { name: 'incorrect', label: 'Erros', type: 'number', min: 0, required: true },
      { name: 'recorded_on', label: 'Data', type: 'date', required: true, default: today() },
    ]
    const initial = result ? {
      course_id: String(result.course_id ?? ''),
      subject_id: result.subject_id == null ? '' : String(result.subject_id),
      lesson_id: result.lesson_id == null ? '' : String(result.lesson_id),
      name: result.name ?? '',
      correct: String(result.correct ?? 0),
      incorrect: String(result.incorrect ?? 0),
      recorded_on: String(result.recorded_on ?? today()).slice(0, 10),
    } : {}

    setDialog({ title: result ? 'Editar questões' : 'Registrar questões', fields, initial, onSubmit: (values) => {
      const payload = {
        ...values,
        course_id: Number(values.course_id),
        subject_id: values.subject_id ? Number(values.subject_id) : null,
        lesson_id: values.lesson_id ? Number(values.lesson_id) : null,
        correct: Number(values.correct),
        incorrect: Number(values.incorrect),
      }
      return update(() => save(result ? `/question-results/${result.id}` : '/question-results', payload, result ? 'PUT' : 'POST'), result ? 'Resultado atualizado.' : 'Resultado registrado.')
    } })
  }

  if (authChecking) return <div className="auth-loading">Verificando sua sessão…</div>
  if (!user) return <AuthPage onAuthenticated={(authenticatedUser) => setUser(authenticatedUser)} theme={theme} onToggleTheme={() => setTheme((value) => value === 'light' ? 'dark' : 'light')} />

  const current = navigation.find((item) => item.id === page)
  const filteredCourses = courses.filter((course) => `${course.name} ${course.description || ''}`.toLocaleLowerCase('pt-BR').includes(search.toLocaleLowerCase('pt-BR')))
  return <div className="app-shell">
    <aside className="sidebar"><a className="brand" href="#dashboard"><span className="brand-icon"><Icon name="book"/></span>estuda<span className="period">.</span></a><p className="nav-label">ESPAÇO DE ESTUDOS</p><nav>{navigation.map((item) => <button key={item.id} className={`nav-item ${page === item.id ? 'active' : ''}`} onClick={() => setPage(item.id)}><Icon name={item.icon}/>{item.label}</button>)}</nav><div className="sidebar-note"><strong>Um passo de cada vez.</strong><p>Constância hoje, resultado amanhã.</p></div></aside>
    <main className="main"><header className="topbar"><span>Workspace / <strong>{current.label}</strong></span><div className="topbar-right"><span className="topbar-user">{user.name}</span><span>{new Intl.DateTimeFormat('pt-BR', { dateStyle: 'full' }).format(new Date())}</span><button className="button secondary logout-button" type="button" onClick={logout}>Sair</button><button className="theme-toggle" type="button" onClick={() => setTheme((value) => value === 'light' ? 'dark' : 'light')} aria-label={theme === 'light' ? 'Ativar tema escuro' : 'Ativar tema claro'} aria-pressed={theme === 'dark'} title={theme === 'light' ? 'Ativar tema escuro' : 'Ativar tema claro'}><Icon name={theme === 'light' ? 'moon' : 'sun'} size={17}/></button></div></header><div className="content">
      <div className="page-heading"><div><small>SUA JORNADA DE APRENDIZADO</small><h1>{current.label}<span className="period">.</span></h1></div>{page === 'courses' && <button className="button primary" onClick={() => openCourse()}><Icon name="plus"/> Novo curso</button>}{page === 'schedule' && <button className="button primary" onClick={() => openSchedule()}><Icon name="plus"/> Agendar aula</button>}{page === 'performance' && <button className="button primary" onClick={() => openResult()}><Icon name="plus"/> Registrar questões</button>}</div>
      {error && <div className="error-banner" role="alert">{error} <button onClick={reload}>Tentar novamente</button></div>}{loading && <p className="loading">Carregando seus dados…</p>}
      {!loading && page === 'dashboard' && <DashboardPage courses={courses} dashboard={dashboard} schedule={schedule} results={results} date={date} setDate={setDate} onOpenSchedule={() => setPage('schedule')} onComplete={confirmScheduleStatusChange} onEditSchedule={openSchedule} onDelete={deleteItem}/>}
      {!loading && page === 'courses' && <CoursesPage courses={filteredCourses} search={search} setSearch={setSearch} onEditCourse={openCourse} onUpdateGoal={openCourseGoal} onDelete={deleteItem} onAddSubject={openSubject} onEditSubject={openSubject} onUpdateSubjectName={openSubjectName} onAddLesson={openLesson} onEditLesson={openLesson}/>}
      {!loading && page === 'schedule' && <SchedulePage schedule={schedule} filters={filters} setFilters={setFilters} courses={courseOptions} subjects={subjectOptions} onAdd={(scheduledDate) => openSchedule(null, scheduledDate)} onMove={moveSchedule} onRequestStatusChange={confirmScheduleStatusChange} onEdit={openSchedule} onDelete={deleteItem}/>}
      {!loading && page === 'performance' && <PerformancePage results={results} dashboard={dashboard} onEditResult={openResult} onDeleteResult={deleteItem}/>}
      {!loading && page === 'charts' && <ChartsPage courseOptions={courseOptions} subjectOptions={subjectOptions}/>}
    </div></main>
    {dialog && <Modal {...dialog} onClose={() => setDialog(null)}/>}{toast && <div className="toast" role="status">✓ {toast}</div>}
  </div>
}
