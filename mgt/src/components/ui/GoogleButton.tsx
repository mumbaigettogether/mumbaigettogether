import AuthButton, { type AuthButtonProps } from "./AuthButton";

export default function GoogleButton({ children, ...props }: AuthButtonProps) {
  return (
    <AuthButton {...props} type="button" className="border border-border bg-card-elevated hover:bg-card-hover">
      <svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.1 3.5-8.8Z"/>
        <path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 8-2.9l-3.9-3a7.2 7.2 0 0 1-10.9-3.8h-4v3.1A12 12 0 0 0 12 24Z"/>
        <path fill="#FBBC05" d="M5.2 14.3a7.4 7.4 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8Z"/>
        <path fill="#EA4335" d="M12 4.7c1.8 0 3.4.6 4.6 1.8L20 3.1A11.9 11.9 0 0 0 1.2 6.6l4 3.1A7.2 7.2 0 0 1 12 4.7Z"/>
      </svg>
      {children}
    </AuthButton>
  );
}
