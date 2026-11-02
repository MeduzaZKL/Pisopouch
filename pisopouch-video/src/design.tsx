import React from "react";
import { AbsoluteFill, staticFile, useVideoConfig } from "remotion";

export const theme = {
  bg: "#F8F9FA",
  ink: "#1A2530",
  yellow: "#FFD100",
  red: "#FF3B30",
  muted: "#68737D",
  line: "#DFE3E6",
  radius: 36,
};
export const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;
export const panel: React.CSSProperties = {
  background: "white",
  border: `2px solid ${theme.line}`,
  borderRadius: theme.radius,
  padding: 38,
};
export const eyebrow: React.CSSProperties = {
  fontSize: 26,
  fontWeight: 800,
  letterSpacing: 5,
  textTransform: "uppercase",
};
export const headline: React.CSSProperties = {
  fontSize: 92,
  lineHeight: 1.02,
  letterSpacing: -5,
  fontWeight: 900,
  margin: 0,
};

// A shared design coordinate space preserves safe areas at any output size.
export const Canvas: React.FC<React.PropsWithChildren> = ({ children }) => {
  const { width, height } = useVideoConfig();
  const scale = Math.min(width / 1080, height / 1920);
  return (
    <AbsoluteFill
      style={{
        background: theme.bg,
        color: theme.ink,
        fontFamily: "PisoNunito, Arial, sans-serif",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          width: 1080,
          height: 1920,
          left: (width - 1080 * scale) / 2,
          top: (height - 1920 * scale) / 2,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
        }}
      >
        <style>{`@font-face {font-family: PisoNunito; src: url("${staticFile("Nunito_800ExtraBold.ttf")}")} @font-face {font-family: PisoPixel; src: url("${staticFile("PixelifySans-Bold.ttf")}")}`}</style>
        {children}
      </div>
    </AbsoluteFill>
  );
};
export const Brand = () => (
  <div
    style={{
      fontFamily: "PisoPixel",
      fontSize: 48,
      letterSpacing: 0.5,
      color: "#101319",
    }}
  >
    Piso<span style={{ color: "#0E78B8" }}>Pouch</span>
  </div>
);
export const Header = ({ step }: { step: string }) => (
  <div
    style={{
      position: "absolute",
      top: 105,
      left: 88,
      right: 88,
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
    }}
  >
    <Brand />
    <span style={{ ...eyebrow, fontSize: 20, color: theme.muted }}>{step}</span>
  </div>
);
export const Footer = ({ text }: { text: string }) => (
  <div
    style={{
      position: "absolute",
      bottom: 112,
      left: 88,
      right: 88,
      display: "flex",
      justifyContent: "space-between",
      borderTop: `2px solid ${theme.line}`,
      paddingTop: 28,
      fontSize: 24,
      color: theme.muted,
    }}
  >
    <span>Made for student life.</span>
    <span>{text}</span>
  </div>
);
export const Phone: React.FC<React.PropsWithChildren> = ({ children }) => (
  <div
    style={{
      position: "relative",
      width: 710,
      height: 1000,
      padding: "92px 40px 44px",
      border: `12px solid ${theme.ink}`,
      borderRadius: 76,
      background: theme.bg,
      boxShadow: "0 38px 90px #1A253020",
      overflow: "hidden",
    }}
  >
    <div
      style={{
        position: "absolute",
        top: 24,
        left: 260,
        width: 170,
        height: 34,
        borderRadius: 30,
        background: theme.ink,
      }}
    />
    {children}
    <div
      style={{
        position: "absolute",
        bottom: 20,
        left: 255,
        width: 180,
        height: 7,
        borderRadius: 8,
        background: theme.ink,
      }}
    />
  </div>
);
