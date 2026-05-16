import { requireUser } from "../../../lib/auth/server.js";
import { getPlan } from "../../../lib/billing/plans.js";
import ToolHeader from "../../components/ToolHeader";
import ImagesToPdfClient from "./ImagesToPdfClient";

export const metadata = { title: "Images → PDF — DocZip" };

export default async function ImagesToPdfPage() {
  const user = await requireUser();
  const plan = getPlan(user.plan);
  return (
    <div className="flex flex-col gap-8">
      <ToolHeader
        tool="Images → PDF"
        title="Pack images into a PDF"
        blurb="JPG and PNG. Each image becomes its own page, scaled to fit."
      />
      <ImagesToPdfClient
        maxBytes={plan.limits.maxFileBytes}
        batchSize={plan.limits.batchSize}
        planName={plan.name}
      />
    </div>
  );
}
