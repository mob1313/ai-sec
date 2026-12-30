import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { glossary, lessons, levels } from '../content/catalog'
import { placementLevel, placementQuiz } from '../content/placement'
import { Quiz } from '../components/Quiz'
import { useProgress } from '../lib/progress-context'

export function RoadmapPage() {
  const { state } = useProgress()
  return (
    <div className="page">
      <div className="kicker">Roadmap</div>
      <h1>Skill tree</h1>
      <p className="lede">Each level unlocks the next set of skills. You can open any lesson, and the tree shows what you have finished.</p>
      <div className="skill-tree">
        {levels.map((level) => {
          const group = lessons.filter((lesson) => lesson.level === level.id)
          const done = group.filter((lesson) => state.completedLessons.includes(lesson.id)).length
          const exam = state.examBest[String(level.id)]
          return (
            <section key={level.id} className="card skill-level">
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <h2>{level.name}: {level.title}</h2>
                <span className="pill">{done}/{group.length} lessons</span>
              </div>
              <p className="muted">{level.summary}</p>
              <ol className="skill-lessons">
                {group.map((lesson) => (
                  <li key={lesson.id} className={state.completedLessons.includes(lesson.id) ? 'done' : ''}>
                    <Link to={`/lesson/${lesson.slug}`}>{lesson.title}</Link>
                    <span className="muted"> · {lesson.minutes} min</span>
                  </li>
                ))}
              </ol>
              <p>
                <Link to={`/exam/${level.id}`}>Level exam</Link>
                {exam !== undefined && <span className="muted"> · best {exam}%</span>}
              </p>
            </section>
          )
        })}
      </div>
    </div>
  )
}

export function PlacementPage() {
  const { setPlacement, state } = useProgress()
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [done, setDone] = useState(false)
  const resultRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (done) resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [done])
  const correct = placementQuiz.filter((question) => answers[question.id] === question.answer).length
  const level = placementLevel(correct)
  const target = levels.find((item) => item.id === level)

  return (
    <div className="page page-narrow">
      <div className="kicker">Placement</div>
      <h1>Find a starting level</h1>
      <p className="lede">Ten questions. The result suggests where to begin. It does not skip the certificate requirements.</p>
      {state.placementLevel !== null && <p className="muted">Last suggestion: Level {state.placementLevel}.</p>}
      {placementQuiz.map((question, index) => (
        <fieldset key={question.id} className="card" style={{ marginBottom: 12 }}>
          <legend>{index + 1}. {question.prompt}</legend>
          {question.choices.map((choice, choiceIndex) => (
            <button
              key={choice}
              type="button"
              className={`choice ${answers[question.id] === choiceIndex ? 'selected' : ''} ${done && choiceIndex === question.answer ? 'correct' : ''} ${done && answers[question.id] === choiceIndex && choiceIndex !== question.answer ? 'wrong' : ''}`}
              onClick={() => !done && setAnswers((current) => ({ ...current, [question.id]: choiceIndex }))}
            >
              {choice}
            </button>
          ))}
          {done && <p className="explain">{question.explanation}</p>}
        </fieldset>
      ))}
      {!done ? (
        <button
          className="btn btn-primary"
          disabled={placementQuiz.some((question) => answers[question.id] === undefined)}
          onClick={() => {
            setDone(true)
            setPlacement(level)
          }}
        >
          See suggested level
        </button>
      ) : (
        <div className="card" ref={resultRef}>
          <h2>{correct}/10 correct</h2>
          <p>Suggested start: {target?.name} {target?.title}.</p>
          <Link className="btn btn-primary" to={`/level/${target?.slug}`}>Open that level</Link>
        </div>
      )}
    </div>
  )
}

export function ExamPage() {
  const { levelId } = useParams()
  const level = Number(levelId)
  const { recordExam, state } = useProgress()
  const questions = useMemo(() => {
    const group = lessons.filter((lesson) => lesson.level === level)
    const picked: typeof group[number]['quiz'] = []
    for (const lesson of group) {
      const question = lesson.quiz[0]
      if (question) picked.push({ ...question, id: `${lesson.id}-${question.id}` })
    }
    for (const lesson of group) {
      if (picked.length >= 10) break
      const question = lesson.quiz[1]
      if (question) picked.push({ ...question, id: `${lesson.id}-${question.id}` })
    }
    return picked.slice(0, 10)
  }, [level])
  const meta = levels.find((item) => item.id === level)
  if (!meta || questions.length === 0) return <div className="page"><h1>Exam not found</h1></div>

  return (
    <div className="page page-narrow">
      <div className="kicker">{meta.name} exam</div>
      <h1>{meta.title} final exam</h1>
      <p className="lede">Ten questions drawn from this level. Score 80% or higher to pass. You can retry.</p>
      {state.examBest[String(level)] !== undefined && <p className="muted">Best score: {state.examBest[String(level)]}%</p>}
      <Quiz
        key={level}
        lessonId={`exam-${level}`}
        questions={questions}
        passPercent={80}
        completeOnPass={false}
        title="Final exam"
        onScored={(percent) => recordExam(level, percent)}
      />
    </div>
  )
}

export function FlashcardsPage() {
  const { state, reviewCard } = useProgress()
  const [now] = useState(() => Date.now())
  const due = glossary.filter((term) => {
    const card = state.cards[term.term]
    return !card || card.due <= now
  })
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const card = due[index]

  function grade(value: 'again' | 'hard' | 'good' | 'easy') {
    if (!card) return
    reviewCard(card.term, value)
    setFlipped(false)
    setIndex(0)
  }

  return (
    <div className="page page-narrow">
      <div className="kicker">Review</div>
      <h1>Flashcards</h1>
      <p className="lede">Glossary terms come back on a spaced schedule. {due.length} cards are due.</p>
      {!card ? (
        <div className="card"><p>No cards are due. Come back later, or review the glossary.</p></div>
      ) : (
        <div className="card flashcard" aria-live="polite">
          <p className="kicker">{flipped ? 'Definition' : 'Term'}</p>
          <h2>{flipped ? card.definition : card.term}</h2>
          {!flipped ? (
            <button className="btn btn-primary" onClick={() => setFlipped(true)}>Show definition</button>
          ) : (
            <div className="row">
              <button className="btn" onClick={() => grade('again')}>Again</button>
              <button className="btn" onClick={() => grade('hard')}>Hard</button>
              <button className="btn btn-primary" onClick={() => grade('good')}>Good</button>
              <button className="btn" onClick={() => grade('easy')}>Easy</button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
