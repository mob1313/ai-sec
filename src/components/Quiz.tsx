import { useState } from 'react'
import type { QuizQuestion } from '../content/types'
import { useProgress } from '../lib/progress-context'

export function Quiz({
  lessonId,
  questions,
  passPercent = 75,
  onScored,
  completeOnPass = true,
  title = 'Check your understanding',
}: {
  lessonId: string
  questions: QuizQuestion[]
  passPercent?: number
  onScored?: (percent: number) => void
  completeOnPass?: boolean
  title?: string
}) {
  const { recordQuiz, completeLesson, state } = useProgress()
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [submitted, setSubmitted] = useState(false)

  const correct = questions.filter((q) => answers[q.id] === q.answer).length
  const percent = questions.length ? Math.round((correct / questions.length) * 100) : 0
  const passed = percent >= passPercent
  const best = state.quizBest[lessonId]

  return (
    <section className="card quiz" aria-labelledby="quiz-title">
      <h2 id="quiz-title">{title}</h2>
      <p className="muted">Score {passPercent}% or higher to pass. You can retry.</p>
      {questions.map((q, idx) => (
        <fieldset key={q.id} style={{ border: 0, padding: 0, margin: '0 0 18px' }}>
          <legend>
            <strong>
              {idx + 1}. {q.prompt}
            </strong>
          </legend>
          {q.choices.map((choice, cIdx) => {
            const selected = answers[q.id] === cIdx
            let cls = 'choice'
            if (selected) cls += ' selected'
            if (submitted && cIdx === q.answer) cls += ' correct'
            if (submitted && selected && cIdx !== q.answer) cls += ' wrong'
            return (
              <button
                key={cIdx}
                type="button"
                className={cls}
                onClick={() => {
                  if (!submitted) setAnswers((a) => ({ ...a, [q.id]: cIdx }))
                }}
              >
                {choice}
              </button>
            )
          })}
          {submitted && <p className="explain">{q.explanation}</p>}
        </fieldset>
      ))}
      <div className="row">
        {!submitted ? (
          <button
            className="btn btn-primary"
            disabled={questions.some((q) => answers[q.id] === undefined)}
            onClick={() => {
              setSubmitted(true)
              recordQuiz(lessonId, percent)
              onScored?.(percent)
              if (completeOnPass && percent >= passPercent) completeLesson(lessonId)
            }}
          >
            Submit answers
          </button>
        ) : (
          <button
            className="btn"
            onClick={() => {
              setSubmitted(false)
              setAnswers({})
            }}
          >
            Try again
          </button>
        )}
        {submitted && (
          <span>
            {correct}/{questions.length} correct ({percent}%). {passed ? 'Passed.' : 'Review the explanations and retry.'}
          </span>
        )}
        {best !== undefined && <span className="muted">Best score: {best}%</span>}
      </div>
    </section>
  )
}
