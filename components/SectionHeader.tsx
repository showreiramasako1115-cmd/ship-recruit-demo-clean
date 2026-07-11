export function SectionHeader({
  eyebrow,
  title,
  action,
}: {
  eyebrow?: string;
  title: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-end justify-between gap-3">
      <div>
        {eyebrow ? (
          <p className="text-[11px] font-black uppercase tracking-[0.14em] text-sea-600">
            {eyebrow}
          </p>
        ) : null}
        <h2 className="mt-1 text-xl font-black leading-tight text-navy-900">
          {title}
        </h2>
      </div>
      {action}
    </div>
  );
}
