import { ImageResponse } from "next/og";

export const alt = "SpeedCheckAI - 測れた事実から、次の一手を";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{ alignItems: "center", background: "#eef6ff", color: "#10243e", display: "flex", height: "100%", justifyContent: "center", padding: "72px", width: "100%" }}>
      <div style={{ background: "white", border: "3px solid #cbdcf1", borderRadius: "36px", display: "flex", flexDirection: "column", padding: "64px", width: "100%" }}>
        <div style={{ color: "#075ee6", display: "flex", fontSize: 34, fontWeight: 800 }}>SpeedCheckAI</div>
        <div style={{ display: "flex", fontSize: 64, fontWeight: 800, lineHeight: 1.25, marginTop: "28px" }}>Measure facts. Choose the next step.</div>
        <div style={{ color: "#4b607a", display: "flex", fontSize: 30, marginTop: "26px" }}>Connection speed, loaded latency, and free troubleshooting</div>
      </div>
    </div>,
    size,
  );
}
