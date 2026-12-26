import { workPacketFor } from "@/lib/packet/data";
import { pdfResponse } from "@/lib/packet/respond";

function safeDecode(id: string): string {
  try {
    return decodeURIComponent(id);
  } catch {
    return "";
  }
}

/** Research packet (PDF) for one work, made on demand from the site's data. */
export async function GET(_request: Request, { params }: RouteContext<"/packet/work/[museum]/[id]">) {
  const { museum, id } = await params;
  return pdfResponse(() => workPacketFor(museum, safeDecode(id)));
}
