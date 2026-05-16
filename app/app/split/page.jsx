import { requireUser } from "../../../lib/auth/server.js";
import { getPlan } from "../../../lib/billing/plans.js";
import ToolHeader from "../../components/ToolHeader";
import SplitClient from "./SplitClient";

export const metadata = { title: "Split PDF — DocZip" };

export default async function SplitPage() {
  const user = await requireUser();
  const plan = getPlan(user.plan);
  return (
    <div className="flex flex-col gap-8">
      <ToolHeader
        tool="Split"
        title="Split PDF"
        blurb='Use ranges like "1-3, 5, 8-10" to extract pages into one or more new PDFs.'
      />
      <SplitClient maxBytes={plan.limits.maxFileBytes} planName={plan.name} />
    </div>
  );
}
