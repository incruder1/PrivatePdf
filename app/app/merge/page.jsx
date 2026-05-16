import { requireUser } from "../../../lib/auth/server.js";
import { getPlan } from "../../../lib/billing/plans.js";
import ToolHeader from "../../components/ToolHeader";
import MergeClient from "./MergeClient";

export const metadata = { title: "Merge PDFs — DocZip" };

export default async function MergePage() {
  const user = await requireUser();
  const plan = getPlan(user.plan);
  return (
    <div className="flex flex-col gap-8">
      <ToolHeader
        tool="Merge"
        title="Merge PDFs"
        blurb="Combine multiple PDFs into one — drag to reorder. Everything happens locally."
      />
      <MergeClient
        maxBytes={plan.limits.maxFileBytes}
        batchSize={plan.limits.batchSize}
        planName={plan.name}
      />
    </div>
  );
}
