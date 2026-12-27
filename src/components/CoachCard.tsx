import type { MoveReview } from '../analysis/types'
import { ClassIcon } from './ClassIcon'
import { CLASS_META } from './classMeta'
import { VERDICT, noteUnderHeadline, replyToName, type CardReply } from './verdicts'

export function CoachCard({ review, reply, evals }: { review: MoveReview } & CardReply) {
  const meta = CLASS_META[review.cls]
  const note = noteUnderHeadline(review)
  const named = replyToName(note, reply)
  const scores = evals && (
    <span className="text-xs whitespace-nowrap tabular-nums text-muted">
      {evals[0]} → {evals[1]}
    </span>
  )
  return (
    <div className="flex gap-3 rounded-lg p-3" style={{ background: `${meta.color}22` }}>
      <ClassIcon cls={review.cls} size={28} />
      <div className="min-w-0 text-sm">
        <div className="font-semibold" style={{ color: meta.ink }}>
          {review.san} is {VERDICT[review.cls]}
        </div>
        {note && <div className="text-stone-600 dark:text-stone-300">{note}</div>}
        {named && (
          <div className="text-stone-600 dark:text-stone-300">
            The reply: {named}. {scores}
          </div>
        )}
        {!named && scores && <div>{scores}</div>}
      </div>
    </div>
  )
}
