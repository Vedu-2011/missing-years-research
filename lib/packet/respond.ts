/** Turns a packet into a PDF response, with a friendly message when it can't be made. */
import { renderPacket, type Packet } from "./render.ts";

export function fileName(title: string): string {
  const slug = title.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
  return `missing-years-${slug || "packet"}.pdf`;
}

export function pdfResponse(make: () => Packet | null): Response {
  let packet: Packet | null;
  try {
    packet = make();
  } catch (e) {
    console.error("packet failed", e);
    return new Response("Sorry, this packet could not be made right now. Please try again later.", { status: 500, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }
  if (!packet) return new Response("There is no work or museum at this address.", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  const bytes = renderPacket(packet);
  return new Response(bytes.buffer as ArrayBuffer, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${fileName(packet.title)}"`,
      "Cache-Control": "public, s-maxage=86400",
    },
  });
}
