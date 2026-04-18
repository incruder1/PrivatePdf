import Nav from "./components/Nav";
import Footer from "./components/Footer";
import WaitlistForm from "./components/WaitlistForm";
import Reveal from "./components/Reveal";
import { Icon } from "./components/Icons";
import { BRAND } from "./lib/brand";

const TOOLS = [
  { name: "Compress PDF", blurb: "Shrink size 40–70%", icon: "compress" },
  { name: "Merge PDFs", blurb: "Combine multiple files", icon: "merge" },
  { name: "Split PDF", blurb: "Extract any pages", icon: "split" },
  { name: "Images → PDF", blurb: "JPG, PNG, WebP", icon: "image" },
  { name: "PDF → Images", blurb: "Export as JPG/PNG", icon: "imageOut" },
  { name: "Rotate pages", blurb: "Fix orientation", icon: "rotate" },
  { name: "Password protect", blurb: "AES-256 encryption", icon: "lock" },
  { name: "Unlock PDF", blurb: "Remove password", icon: "unlock" },
  { name: "Add watermark", blurb: "Text or image", icon: "stamp" },
];

const USE_CASES = [
  {
    title: "Tax returns & payslips",
    body: "Don't hand Form 16s or ITRs to a random server in another country.",
    icon: "file",
  },
  {
    title: "Legal contracts & NDAs",
    body: "Confidentiality is a contractual obligation, not a preference.",
    icon: "gavel",
  },
  {
    title: "Medical records",
    body: "Prescriptions, reports and diagnoses are protected for a reason.",
    icon: "heart",
  },
  {
    title: "ID documents",
    body: "Passport, PAN, Aadhaar scans — never upload these, anywhere.",
    icon: "id",
  },
];

export default function LandingPage() {
  return (
    <div id="top">
      <Nav />
      <Hero />
      <ProofStrip />
      <ToolsGrid />
      <HowItWorks />
      <Comparison />
      <UseCases />
      <Waitlist />
      <Footer />
    </div>
  );
}

function Hero() {
  return (
    <section className="bg-hero relative overflow-hidden">
      <div className="grid-dots absolute inset-0 opacity-80" aria-hidden />
      <div className="relative mx-auto flex w-full max-w-6xl flex-col items-center px-4 pb-20 pt-20 text-center sm:px-6 sm:pb-28 sm:pt-28">
        <Reveal className="pill inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium text-[var(--muted)]">
          <span className="relative flex h-2 w-2">
            <span className="absolute inset-0 rounded-full bg-[var(--brand)] opacity-70 dot-pulse" />
            <span className="relative h-2 w-2 rounded-full bg-[var(--brand)]" />
          </span>
          Zero uploads · Zero servers · Zero risk
        </Reveal>

        <Reveal
          as="h1"
          delay={80}
          className="mt-6 max-w-4xl text-balance text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl md:text-7xl"
        >
          PDF tools that{" "}
          <span className="text-[var(--brand)]">never see</span> your files
        </Reveal>

        <Reveal
          as="p"
          delay={160}
          className="mt-6 max-w-2xl text-pretty text-base leading-7 text-[var(--muted)] sm:text-lg"
        >
          Merge, compress, split and convert PDFs entirely in your browser.
          Your documents never leave your device — not even for a millisecond.
        </Reveal>

        <Reveal
          delay={220}
          className="mt-8 flex flex-col items-center gap-3 sm:flex-row"
        >
          <a
            href="#waitlist"
            className="btn-brand inline-flex h-12 items-center gap-2 rounded-full px-6 text-sm font-semibold"
          >
            Join the waitlist — it&apos;s free
            {Icon.arrow("h-4 w-4")}
          </a>
          <a
            href="#how"
            className="btn-ghost inline-flex h-12 items-center gap-2 rounded-full px-5 text-sm font-semibold"
          >
            How it works
          </a>
        </Reveal>

        <Reveal
          delay={300}
          className="mt-4 text-xs text-[var(--muted-2)]"
        >
          No spam. One email when we launch.
        </Reveal>

        <Reveal delay={360} className="mt-16 w-full max-w-3xl">
          <HeroMock />
        </Reveal>
      </div>
    </section>
  );
}

