export default function EmptyState({
  title,
  text,
  children,
}: {
  title: string;
  text?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-md border border-dashed bg-card/50 px-6 py-14 text-center">
      <h3 className="font-heading text-xl font-semibold">{title}</h3>
      {text && <p className="mt-2 max-w-md text-sm text-muted-foreground">{text}</p>}
      {children && <div className="mt-5">{children}</div>}
    </div>
  );
}
