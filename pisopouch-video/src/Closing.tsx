import {
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Brand, Canvas, clamp, theme } from "./design";
import { Device, Sticker } from "./motion";
export const Closing = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const text = spring({ frame: frame - 45, fps, config: { damping: 18 } });
  return (
    <Canvas>
      <div style={{ position: "absolute", top: 115, left: 88 }}>
        <Brand />
      </div>
      <div
        style={{
          position: "absolute",
          top: 220,
          left: 88,
          fontSize: 26,
          letterSpacing: 4,
          color: "#0E78B8",
        }}
      >
        LITTLE HABITS. BIG DIFFERENCE.
      </div>
      <div
        style={{
          position: "absolute",
          left: 80,
          top: 500,
          width: 920,
          height: 920,
          background: "#DCEEF9",
          borderRadius: "50%",
          scale: 1 + Math.sin(frame * 0.04) * 0.04,
        }}
      />
      <Device
        scene="streak"
        frame={frame}
        style={{
          top: interpolate(frame, [35, 85], [420, 440], clamp),
          left: interpolate(frame, [35, 85], [243, 75], clamp),
          scale: interpolate(frame, [35, 85], [1.45, 1.03], clamp),
          rotate: `${interpolate(frame, [35, 85], [0, -6], clamp)}deg`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: interpolate(frame, [45, 85], [1080, 540], clamp),
          right: 70,
          top: 550,
          opacity: Math.min(1, text),
        }}
      >
        <h1
          style={{
            fontSize: 92,
            lineHeight: 1.05,
            letterSpacing: -5,
            margin: 0,
          }}
        >
          Every Piso
          <br />
          Has a<br />
          <span style={{ background: theme.yellow, padding: "0 7px" }}>
            Purpose.
          </span>
        </h1>
        <p style={{ fontSize: 32, lineHeight: 1.3, marginTop: 30 }}>
          Build your
          <br />
          better-money streak.
        </p>
      </div>
      <div
        style={{
          position: "absolute",
          left: 675,
          top: 345,
          rotate: `${Math.sin(frame * 0.12) * 8}deg`,
          scale: Math.max(
            0,
            spring({ frame: frame - 60, fps, config: { damping: 10 } }),
          ),
        }}
      >
        <Img
          src={staticFile("streak-fire.svg")}
          style={{ width: 120, height: 145 }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          left: 600,
          top: 1060,
          translate: `0 ${Math.sin(frame * 0.14) * 10}px`,
          opacity: interpolate(frame, [90, 105], [0, 1], clamp),
        }}
      >
        <Img
          src={staticFile("kuwi-celebrate.png")}
          style={{ width: 250, height: 250, imageRendering: "pixelated" }}
        />
      </div>
      {Array.from({ length: 18 }, (_, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: 100 + ((i * 173) % 880),
            top: 400 + ((i * 117) % 850),
            background: i % 2 ? theme.yellow : "#0E78B8",
            width: 8 + (i % 3) * 4,
            height: 20,
            borderRadius: 3,
            rotate: `${frame * 2 + i * 30}deg`,
            translate: `0 ${interpolate(frame, [90, 200], [0, 250], clamp)}px`,
            opacity: interpolate(
              frame,
              [88, 100, 175, 205],
              [0, 1, 1, 0],
              clamp,
            ),
          }}
        />
      ))}
      <Sticker
        from={98}
        style={{
          left: 240,
          top: 1400,
          background: "white",
          border: "2px solid #DFE3E6",
          fontSize: 30,
        }}
      >
        Plan it. Log it. Keep your streak.
      </Sticker>
      <div
        style={{
          position: "absolute",
          top: 1555,
          left: 205,
          width: 670,
          scale: Math.max(
            0,
            spring({ frame: frame - 112, fps, config: { damping: 12 } }),
          ),
        }}
      >
        <div
          role="button"
          aria-label="Download Free"
          style={{
            borderRadius: 100,
            background: theme.yellow,
            border: `3px solid ${theme.ink}`,
            padding: "35px 0",
            textAlign: "center",
            fontSize: 48,
            boxShadow: "0 10px 0 #1A2530",
            scale: interpolate(frame, [168, 172, 180], [1, 0.96, 1], clamp),
          }}
        >
          Download Free <span style={{ marginLeft: 25 }}>↓</span>
        </div>
        <div
          style={{
            position: "absolute",
            right: 70,
            top: 30,
            width: 52,
            height: 52,
            borderRadius: 100,
            border: "4px solid white",
            background: "#0E78B855",
            opacity: interpolate(
              frame,
              [161, 168, 179, 188],
              [0, 1, 1, 0],
              clamp,
            ),
            scale: interpolate(frame, [168, 188], [0.5, 2], clamp),
          }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          bottom: 105,
          left: 88,
          right: 88,
          textAlign: "center",
          fontSize: 27,
          color: theme.muted,
        }}
      >
        PisoPouch · Made for student life.
      </div>
    </Canvas>
  );
};
