import { ImageResponse } from "next/og";
import { site } from "@/lib/site";
export const alt = `${site.name}: ${site.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function OgImage() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 90, background: "#FF6A00", color: "#222" }}>
      <div style={{ fontSize: 56, fontWeight: 800 }}>{site.name}</div>
      <div style={{ fontSize: 108, fontWeight: 800, lineHeight: 1.05, marginTop: 24, maxWidth: 900 }}>{site.tagline}</div>
      <div style={{ display: "flex", marginTop: 44, fontSize: 38, background: "#FFD166", padding: "14px 34px", borderRadius: 60, alignSelf: "flex-start" }}>Home, office and industrial furniture</div>
    </div>, size);
}
