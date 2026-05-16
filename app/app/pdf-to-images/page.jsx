import { requireUser } from "../../../lib/auth/server.js";
import ComingSoon from "../../components/ComingSoon";

export const metadata = { title: "PDF → Images — DocZip" };

export default async function PdfToImagesPage() {
  await requireUser();
  return (
    <ComingSoon
      title="Export PDF pages as images"
      eta="Pending pdf.js worker bundle"
      blurb="Rasterizing pages requires the pdf.js render pipeline. We're packaging it as a separate worker chunk so the main app doesn't pay the load cost up front."
    />
  );
}
