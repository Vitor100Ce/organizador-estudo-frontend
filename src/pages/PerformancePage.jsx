import { QuestionResultList, Stat } from '../components/DataViews.jsx'
import { duration } from '../format.js'
export default function PerformancePage({ results, dashboard, onEditResult, onDeleteResult }) {
  const questions = results.reduce((total, item) => total + Number(item.total), 0)
  const correct = results.reduce((total, item) => total + Number(item.correct), 0)
  const courses = dashboard?.courses || []
  const totalStudySeconds = courses.reduce((total, course) => total + Number(course.study_seconds || 0), 0)
  const completedLessons = courses.reduce((total, course) => total + Number(course.schedule.completed || 0), 0)
  return <><div className="stats-grid"><Stat label="Tempo em aulas concluídas" value={duration(totalStudySeconds)} icon="clock"/><Stat label="Aulas concluídas" value={completedLessons} icon="book"/><Stat label="Questões" value={questions} icon="chart"/><Stat label="Aproveitamento" value={`${questions ? Math.round(correct / questions * 100) : 0}%`} icon="check"/></div><section className="panel"><div className="panel-heading"><div><h2>Desempenho por curso</h2><p>O tempo considera a duração dos itens concluídos no cronograma.</p></div></div>{courses.length ? courses.map((course) => <article className="progress-row" key={course.id}><div><strong>{course.name}</strong><span>{duration(course.study_seconds)} em aulas · {course.questions.correct}/{course.questions.total} questões · {course.schedule.completed} aulas concluídas</span></div><strong>{course.schedule.pending} pendentes</strong></article>) : <p className="empty">Cadastre cursos para acompanhar o desempenho.</p>}</section><section className="panel"><div className="panel-heading"><div><h2>Resultados de questões</h2><p>Acertos, erros e fonte dos exercícios.</p></div></div><QuestionResultList items={results} onEdit={onEditResult} onDelete={onDeleteResult}/></section></>
}
