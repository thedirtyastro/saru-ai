import { ImageResponse } from "next/og";
import { profile } from "@/data/profile";

export const alt = `${profile.name}: ${profile.headline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#04050a", backgroundImage: "radial-gradient(ellipse 70% 60% at 50% 0%, rgba(55,129,252,0.38), rgba(4,5,10,0) 70%)", color: "#eef2fb" }}>
        <svg width="120" height="120" viewBox="0 0 64 64" fill="none">
          <defs>
            <linearGradient id="g" x1="12" y1="10" x2="52" y2="54" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#cbe9fd" />
              <stop offset="0.55" stopColor="#3781fc" />
              <stop offset="1" stopColor="#1951fc" />
            </linearGradient>
          </defs>
          <path d="M48 14 H24 A9 9 0 0 0 24 32 H40 A9 9 0 0 1 40 50 H16" stroke="url(#g)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="32" cy="32" r="2.6" fill="#ecfeff" />
        </svg>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 84, fontWeight: 600, letterSpacing: -2, lineHeight: 1 }}>{profile.name}</div>
          <div style={{ marginTop: 22, fontSize: 30, color: "#a2abc0", letterSpacing: 6 }}>{profile.subtitle}</div>
        </div>
        <div style={{ fontSize: 26, color: "#8189a0" }}>Frontend developer · Web3 and fintech · Madurai</div>
      </div>
    ),
    size,
  );
}
