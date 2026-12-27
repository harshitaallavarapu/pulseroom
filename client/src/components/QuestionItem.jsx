// One question in the list.
// Props: question (the data), voted (did *I* upvote it?), onVote (what to do on tap), disabled
export default function QuestionItem({ question, voted, onVote, disabled }) {
  const answered = question.status === 'answered';

  return (
    <li
      className={`flex gap-3 rounded-xl border p-4 ${
        question.pinned ? 'border-violet-500/50 bg-violet-500/5' : 'border-slate-800 bg-slate-900/60'
      } ${answered ? 'opacity-60' : ''}`}
    >
      {/* Upvote button — violet when I've voted */}
      <button
        type="button"
        onClick={() => onVote(question._id)}
        disabled={disabled}
        aria-pressed={voted}
        aria-label={voted ? 'Remove your upvote' : 'Upvote this question'}
        className={`flex w-14 shrink-0 flex-col items-center justify-center rounded-lg border py-2
                    text-sm font-semibold transition disabled:opacity-50 ${
                      voted
                        ? 'border-violet-500 bg-violet-600 text-white'
                        : 'border-slate-700 text-slate-300 hover:bg-slate-800'
                    }`}
      >
        <span aria-hidden="true">👍</span>
        <span>{question.upvotes}</span>
      </button>

      <div className="min-w-0 flex-1 space-y-1">
        {(question.pinned || answered) && (
          <div className="flex flex-wrap gap-2 text-xs">
            {question.pinned && (
              <span className="rounded-full bg-violet-500/20 px-2 py-0.5 text-violet-300">📌 Pinned</span>
            )}
            {answered && (
              <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-emerald-300">✓ Answered</span>
            )}
          </div>
        )}
        <p className="whitespace-pre-wrap break-words">{question.text}</p>
      </div>
    </li>
  );
}