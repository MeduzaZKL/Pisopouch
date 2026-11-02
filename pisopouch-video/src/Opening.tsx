import {
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Canvas, Header, clamp, theme } from "./design";
import { Sticker } from "./motion";
export const Opening = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({
    frame,
    fps,
    config: { mass: 2.4, damping: 13, stiffness: 105 },
  });
  return (
    <Canvas>
      <Header step="STUDENT LIFE / 01" />
      <div
        style={{
          position: "absolute",
          top: 280,
          left: 88,
          right: 88,
          scale: pop,
          translate: `0 ${(1 - pop) * 200}px`,
        }}
      >
        <h1
          style={{
            fontSize: 114,
            letterSpacing: -6,
            lineHeight: 1.01,
            margin: 0,
            fontWeight: 900,
          }}
        >
          Allowance
          <br />
          hanging by
          <br />a{" "}
          <span style={{ background: theme.yellow, padding: "0 12px" }}>
            thread?
          </span>
        </h1>
      </div>
      <svg
        width="1080"
        height="650"
        style={{ position: "absolute", top: 770, left: 0 }}
      >
        <path
          d={`M 540 0 Q ${540 + Math.sin(frame * 0.18) * 30} 150 540 280`}
          fill="none"
          stroke={theme.ink}
          strokeWidth="4"
          strokeDasharray="9 7"
        />
      </svg>
      <div
        style={{
          position: "absolute",
          left: 350,
          top: 1020,
          width: 380,
          height: 380,
          borderRadius: 100,
          background: "#DCEEF9",
          rotate: `${Math.sin(frame * 0.22) * 3}deg`,
          translate: `0 ${Math.sin(frame * 0.13) * 8}px`,
        }}
      >
        <Img
          src={staticFile("kuwi-worry.png")}
          style={{ width: 380, height: 380, imageRendering: "pixelated" }}
        />
      </div>
      <Sticker
        from={22}
        style={{
          left: 110,
          top: 895,
          rotate: "-13deg",
          translate: `0 ${interpolate(frame, [22, 100], [40, -25], clamp)}px`,
          background: "white",
          border: "2px solid #DFE3E6",
        }}
      >
        Jeepney · ₱15
      </Sticker>
      <Sticker
        from={44}
        style={{
          right: 90,
          top: 1100,
          rotate: "11deg",
          translate: `0 ${Math.sin(frame * 0.09) * 12}px`,
        }}
      >
        Meal · ₱60
      </Sticker>
      <Sticker
        from={64}
        style={{
          left: 90,
          top: 1340,
          rotate: "-7deg",
          background: theme.ink,
          color: "white",
        }}
      >
        Printing · ₱5
      </Sticker>
      <div
        style={{
          position: "absolute",
          top: 1565,
          left: 88,
          right: 88,
          textAlign: "center",
          fontSize: 45,
          opacity: interpolate(frame, [75, 90], [0, 1], clamp),
        }}
      >
        Make it last.
        <br />
        <span style={{ color: "#0E78B8" }}>Without the mental math.</span>
      </div>
      <div
        style={{
          position: "absolute",
          bottom: 100,
          left: 88,
          right: 88,
          textAlign: "center",
          fontSize: 24,
          letterSpacing: 4,
        }}
      >
        LET’S PUT EVERY PISO TO WORK →
      </div>
    </Canvas>
  );
};
