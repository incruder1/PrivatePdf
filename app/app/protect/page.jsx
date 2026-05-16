import { requireUser } from "../../../lib/auth/server.js";
import ComingSoon from "../../components/ComingSoon";

export const metadata = { title: "Password protect — DocZip" };

export default async function ProtectPage() {
  await requireUser();
  return (
    <ComingSoon
      title="Password-protect PDFs"
      eta="In progress"
      blurb="AES-256 encryption runs locally. We're shipping a WebAssembly qpdf build that performs the encryption inside your browser — same privacy story as every other DocZip tool."
    />
  );
}
