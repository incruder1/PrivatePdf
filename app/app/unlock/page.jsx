import { requireUser } from "../../../lib/auth/server.js";
import ComingSoon from "../../components/ComingSoon";

export const metadata = { title: "Unlock PDF — DocZip" };

export default async function UnlockPage() {
  await requireUser();
  return (
    <ComingSoon
      title="Unlock PDFs"
      eta="In progress"
      blurb="Removing a known password ships with the same WebAssembly qpdf build as Password Protect. Decryption never leaves your browser."
    />
  );
}
