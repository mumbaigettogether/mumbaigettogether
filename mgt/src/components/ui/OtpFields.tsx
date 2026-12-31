export default function OtpFields({ value, onChange }: { value: string; onChange: (code: string) => void }) {
  return (
    <label className="group relative mx-auto flex w-fit gap-3">
      <input aria-label="Four-character verification code" autoComplete="one-time-code"
        className="absolute inset-0 z-10 w-full cursor-text opacity-0"
        value={value} onFocus={event => event.target.select()}
        onClick={event => event.currentTarget.setSelectionRange(value.length, value.length)}
        onChange={event => onChange(event.target.value.replace(/[^a-z0-9]/gi, "").slice(0, 4).toUpperCase())} />
      {[0, 1, 2, 3].map(index => (
        <span key={index} aria-hidden className={"grid size-13 place-items-center rounded-full border text-xl font-semibold " +
          (index === Math.min(value.length, 3) ? "border-border group-focus-within:border-primary group-focus-within:bg-primary/15" : "border-border")}>
          {value[index]}
        </span>
      ))}
    </label>
  );
}
