export const metadata = { title: "MGT Admin", robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <main className="min-h-dvh text-foreground [color-scheme:dark]">{children}</main>;
}
