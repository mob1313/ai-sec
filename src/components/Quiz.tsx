import { useState } from 'react'
import type { QuizQuestion } from '../content/types'
import { useProgress } from '../lib/progress'

export function Quiz({ lessonId, questions }: { lessonId: string; questions: QuizQuestion[] }) {
  const { recordQuiz, completeLesson, state } = useProgress()
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [submitted, setSubmitted] = useState(false)

  const correct = questions.filter((q) => answers[q.id] === q.answer).length
  const percent = questions.length ? Math.round((correct / questions.length) * 100) : 0
  const passed = percent >= 75
  const best = state.quizBest[lessonId]

  return (
    <section className="card quiz" aria-labelledby="quiz-title">
      <h2 id="quiz-title">Check your understanding</h2>
      <p className="muted">Score 75% or higher to mark this lesson complete. You can retry.</p>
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
              if (percent >= 75) completeLesson(lessonId)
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
            {correct}/{questions.length} correct ({percent}%). {passed ? 'Lesson marked complete.' : 'Review the explanations and retry.'}
          </span>
        )}
        {best !== undefined && <span className="muted">Best score: {best}%</span>}
      </div>
    </section>
  )
}
