export default function AdminSectionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="min-h-[70vh] bg-canvas">{children}</div>;
}