function HeroMock() {
  return (
    <div className="card relative overflow-hidden border-[var(--border-strong)] p-0 shadow-2xl">
      <div className="flex items-center gap-1.5 border-b border-[var(--border)] bg-[var(--surface-2)] px-3 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        <div className="ml-3 flex h-6 flex-1 items-center gap-2 rounded-md bg-[var(--surface)] px-2 text-[11px] font-mono text-[var(--muted-2)]">
          <span className="text-[var(--brand)]">●</span> {BRAND.urlBar}/compress
          <span className="ml-auto text-[var(--muted-2)]/70">SSL · Local</span>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-[1fr_1fr] sm:p-8">
        <div className="flex flex-col">
          <div className="rounded-xl border border-dashed border-[var(--border-strong)] p-6 text-center">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[color-mix(in_oklab,var(--brand)_16%,transparent)] text-[var(--brand)]">
              {Icon.drop("h-5 w-5")}
            </span>
            <div className="mt-3 text-sm font-medium">quarterly-report.pdf</div>
            <div className="text-xs text-[var(--muted-2)]">
              12.4 MB · 36 pages
            </div>
          </div>
          <div className="mt-4 rounded-lg border border-[var(--border)] bg-[var(--surface-2)] p-3">
            <div className="flex items-center justify-between text-xs text-[var(--muted)]">
              <span>Processing locally…</span>
              <span className="font-mono text-[var(--brand)]">87%</span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--border)]">
              <div className="h-full w-[87%] rounded-full bg-[var(--brand)]" />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-4 font-mono text-[11px] leading-6">
          <div className="flex items-center justify-between text-[var(--muted)]">
            <span>Network</span>
            <span className="flex items-center gap-1.5 text-[var(--brand)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--brand)]" />
              0 requests
            </span>
          </div>
          <div className="h-px w-full bg-[var(--border)]" />
          <Row method="POST" status="—" path="api.ilovepdf.com/…" blocked />
          <Row method="POST" status="—" path="upload.smallpdf.com/…" blocked />
          <Row method="—" status="—" path="(no requests sent)" ok />
          <div className="mt-1 text-[var(--muted-2)]">
            # airplane mode: processing still works
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ method, status, path, blocked, ok }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-10 shrink-0 text-[var(--muted-2)]">{method}</span>
      <span className="w-8 shrink-0 text-[var(--muted-2)]">{status}</span>
      <span
        className={`truncate ${
          blocked
            ? "text-[var(--muted-2)] line-through"
            : ok
              ? "text-[var(--brand)]"
              : "text-[var(--foreground)]"
        }`}
      >
        {path}
      </span>
    </div>
  );
}

