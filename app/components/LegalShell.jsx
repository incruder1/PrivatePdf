import Nav from "./Nav";
import Footer from "./Footer";

export default function LegalShell({ title, updated, children }) {
  return (
    <div>
      <Nav />
      <main className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
        <div className="text-xs uppercase tracking-widest text-[var(--muted-2)]">
          Legal
        </div>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
          {title}
        </h1>
        {updated ? (
          <div className="mt-2 text-xs text-[var(--muted)]">
            Last updated {updated}
          </div>
        ) : null}
        <article className="prose mt-10 max-w-none text-sm leading-7 text-[var(--muted)]">
          {children}
        </article>
      </main>
      <Footer />
    </div>
  );
}
