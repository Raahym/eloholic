import { Loader2 } from 'lucide-react'

/**
 * A review that is still running, said plainly: what is happening, how far along it is, and
 * that there is nothing to do but wait. A thin bar with "Analysing positions" was read as a
 * review that wasn't working.
 * `compact` is for a bar of buttons, where it stands in for the button that isn't ready yet.
 * `hint` is the longer why, shown on hover.
 */
export function ReviewWait(props: { title: string; note: string; fraction: number; compact?: boolean; hint?: string; className?: string }) {
  // Never 100: at that point the review is on screen and this is gone.
  const percent = Math.max(0, Math.min(99, Math.floor(100 * props.fraction)))
  const c = props.compact
  return (
    <div className={props.className} title={props.hint} data-testid="review-wait">
      <div className={`flex items-center gap-2 font-semibold ${c ? 'text-sm' : 'text-base'}`}>
        <Loader2 className={`shrink-0 animate-spin ${c ? 'h-4 w-4' : 'h-5 w-5'}`} aria-hidden />
        <span className="min-w-0 flex-1" role="status">
          {props.title}
        </span>
        <span className="tabular-nums" aria-hidden>
          {percent}%
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={props.title}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className={`overflow-hidden rounded-full bg-black/10 dark:bg-white/10 ${c ? 'mt-1.5 h-1.5' : 'mt-2 h-2'}`}
      >
        <div className="h-full origin-left bg-accent transition-transform" style={{ transform: `scaleX(${percent / 100})` }} />
      </div>
      <p className={`text-muted ${c ? 'mt-1 text-xs' : 'mt-2 text-sm'}`}>{props.note}</p>
    </div>
  )
}
