import { MUSEUMS } from "@/lib/museums";
import { museumPacketFor } from "@/lib/packet/data";
import { pdfResponse } from "@/lib/packet/respond";

export function generateStaticParams() {
  return MUSEUMS.map((m) => ({ slug: m.slug }));
}

/** Research packet (PDF) for one museum: sample results with ranges and every checked work with a gap. Made at build. */
export async function GET(_request: Request, { params }: RouteContext<"/packet/museum/[slug]">) {
  const { slug } = await params;
  return pdfResponse(() => museumPacketFor(slug));
}
