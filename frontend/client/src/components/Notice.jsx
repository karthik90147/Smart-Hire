// MAIN AGENDA: a small coloured message box (red for errors, green for success).
// Every page used to repeat the same <p className=...> code; now they all use this one.
// If `children` is empty it renders nothing, so you can always write <Notice>{message}</Notice>.

export default function Notice({ type = 'error', children }) {
  if (!children) return null;
  const style = type === 'error' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700';
  return <p className={`rounded p-2 text-sm ${style}`}>{children}</p>;
}
