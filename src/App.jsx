import { useCallback, useEffect, useMemo, useState } from 'react'
import './App.css'

const API_URL = import.meta.env.VITE_API_BASE_URL || '/api'

const iconPaths = {
  book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z" /><path d="M4 5.5v16M8 7h8M8 11h8" /></>,
  grid: <><rect x="3" y="3" width="7" height="7" rx="2" /><rect x="14" y="3" width="7" height="7" rx="2" /><rect x="3" y="14" width="7" height="7" rx="2" /><rect x="14" y="14" width="7" height="7" rx="2" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M16 3v4M8 3v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01" /></>,
  chart: <><path d="M4 19V5M4 19h17" /><path d="m7 15 4-4 3 2 6-7" /><path d="M16 6h4v4" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
  plus: <><path d="M12 5v14M5 12h14" /></>,
  edit: <><path d="M12 20h9" /><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z" /></>,
  trash: <><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6" /></>,
  arrow: <><path d="M7 17 17 7M7 7h10v10" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5M3 16l9 5 9-5" /></>,
  dots: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
  close: <><path d="m18 6-12 12M6 6l12 12" /></>,
  target: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1" /></>,
  sparkle: <><path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3Z" /><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z" /></>,
  moon: <path d="M20.4 15.1A8.5 8.5 0 0 1 8.9 3.6 8.5 8.5 0 1 0 20.4 15.1Z" />,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></>,
  chevron: <path d="m9 18 6-6-6-6" />,
  refresh: <><path d="M20 7v5h-5" /><path d="M4 17v-5h5" /><path d="M5.6 9A7 7 0 0 1 18 6l2 6M4 12l2 6a7 7 0 0 0 12.4-3" /></>,
}

function Icon({ name, size = 20, strokeWidth = 1.8, className = '' }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {iconPaths[name]}
    </svg>
  )
}

function formatGoal(minutes = 0) {
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  if (!hours) return `${rest} min/dia`
  if (!rest) return `${hours}h/dia`
  return `${hours}h ${rest}min/dia`
}

function getCourseColor(index) {
  return ['violet', 'mint', 'peach', 'blue'][index % 4]
}

function CourseMark({ name, color }) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase()

  return <div className={`course-mark ${color}`}>{initials || 'ES'}</div>
}

function CourseCard({ course, index, onManage, onEdit, onDelete }) {
  const color = getCourseColor(index)
  const subjectCount = course.subjects?.length || 0
  const lessonCount = course.subjects?.reduce(
    (total, subject) => total + (subject.lessons?.length || 0),
    0,
  ) || 0

  return (
    <article className="course-card">
      <div className={`course-card-art ${color}`}>
        <span className="art-orbit orbit-one" />
        <span className="art-orbit orbit-two" />
        <span className="art-dot" />
        <CourseMark name={course.name} color={color} />
        <button className="icon-button card-menu" type="button" onClick={() => onEdit(course)} aria-label={`Editar ${course.name}`}>
          <Icon name="edit" size={16} />
        </button>
      </div>
      <div className="course-card-content">
        <div className="course-card-heading">
          <div>
            <p className="eyebrow">CURSO</p>
            <h3>{course.name}</h3>
          </div>
          <span className={`course-status ${color}`}><span /> Em andamento</span>
        </div>
        <p className="course-description">
          {course.description || 'Seu próximo objetivo começa com um passo de cada vez.'}
        </p>
        <div className="course-card-meta">
          <span><Icon name="layers" size={16} /> {subjectCount} {subjectCount === 1 ? 'disciplina' : 'disciplinas'}</span>
          <span><Icon name="book" size={16} /> {lessonCount} {lessonCount === 1 ? 'aula' : 'aulas'}</span>
        </div>
        <div className="course-card-footer">
          <div className="goal-label"><span className="goal-icon"><Icon name="target" size={15} /></span><span>Meta diária</span></div>
          <strong>{formatGoal(course.daily_goal_minutes ?? 60)}</strong>
        </div>
        <div className="course-card-actions">
          <button className="manage-course-button" type="button" onClick={() => onManage(course)}>
            Gerenciar disciplinas <Icon name="chevron" size={15} />
          </button>
          <button className="icon-button course-delete-button" type="button" onClick={() => onDelete(course)} aria-label={`Excluir ${course.name}`}>
            <Icon name="trash" size={16} />
          </button>
        </div>
      </div>
    </article>
  )
}

