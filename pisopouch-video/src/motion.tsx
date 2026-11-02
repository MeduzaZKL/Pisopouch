import type { CSSProperties, PropsWithChildren } from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { LiveApp, type AppScene } from "./LiveApp";
import { clamp, theme } from "./design";

export const blue = "#0E78B8";
export const Touch = ({
  x,
  y,
  at,
  label,
}: {
  x: number;
  y: number;
  at: number;
  label?: string;
}) => {
  const frame = useCurrentFrame();
  const age = frame - at;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        pointerEvents: "none",
        opacity: interpolate(age, [-9, -3, 12, 24], [0, 1, 1, 0], clamp),
      }}
    >
      <div
        style={{
          position: "absolute",
          width: 70,
          height: 70,
          left: -35,
          top: -35,
          border: `2px solid ${blue}`,
          borderRadius: 100,
          scale: interpolate(age, [0, 24], [0.3, 1.5], clamp),
          opacity: interpolate(age, [0, 24], [1, 0], clamp),
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 22,
          height: 22,
          left: -11,
          top: -11,
          background: "#FFD100",
          border: "3px solid white",
          boxShadow: "0 2px 8px #10131950",
          borderRadius: 100,
          scale: interpolate(age, [-5, 0, 5, 15], [1, 0.7, 1, 1], clamp),
        }}
      />
      {label ? (
        <div
          style={{
            position: "absolute",
            top: 26,
            left: -44,
            background: theme.ink,
            color: "white",
            fontSize: 12,
            whiteSpace: "nowrap",
            padding: "6px 10px",
            borderRadius: 20,
          }}
        >
          {label}
        </div>
      ) : null}
    </div>
  );
};
export const Device = ({
  scene,
  frame,
  style,
  children,
}: PropsWithChildren<{
  scene: AppScene;
  frame: number;
  style?: CSSProperties;
}>) => (
  <div
    style={{
      position: "absolute",
      top: 460,
      left: 255,
      width: 410,
      height: 892,
      scale: 1.39,
      transformOrigin: "top left",
      ...style,
    }}
  >
    <div
      style={{
        position: "relative",
        width: 410,
        height: 892,
        padding: "34px 10px 14px",
        borderRadius: 45,
        background: "#151b24",
        boxShadow: "0 35px 65px #10131938, inset 0 0 0 2px #536071",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 160,
          top: 10,
          width: 90,
          height: 15,
          borderRadius: 12,
          background: "#070b11",
        }}
      />
      <div
        style={{
          position: "relative",
          width: 390,
          height: 844,
          borderRadius: 8,
          overflow: "hidden",
        }}
      >
        <LiveApp scene={scene} frame={frame} />
        {children}
      </div>
    </div>
  </div>
);
export const Chapter = ({
  number,
  title,
  subtitle,
}: {
  number: string;
  title: string;
  subtitle: string;
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 20, stiffness: 150 } });
  return (
    <div
      style={{
        position: "absolute",
        top: 235,
        left: 88,
        right: 88,
        translate: `0 ${(1 - s) * 50}px`,
        opacity: Math.min(1, s),
      }}
    >
      <div
        style={{
          fontSize: 25,
          letterSpacing: 4,
          color: blue,
          marginBottom: 18,
        }}
      >
        {number} / {subtitle.toUpperCase()}
      </div>
      <h1
        style={{
          fontSize: 84,
          lineHeight: 1.02,
          letterSpacing: -4,
          margin: 0,
          fontWeight: 900,
        }}
      >
        {title}
      </h1>
    </div>
  );
};
export const Sticker = ({
  children,
  from = 0,
  style,
}: PropsWithChildren<{ from?: number; style?: CSSProperties }>) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div
      style={{
        position: "absolute",
        borderRadius: 24,
        padding: "18px 27px",
        background: theme.yellow,
        color: theme.ink,
        fontSize: 31,
        boxShadow: "0 10px 0 #1A253012",
        scale: Math.max(
          0,
          spring({ frame: frame - from, fps, config: { damping: 12 } }),
        ),
        ...style,
      }}
    >
      {children}
    </div>
  );
};
export const Stage = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 50,
          top: 580,
          width: 980,
          height: 980,
          borderRadius: "50%",
          background: "#DCEEF9",
          scale: 1 + Math.sin(frame * 0.035) * 0.06,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 90,
          right: 90,
          bottom: 80,
          height: 5,
          borderRadius: 20,
          background: "#E4E8EB",
        }}
      >
        <div
          style={{
            height: 5,
            width: `${interpolate(frame, [0, 180], [0, 100], clamp)}%`,
            background: blue,
            borderRadius: 20,
          }}
        />
      </div>
    </>
  );
};
