import InputField from "./InputField";

export default function DatePicker({ value, onChange }: { value: string; onChange: (date: string) => void }) {
  const now = new Date();
  const today = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  return <InputField label="Date of birth" type="date" autoComplete="bday" required
    max={today} value={value} onChange={event => onChange(event.target.value)} />;
}
