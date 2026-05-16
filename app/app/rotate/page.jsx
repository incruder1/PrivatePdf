import { requireUser } from "../../../lib/auth/server.js";
import { getPlan } from "../../../lib/billing/plans.js";
import ToolHeader from "../../components/ToolHeader";
import RotateClient from "./RotateClient";

export const metadata = { title: "Rotate PDF — DocZip" };

export default async function RotatePage() {
  const user = await requireUser();
  const plan = getPlan(user.plan);
  return (
    <div className="flex flex-col gap-8">
      <ToolHeader
        tool="Rotate"
        title="Rotate pages"
        blurb="Rotate every page or pick specific ranges. Lossless."
      />
      <RotateClient maxBytes={plan.limits.maxFileBytes} planName={plan.name} />
    </div>
  );
}
