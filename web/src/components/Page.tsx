// Standard page frame: generous spacing, a clear title, optional actions.
export default function Page({
  title,
  description,
  actions,
  children,
  wide = false,
}: {
  title: string;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <div className={`mx-auto w-full ${wide ? "max-w-6xl" : "max-w-4xl"} px-5 pb-28 pt-8 md:px-10 md:pb-16 md:pt-12`}>
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="title">{title}</h1>
          {description && <p className="mt-2 text-[15px] text-muted">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </header>
      {children}
    </div>
  );
}
