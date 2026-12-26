// A labelled input box, styled once and reused in every form.
// Usage: <TextField label="Email" id="email" type="email" value={...} onChange={...} />
export default function TextField({ label, id, ...inputProps }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-slate-300">
        {label}
      </label>
      <input
        id={id}
        {...inputProps}
        className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white
                   placeholder:text-slate-500
                   focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/30"
      />
    </div>
  );
}