function ProofStrip() {
  const items = [
    "Files never uploaded",
    "Works offline",
    "No account needed",
  ];
  return (
    <section className="border-y border-[var(--border)] bg-[var(--surface)]/60">
      <div className="mx-auto grid w-full max-w-5xl grid-cols-1 divide-y divide-[var(--border)] px-4 py-2 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-6">
        {items.map((it, i) => (
          <Reveal
            key={it}
            delay={i * 80}
            className="flex items-center justify-center gap-2 py-4 text-sm sm:py-5"
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[color-mix(in_oklab,var(--brand)_18%,transparent)] text-[var(--brand)]">
              {Icon.check("h-3.5 w-3.5")}
            </span>
            <span className="font-medium tracking-tight">{it}</span>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function ToolsGrid() {
  return (
    <section id="tools" className="mx-auto w-full max-w-6xl px-4 py-24 sm:px-6">
      <Reveal className="mx-auto max-w-2xl text-center">
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Everything iLovePDF does,{" "}
          <span className="text-[var(--brand)]">on your device</span>.
        </h2>
        <p className="mt-4 text-[var(--muted)]">
          Nine core tools at launch — all running as WebAssembly and JavaScript in
          your browser, not on a shared server you&apos;ve never heard of.{" "}
          <span className="text-[var(--foreground)]">{BRAND.name}</span> lives at{" "}
          <span className="font-mono text-[var(--muted)]">{BRAND.domain}</span>.
        </p>
      </Reveal>

      <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {TOOLS.map((t, i) => (
          <Reveal
            key={t.name}
            delay={i * 50}
            className="card card-hover flex items-start gap-4 p-5"
          >
            <span className="flex h-11 w-11 flex-none items-center justify-center rounded-xl bg-[color-mix(in_oklab,var(--brand)_14%,transparent)] text-[var(--brand)]">
              {Icon[t.icon]?.("h-5 w-5")}
            </span>
            <div>
              <div className="text-base font-semibold tracking-tight">
                {t.name}
              </div>
              <div className="mt-0.5 text-sm text-[var(--muted)]">{t.blurb}</div>
            </div>
          </Reveal>
        ))}
      </div>

      <Reveal className="mt-10 flex items-center justify-center gap-2 text-center text-sm text-[var(--muted)]">
        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[color-mix(in_oklab,var(--brand)_18%,transparent)] text-[var(--brand)]">
          {Icon.lock("h-3 w-3")}
        </span>
        All tools run in your browser. {BRAND.name} is physically unable to see your
        files.
      </Reveal>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    {
      n: "01",
      title: "You drop a file",
      body: "The browser reads it into memory with the File API. It never touches the network.",
    },
    {
      n: "02",
      title: "Your browser processes it",
      body: "pdf-lib and PDF.js run locally, just like a native app. Heavy work happens in a Web Worker.",
    },
    {
      n: "03",
      title: "File downloads instantly",
      body: "The output is handed straight to your device. Zero server contact, start to finish.",
    },
  ];
  return (
    <section
      id="how"
      className="border-y border-[var(--border)] bg-[var(--surface)]/40"
    >
      <div className="mx-auto w-full max-w-6xl px-4 py-24 sm:px-6">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            How it works
          </h2>
          <p className="mt-4 text-[var(--muted)]">
            Three steps. No servers in any of them.
          </p>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-3">
          {steps.map((s, i) => (
            <Reveal
              key={s.n}
              delay={i * 80}
              className="card relative overflow-hidden p-6"
            >
              <div className="font-mono text-sm text-[var(--brand)]">{s.n}</div>
              <div className="mt-3 text-lg font-semibold tracking-tight">
                {s.title}
              </div>
              <p className="mt-2 text-sm text-[var(--muted)]">{s.body}</p>
            </Reveal>
          ))}
        </div>

        <Reveal className="mx-auto mt-12 flex max-w-3xl items-start gap-3 rounded-2xl border border-[color-mix(in_oklab,var(--brand)_30%,transparent)] bg-[color-mix(in_oklab,var(--brand)_6%,transparent)] p-5">
          <span className="mt-0.5 flex h-8 w-8 flex-none items-center justify-center rounded-full bg-[color-mix(in_oklab,var(--brand)_18%,transparent)] text-[var(--brand)]">
            {Icon.sparkles("h-4 w-4")}
          </span>
          <div>
            <div className="text-sm font-semibold">
              Don&apos;t trust us? Verify it.
            </div>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Open DevTools → Network tab while processing. You&apos;ll see zero
              file uploads. Ever. Or try it in airplane mode once it&apos;s
              loaded — the tools still work.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Comparison() {
  const rows = [
    { label: "File uploaded to server", a: "Yes", b: "Never" },
    { label: "Works offline", a: "No", b: "Yes" },
    { label: "Account required", a: "Sometimes", b: "Never" },
    { label: "Can see your documents", a: "Yes", b: "No" },
  ];
  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-24 sm:px-6">
      <Reveal className="mx-auto max-w-2xl text-center">
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          The honest comparison
        </h2>
        <p className="mt-4 text-[var(--muted)]">
          Same tools. Very different trust model.
        </p>
      </Reveal>

      <Reveal className="mt-10 overflow-hidden rounded-2xl border border-[var(--border)]">
        <div className="grid grid-cols-[1.4fr_1fr_1fr] bg-[var(--surface-2)] text-sm">
          <div className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-[var(--muted-2)]">
            Feature
          </div>
          <div className="border-l border-[var(--border)] px-5 py-4 text-center text-sm font-semibold text-[var(--muted)]">
            iLovePDF
          </div>
          <div className="border-l border-[var(--border)] px-5 py-4 text-center text-sm font-semibold text-[var(--brand)]">
            {BRAND.name}
          </div>
        </div>
        {rows.map((r, i) => (
          <div
            key={r.label}
            className={`grid grid-cols-[1.4fr_1fr_1fr] text-sm ${
              i % 2 ? "bg-[var(--surface)]/60" : ""
            }`}
          >
            <div className="border-t border-[var(--border)] px-5 py-4">
              {r.label}
            </div>
            <div className="border-l border-t border-[var(--border)] px-5 py-4 text-center text-[var(--muted)]">
              <Cell value={r.a} />
            </div>
            <div className="border-l border-t border-[var(--border)] px-5 py-4 text-center">
              <Cell value={r.b} good />
            </div>
          </div>
        ))}
      </Reveal>
    </section>
  );
}

function Cell({ value, good }) {
  const isPositive =
    good && (value === "Never" || value === "Yes" || value === "No");
  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium ${
        good ? "text-[var(--brand)]" : "text-[var(--muted)]"
      }`}
    >
      {good && isPositive && (
        <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[color-mix(in_oklab,var(--brand)_20%,transparent)]">
          {Icon.check("h-3 w-3")}
        </span>
      )}
      {value}
    </span>
  );
}

function UseCases() {
  return (
    <section className="border-t border-[var(--border)] bg-[var(--surface)]/40">
      <div className="mx-auto w-full max-w-6xl px-4 py-24 sm:px-6">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Built for the documents you&apos;d never upload
          </h2>
          <p className="mt-4 text-[var(--muted)]">
            The files that make you hesitate before clicking &ldquo;Choose
            File&rdquo; on some random PDF site.
          </p>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {USE_CASES.map((u, i) => (
            <Reveal
              key={u.title}
              delay={i * 70}
              className="card card-hover p-5"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[color-mix(in_oklab,var(--brand)_14%,transparent)] text-[var(--brand)]">
                {Icon[u.icon]?.("h-5 w-5")}
              </span>
              <div className="mt-4 text-base font-semibold tracking-tight">
                {u.title}
              </div>
              <p className="mt-1 text-sm text-[var(--muted)]">{u.body}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Waitlist() {
  return (
    <section
      id="waitlist"
      className="relative overflow-hidden border-y border-[var(--border)]"
    >
      <div
        aria-hidden
        className="absolute inset-x-0 -top-40 h-96 bg-[radial-gradient(700px_300px_at_50%_0%,color-mix(in_oklab,var(--brand)_20%,transparent),transparent_70%)]"
      />
      <div className="relative mx-auto w-full max-w-3xl px-4 py-24 sm:px-6">
        <Reveal className="text-center">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Be first to try it
          </h2>
          <p className="mt-5 max-w-xl text-pretty text-[var(--muted)] sm:mx-auto sm:mt-6">
            We&apos;re building {BRAND.name} at{" "}
            <span className="font-mono text-[var(--foreground)]">{BRAND.domain}</span>
            . Join the waitlist for early access plus a lifetime discount when the
            Pro tier ships.
          </p>
        </Reveal>

        <Reveal delay={120} className="mt-10 sm:mt-12">
          <WaitlistForm source="landing" />
        </Reveal>

        <Reveal
          delay={180}
          className="mt-8 flex items-start justify-center gap-2.5 text-xs leading-relaxed text-[var(--muted-2)] sm:mt-10 sm:text-center"
        >
          <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_oklab,var(--brand)_18%,transparent)] text-[var(--brand)] sm:mt-0">
            {Icon.lock("h-2.5 w-2.5")}
          </span>
          <span className="max-w-md sm:mx-auto">
            We use your email only to tell you when {BRAND.name} launches. Unsubscribe
            anytime.
          </span>
        </Reveal>
      </div>
    </section>
  );
}
