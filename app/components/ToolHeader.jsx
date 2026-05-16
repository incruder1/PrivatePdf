import PrivacyBadge from "./PrivacyBadge";

export default function ToolHeader({ tool, title, blurb }) {
  return (
    <header className="flex flex-col gap-3">
      <div className="text-xs uppercase tracking-widest text-[var(--muted-2)]">
        Tool · {tool}
      </div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
        <PrivacyBadge />
      </div>
      {blurb ? (
        <p className="max-w-2xl text-sm text-[var(--muted)]">{blurb}</p>
      ) : null}
    </header>
  );
}
