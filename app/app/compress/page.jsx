import { requireUser } from "../../../lib/auth/server.js";
import { getPlan } from "../../../lib/billing/plans.js";
import CompressClient from "./CompressClient";
import PrivacyBadge from "../../components/PrivacyBadge";

export const metadata = {
  title: "Compress PDF — DocZip",
};

export default async function CompressPage() {
  const user = await requireUser();
  const plan = getPlan(user.plan);

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-3">
        <div className="text-xs uppercase tracking-widest text-[var(--muted-2)]">
          Tool · Compress
        </div>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h1 className="text-3xl font-semibold tracking-tight">
            Compress PDF
          </h1>
          <PrivacyBadge />
        </div>
        <p className="max-w-2xl text-sm text-[var(--muted)]">
          Re-packs your PDF in your browser using object streams + xref
          streams. Lossless. Aggressive mode also strips metadata. Files up to{" "}
          <span className="font-mono text-[var(--foreground)]">
            {(plan.limits.maxFileBytes / (1024 * 1024)).toFixed(0)} MB
          </span>{" "}
          on your <span className="font-mono">{plan.name}</span> plan.
        </p>
      </header>

      <CompressClient
        maxBytes={plan.limits.maxFileBytes}
        planName={plan.name}
      />
    </div>
  );
}