function CourseFormModal({ course, onClose, onSaved }) {
  const [form, setForm] = useState({
    name: course?.name || '',
    description: course?.description || '',
    daily_goal_minutes: String(course?.daily_goal_minutes ?? 60),
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')

    try {
      const response = await fetch(`${API_URL}/courses${course ? `/${course.id}` : ''}`, {
        method: course ? 'PUT' : 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          description: form.description.trim() || null,
          daily_goal_minutes: Number(form.daily_goal_minutes),
        }),
      })
      const result = await response.json()

      if (!response.ok) {
        const validationMessage = Object.values(result.errors || {}).flat()[0]
        throw new Error(validationMessage || result.message || 'Não foi possível cadastrar o curso.')
      }

      onSaved(result)
    } catch (requestError) {
      setError(requestError.message || 'Não foi possível conectar à API.')
    } finally {
      setSaving(false)
    }
  }

  async function updateGoalOnly() {
    setSaving(true)
    setError('')
    try {
      const response = await fetch(`${API_URL}/courses/${course.id}`, {
        method: 'PATCH',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({ daily_goal_minutes: Number(form.daily_goal_minutes) }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.message || 'Não foi possível atualizar a meta.')
      onSaved(result)
    } catch (requestError) {
      setError(requestError.message || 'Não foi possível conectar à API.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="course-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-header">
          <div className="modal-icon"><Icon name="book" size={22} /></div>
          <button className="icon-button modal-close" type="button" onClick={onClose} aria-label="Fechar">
            <Icon name="close" />
          </button>
          <p className="eyebrow">{course ? 'EDITAR OBJETIVO' : 'NOVO OBJETIVO'}</p>
          <h2 id="modal-title">{course ? 'Atualize seu curso' : 'Vamos começar um curso?'}</h2>
          <p className="modal-subtitle">Organize seus estudos e acompanhe seu progresso em um só lugar.</p>
        </div>
        <form className="course-form" onSubmit={handleSubmit}>
          <label className="form-field">
            <span>Nome do curso <b>*</b></span>
            <input
              autoFocus
              required
              maxLength={255}
              name="name"
              value={form.name}
              onChange={updateField}
              placeholder="Ex.: Concurso SEDES"
            />
          </label>
          <label className="form-field">
            <span>Descrição <small>Opcional</small></span>
            <textarea
              name="description"
              value={form.description}
              onChange={updateField}
              placeholder="Conte um pouco sobre seu objetivo..."
              rows="3"
            />
          </label>
          <label className="form-field">
            <span>Meta diária de estudo</span>
            <div className="input-with-suffix">
              <Icon name="target" size={18} />
              <input
                required
                type="number"
                min="1"
                max="1440"
                name="daily_goal_minutes"
                value={form.daily_goal_minutes}
                onChange={updateField}
              />
              <span>minutos por dia</span>
            </div>
            <small className="field-hint">Você poderá alterar essa meta depois.</small>
          </label>
          {error && <div className="form-error" role="alert">{error}</div>}
          <div className="modal-actions">
            <button className="button button-quiet" type="button" onClick={onClose}>Cancelar</button>
            {course && <button className="text-button patch-link" type="button" onClick={updateGoalOnly} disabled={saving}>Atualizar só a meta (PATCH)</button>}
            <button className="button button-primary" type="submit" disabled={saving}>
              {saving ? <span className="button-spinner" /> : <Icon name={course ? 'edit' : 'plus'} size={17} />}
              {saving ? 'Salvando...' : course ? 'Salvar alterações' : 'Criar curso'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

function SubjectFormModal({ courseId, subject, onClose, onSaved }) {
  const [form, setForm] = useState({ name: subject?.name || '', description: subject?.description || '' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function submit(method, payload) {
    setSaving(true)
    setError('')
    try {
      const path = subject
        ? `/courses/${courseId}/subjects/${subject.id}`
        : `/courses/${courseId}/subjects`
      const response = await fetch(`${API_URL}${path}`, {
        method,
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const result = await response.json()
      if (!response.ok) {
        const validationMessage = Object.values(result.errors || {}).flat()[0]
        throw new Error(validationMessage || result.message || 'Não foi possível salvar a disciplina.')
      }
      onSaved(result)
    } catch (requestError) {
      setError(requestError.message || 'Não foi possível conectar à API.')
    } finally {
      setSaving(false)
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    submit(subject ? 'PUT' : 'POST', {
      name: form.name.trim(),
      description: form.description.trim() || null,
    })
  }

  return (
    <div className="modal-backdrop nested-modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="course-modal subject-form-modal" role="dialog" aria-modal="true" aria-labelledby="subject-modal-title">
        <div className="modal-header">
          <div className="modal-icon"><Icon name="layers" size={22} /></div>
          <button className="icon-button modal-close" type="button" onClick={onClose} aria-label="Fechar"><Icon name="close" /></button>
          <p className="eyebrow">{subject ? 'EDITAR DISCIPLINA' : 'NOVA DISCIPLINA'}</p>
          <h2 id="subject-modal-title">{subject ? 'Atualize a disciplina' : 'Adicione uma disciplina'}</h2>
          <p className="modal-subtitle">Ela ficará vinculada a este curso.</p>
        </div>
        <form className="course-form" onSubmit={handleSubmit}>
          <label className="form-field">
            <span>Nome da disciplina <b>*</b></span>
            <input autoFocus required maxLength={255} value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} placeholder="Ex.: Direito Constitucional" />
          </label>
          <label className="form-field">
            <span>Descrição <small>Opcional</small></span>
            <textarea rows="3" value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} placeholder="Anotações sobre a disciplina..." />
          </label>
          {error && <div className="form-error" role="alert">{error}</div>}
          <div className="modal-actions">
            <button className="button button-quiet" type="button" onClick={onClose}>Cancelar</button>
            {subject && <button className="text-button patch-link" type="button" onClick={() => submit('PATCH', { name: form.name.trim() })} disabled={saving}>Atualizar só o nome (PATCH)</button>}
            <button className="button button-primary" type="submit" disabled={saving}>
              {saving ? <span className="button-spinner" /> : <Icon name={subject ? 'edit' : 'plus'} size={17} />}
              {saving ? 'Salvando...' : subject ? 'Salvar alterações' : 'Adicionar disciplina'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

function ManageSubjectsModal({ courseId, onClose, onDataChanged }) {
  const [course, setCourse] = useState(null)
  const [subjects, setSubjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [subjectForm, setSubjectForm] = useState(null)

  useEffect(() => {
    let active = true
    Promise.all([
        fetch(`${API_URL}/courses/${courseId}`, { headers: { Accept: 'application/json' } }),
        fetch(`${API_URL}/courses/${courseId}/subjects`, { headers: { Accept: 'application/json' } }),
      ])
      .then(async ([courseResponse, subjectsResponse]) => {
        const [courseResult, subjectsResult] = await Promise.all([courseResponse.json(), subjectsResponse.json()])
        if (!courseResponse.ok) throw new Error(courseResult.message || 'Não foi possível carregar o curso.')
        if (!subjectsResponse.ok) throw new Error(subjectsResult.message || 'Não foi possível carregar as disciplinas.')
        return [courseResult, subjectsResult]
      })
      .then(([courseResult, subjectsResult]) => {
        if (!active) return
        setCourse(courseResult)
        setSubjects(Array.isArray(subjectsResult) ? subjectsResult : subjectsResult.data || [])
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || 'Não foi possível conectar à API.')
      })
      .finally(() => { if (active) setLoading(false) })

    return () => { active = false }
  }, [courseId])

  async function deleteSubject(subject) {
    if (!window.confirm(`Excluir a disciplina “${subject.name}”?`)) return
    try {
      const response = await fetch(`${API_URL}/courses/${courseId}/subjects/${subject.id}`, {
        method: 'DELETE',
        headers: { Accept: 'application/json' },
      })
      if (!response.ok) {
        const result = await response.json()
        throw new Error(result.message || 'Não foi possível excluir a disciplina.')
      }
      setSubjects((current) => current.filter((item) => item.id !== subject.id))
      onDataChanged()
    } catch (requestError) {
      setError(requestError.message || 'Não foi possível conectar à API.')
    }
  }

  function handleSubjectSaved(savedSubject) {
    setSubjects((current) => {
      const exists = current.some((item) => item.id === savedSubject.id)
      return exists
        ? current.map((item) => item.id === savedSubject.id ? { ...item, ...savedSubject } : item)
        : [...current, { ...savedSubject, lessons: [] }]
    })
    setSubjectForm(null)
    onDataChanged()
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="manage-modal" role="dialog" aria-modal="true" aria-labelledby="manage-title">
        <header className="manage-modal-header">
          <div className="modal-icon"><Icon name="layers" size={22} /></div>
          <button className="icon-button modal-close" type="button" onClick={onClose} aria-label="Fechar"><Icon name="close" /></button>
          <p className="eyebrow">ORGANIZAÇÃO DO CURSO</p>
          <h2 id="manage-title">{course?.name || 'Disciplinas'}</h2>
          <p className="modal-subtitle">Consulte e organize as disciplinas deste curso.</p>
        </header>
        <div className="subjects-toolbar">
          <div><strong>Disciplinas</strong><span>{subjects.length}</span></div>
          <button className="button button-primary" type="button" onClick={() => setSubjectForm({ mode: 'create' })}>
            <Icon name="plus" size={17} /> Nova disciplina
          </button>
        </div>
        <div className="subjects-list">
          {error && <div className="form-error" role="alert">{error}</div>}
          {loading ? (
            <div className="subjects-empty">Carregando disciplinas...</div>
          ) : subjects.length ? subjects.map((subject, index) => (
            <article className="subject-row" key={subject.id}>
              <div className={`subject-number ${getCourseColor(index)}`}>{String(index + 1).padStart(2, '0')}</div>
              <div className="subject-info">
                <strong>{subject.name}</strong>
                <span>{subject.lessons?.length || 0} {(subject.lessons?.length || 0) === 1 ? 'aula' : 'aulas'}{subject.description ? ` · ${subject.description}` : ''}</span>
              </div>
              <button className="icon-button subject-action" type="button" onClick={() => setSubjectForm({ mode: 'edit', subject })} aria-label={`Editar ${subject.name}`}><Icon name="edit" size={16} /></button>
              <button className="icon-button subject-action delete" type="button" onClick={() => deleteSubject(subject)} aria-label={`Excluir ${subject.name}`}><Icon name="trash" size={16} /></button>
            </article>
          )) : !error ? (
            <div className="subjects-empty"><span className="empty-book"><Icon name="layers" size={23} /></span><strong>Nenhuma disciplina ainda</strong><span>Adicione a primeira para organizar as aulas deste curso.</span></div>
          ) : null}
        </div>
        <footer className="manage-modal-footer"><button className="button button-quiet" type="button" onClick={onClose}>Fechar</button></footer>
      </section>
      {subjectForm && <SubjectFormModal key={subjectForm.subject?.id || 'new'} courseId={courseId} subject={subjectForm.subject} onClose={() => setSubjectForm(null)} onSaved={handleSubjectSaved} />}
    </div>
  )
}

function App() {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingCourse, setEditingCourse] = useState(null)
  const [courseToManage, setCourseToManage] = useState(null)
  const [toast, setToast] = useState('')
  const [theme, setTheme] = useState(() => window.localStorage.getItem('estuda-theme') || 'light')

  const fetchCourses = useCallback(async () => {
    const response = await fetch(`${API_URL}/courses`, {
      headers: { Accept: 'application/json' },
    })
    const result = await response.json()
    if (!response.ok) throw new Error(result.message || 'Não foi possível carregar os cursos.')
    return Array.isArray(result) ? result : result.data || []
  }, [])

  const loadCourses = useCallback(async () => {
    setLoading(true)
    setLoadError('')

    try {
      setCourses(await fetchCourses())
    } catch (error) {
      setLoadError(error.message || 'Não foi possível conectar à API.')
    } finally {
      setLoading(false)
    }
  }, [fetchCourses])

  useEffect(() => {
    let active = true

    fetchCourses()
      .then((items) => { if (active) setCourses(items) })
      .catch((error) => { if (active) setLoadError(error.message || 'Não foi possível conectar à API.') })
      .finally(() => { if (active) setLoading(false) })

    return () => { active = false }
  }, [fetchCourses])

  useEffect(() => {
    if (!toast) return undefined
    const timeout = window.setTimeout(() => setToast(''), 3500)
    return () => window.clearTimeout(timeout)
  }, [toast])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    window.localStorage.setItem('estuda-theme', theme)
  }, [theme])

  const filteredCourses = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('pt-BR')
    if (!query) return courses
    return courses.filter((course) =>
      `${course.name} ${course.description || ''}`.toLocaleLowerCase('pt-BR').includes(query),
    )
  }, [courses, search])

  const dailyGoal = courses.reduce((total, course) => total + Number(course.daily_goal_minutes || 60), 0)
  const disciplineCount = courses.reduce((total, course) => total + (course.subjects?.length || 0), 0)

  const refreshCoursesQuietly = useCallback(async () => {
    try {
      setCourses(await fetchCourses())
    } catch {
      // Keep the current list visible if the refresh fails.
    }
  }, [fetchCourses])

  function handleCourseSaved(course) {
    setCourses((current) => {
      const exists = current.some((item) => item.id === course.id)
      return exists
        ? current.map((item) => item.id === course.id ? { ...item, ...course, subjects: item.subjects } : item)
        : [{ ...course, subjects: [] }, ...current]
    })
    setModalOpen(false)
    setEditingCourse(null)
    setToast(editingCourse ? 'Curso atualizado com sucesso!' : 'Curso cadastrado com sucesso!')
  }

  async function deleteCourse(course) {
    if (!window.confirm(`Excluir o curso “${course.name}” e todo o conteúdo vinculado?`)) return
    try {
      const response = await fetch(`${API_URL}/courses/${course.id}`, {
        method: 'DELETE',
        headers: { Accept: 'application/json' },
      })
      if (!response.ok) {
        const result = await response.json()
        throw new Error(result.message || 'Não foi possível excluir o curso.')
      }
      setCourses((current) => current.filter((item) => item.id !== course.id))
      setToast('Curso excluído com sucesso.')
    } catch (error) {
      setToast(error.message || 'Não foi possível conectar à API.')
    }
  }

  const today = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long', day: 'numeric', month: 'long',
  }).format(new Date())

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#inicio" aria-label="Estuda, início">
          <span className="brand-symbol"><Icon name="book" size={21} strokeWidth={2.1} /></span>
          <span>estuda<span className="brand-period">.</span></span>
        </a>
        <div className="sidebar-label">MENU</div>
        <nav className="main-nav" aria-label="Navegação principal">
          <a className="nav-item" href="#visao-geral"><Icon name="grid" /><span>Visão geral</span></a>
          <a className="nav-item active" href="#cursos" aria-current="page"><Icon name="book" /><span>Meus cursos</span><span className="nav-indicator" /></a>
          <a className="nav-item disabled" href="#calendario" aria-disabled="true"><Icon name="calendar" /><span>Calendário</span><span className="soon-tag">EM BREVE</span></a>
          <a className="nav-item disabled" href="#desempenho" aria-disabled="true"><Icon name="chart" /><span>Desempenho</span><span className="soon-tag">EM BREVE</span></a>
        </nav>
        <div className="sidebar-bottom">
          <div className="focus-card">
            <span className="focus-sparkle"><Icon name="sparkle" size={18} /></span>
            <p className="focus-title">Um passo de cada vez.</p>
            <p className="focus-copy">Sua constância de hoje constrói o resultado de amanhã.</p>
            <div className="focus-decoration"><span /><span /><span /><span /><span /><span /><span /></div>
          </div>
          <div className="sidebar-profile">
            <div className="profile-avatar">VT</div>
            <div className="profile-copy"><strong>Meu espaço</strong><span>Área de estudos</span></div>
            <button type="button" className="icon-button profile-more" aria-label="Opções do perfil"><Icon name="dots" /></button>
          </div>
        </div>
      </aside>

      <main className="main-content" id="cursos">
        <header className="topbar">
          <div className="breadcrumb"><span>Workspace</span><Icon name="chevron" size={15} /><strong>Meus cursos</strong></div>
          <div className="topbar-right">
            <span className="today-label">{today}</span>
            <span className="topbar-divider" />
            <button
              type="button"
              className="theme-toggle"
              onClick={() => setTheme((current) => current === 'light' ? 'dark' : 'light')}
              aria-label={theme === 'light' ? 'Ativar modo escuro' : 'Ativar modo claro'}
              title={theme === 'light' ? 'Ativar modo escuro' : 'Ativar modo claro'}
            >
              <Icon name={theme === 'light' ? 'moon' : 'sun'} size={17} />
            </button>
            <div className="topbar-avatar">VT</div>
          </div>
        </header>

        <div className="page-container">
          <section className="welcome-row">
            <div>
              <p className="eyebrow welcome-eyebrow"><span className="eyebrow-line" /> SUA JORNADA DE APRENDIZADO</p>
              <h1>Seus cursos<span className="heading-dot">.</span></h1>
              <p className="welcome-copy">Cada grande conquista começa com uma boa organização.</p>
            </div>
            <button className="button button-primary add-course-button" type="button" onClick={() => { setEditingCourse(null); setModalOpen(true) }}>
              <Icon name="plus" size={19} /> Novo curso
            </button>
          </section>

          <section className="summary-grid" aria-label="Resumo dos cursos">
            <article className="summary-card summary-purple">
              <div className="summary-icon"><Icon name="book" size={19} /></div>
              <div className="summary-text"><span>Cursos ativos</span><strong>{loading ? '—' : courses.length.toString().padStart(2, '0')}</strong></div>
              <div className="summary-art"><span /><span /><span /></div>
              <div className="summary-bottom"><span className="summary-caption">Objetivos em andamento</span><Icon name="arrow" size={15} /></div>
            </article>
            <article className="summary-card summary-green">
              <div className="summary-icon"><Icon name="layers" size={19} /></div>
              <div className="summary-text"><span>Disciplinas</span><strong>{loading ? '—' : disciplineCount.toString().padStart(2, '0')}</strong></div>
              <div className="summary-art summary-art-green"><span /><span /><span /></div>
              <div className="summary-bottom"><span className="summary-caption">Distribuídas nos seus cursos</span><Icon name="arrow" size={15} /></div>
            </article>
            <article className="summary-card summary-peach">
              <div className="summary-icon"><Icon name="target" size={19} /></div>
              <div className="summary-text"><span>Meta diária total</span><strong>{loading ? '—' : formatGoal(dailyGoal).replace('/dia', '')}</strong></div>
              <div className="summary-art summary-art-peach"><span /><span /><span /></div>
              <div className="summary-bottom"><span className="summary-caption">Somando todos os cursos</span><Icon name="arrow" size={15} /></div>
            </article>
          </section>

          <section className="courses-section">
            <div className="section-heading">
              <div>
                <div className="section-title-row"><h2>Seus objetivos</h2><span className="count-pill">{courses.length}</span></div>
                <p>Acompanhe seus planos e mantenha o foco no que importa.</p>
              </div>
              <label className="search-box">
                <Icon name="search" size={18} />
                <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar curso..." aria-label="Buscar curso" />
                <kbd>⌘ K</kbd>
              </label>
            </div>

            {loadError ? (
              <div className="state-panel error-panel">
                <div className="state-icon error-icon"><Icon name="refresh" size={22} /></div>
                <h3>Não conseguimos carregar seus cursos</h3>
                <p>{loadError}. Confira se a API Laravel está rodando e tente novamente.</p>
                <button className="button button-secondary" type="button" onClick={loadCourses}><Icon name="refresh" size={16} /> Tentar novamente</button>
              </div>
            ) : loading ? (
              <div className="course-grid" aria-label="Carregando cursos">
                {[0, 1, 2].map((item) => <div className="skeleton-card" key={item}><div className="skeleton-art" /><div className="skeleton-line wide" /><div className="skeleton-line" /><div className="skeleton-line short" /></div>)}
              </div>
            ) : filteredCourses.length ? (
              <div className="course-grid">
                {filteredCourses.map((course, index) => <CourseCard key={course.id} course={course} index={index} onManage={setCourseToManage} onEdit={(item) => { setEditingCourse(item); setModalOpen(true) }} onDelete={deleteCourse} />)}
                <button className="add-course-card" type="button" onClick={() => { setEditingCourse(null); setModalOpen(true) }}>
                  <span className="add-card-icon"><Icon name="plus" size={20} /></span>
                  <strong>Adicionar outro curso</strong>
                  <span>Seus próximos objetivos começam aqui</span>
                </button>
              </div>
            ) : search ? (
              <div className="state-panel empty-panel">
                <div className="state-icon"><Icon name="search" size={22} /></div>
                <h3>Nenhum curso encontrado</h3>
                <p>Tente buscar por outro nome ou descrição.</p>
                <button className="text-button" type="button" onClick={() => setSearch('')}>Limpar busca</button>
              </div>
            ) : (
              <div className="state-panel empty-panel">
                <div className="empty-illustration"><div className="empty-ring ring-one" /><div className="empty-ring ring-two" /><div className="empty-book"><Icon name="book" size={28} /></div><span className="empty-spark spark-one">✦</span><span className="empty-spark spark-two">✧</span></div>
                <p className="eyebrow">SEU PRÓXIMO CAPÍTULO</p>
                <h3>Todo objetivo começa com um plano.</h3>
                <p>Cadastre seu primeiro curso e transforme seus estudos em uma jornada organizada.</p>
                <button className="button button-primary" type="button" onClick={() => { setEditingCourse(null); setModalOpen(true) }}><Icon name="plus" size={18} /> Cadastrar primeiro curso</button>
              </div>
            )}
          </section>

          {!loading && !loadError && courses.length > 0 && (
            <footer className="page-footer"><span><span className="footer-dot" /> Seus dados estão salvos com segurança</span><span>Feito para aprender no seu ritmo <span className="footer-heart">✦</span></span></footer>
          )}
        </div>
      </main>

      {modalOpen && <CourseFormModal key={editingCourse?.id || 'new'} course={editingCourse} onClose={() => { setModalOpen(false); setEditingCourse(null) }} onSaved={handleCourseSaved} />}
      {courseToManage && <ManageSubjectsModal key={courseToManage.id} courseId={courseToManage.id} onClose={() => setCourseToManage(null)} onDataChanged={refreshCoursesQuietly} />}
      {toast && <div className="toast-message" role="status"><span className="toast-check">✓</span>{toast}</div>}
    </div>
  )
}

export default App
