import { ImageResponse } from "next/og";

export const size = { width: 512, height: 512 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#6b2f2a", color: "#f5f1e8", fontSize: 330, fontStyle: "italic" }}>
        M
      </div>
    ),
    size,
  );
}
