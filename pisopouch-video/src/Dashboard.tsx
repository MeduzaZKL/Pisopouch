import { interpolate, useCurrentFrame } from "remotion";
import { Canvas, Header, clamp } from "./design";
import { Chapter, Device, Stage, Sticker, Touch } from "./motion";
export const Dashboard = () => {
  const frame = useCurrentFrame();
  return (
    <Canvas>
      <Stage />
      <Header step="LOG / 03" />
      <Chapter
        number="02"
        title="One tap. Logged."
        subtitle="Catch the little spends"
      />
      <Device
        scene="dashboard"
        frame={frame}
        style={{
          scale: interpolate(
            frame,
            [0, 30, 95, 140],
            [1.36, 1.70, 1.70, 1.36],
            clamp,
          ),
          left: interpolate(
            frame,
            [0, 30, 95, 140],
            [261, 191, 191, 261],
            clamp,
          ),
          top: interpolate(
            frame,
            [0, 30, 95, 140],
            [480, 420, 420, 480],
            clamp,
          ),
        }}
      >
        <Touch x={75} y={630} at={60} label="Log Jeepney · ₱15" />
      </Device>
      <Sticker from={66} style={{ left: 690, top: 1170, rotate: "9deg" }}>
        −₱15 ✓
      </Sticker>
      <Sticker
        from={97}
        style={{
          left: 88,
          top: 650,
          rotate: "-8deg",
          background: "#1A2530",
          color: "white",
        }}
      >
        ₱145 left.
      </Sticker>
      <div
        style={{
          position: "absolute",
          left: 88,
          right: 88,
          bottom: 119,
          fontSize: 29,
          textAlign: "center",
          opacity: interpolate(frame,[15,30,110,145],[1,0,0,1],clamp),
        }}
      >
        Transpo / Food. Every little expense counts.
      </div>
    </Canvas>
  );
};
