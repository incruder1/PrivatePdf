import { requireUser } from "../../../lib/auth/server.js";
import { getPlan } from "../../../lib/billing/plans.js";
import ToolHeader from "../../components/ToolHeader";
import WatermarkClient from "./WatermarkClient";

export const metadata = { title: "Watermark PDF — DocZip" };

export default async function WatermarkPage() {
  const user = await requireUser();
  const plan = getPlan(user.plan);
  return (
    <div className="flex flex-col gap-8">
      <ToolHeader
        tool="Watermark"
        title="Add a watermark"
        blurb="Stamp every page with text. Diagonal, semi-transparent, deterministic."
      />
      <WatermarkClient maxBytes={plan.limits.maxFileBytes} planName={plan.name} />
    </div>
  );
}
