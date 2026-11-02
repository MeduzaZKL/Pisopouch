import { interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { Canvas, Header, clamp, theme } from "./design";
import { Chapter, Device, Stage, Sticker, Touch } from "./motion";
export const Warning = () => {
  const frame = useCurrentFrame();
  return (
    <Canvas>
      <Stage />
      <div
        style={{
          position: "absolute",
          inset: 22,
          borderRadius: 50,
          border: `9px solid ${interpolateColors(frame, [73, 88], [theme.bg, theme.red])}`,
          opacity: frame > 88 ? 0.7 + Math.sin(frame * 0.2) * 0.3 : 1,
        }}
      />
      <Header step="NOTICE / 04" />
      <Chapter
        number="03"
        title="Low? You’ll know."
        subtitle="Kuwi has your back"
      />
      <Device
        scene="warning"
        frame={frame}
        style={{
          top: 475,
          scale: interpolate(
            frame,
            [0, 35, 90, 145],
            [1.36, 1.40, 1.40, 1.36],
            clamp,
          ),
          left: interpolate(
            frame,
            [0, 35, 90, 145],
            [261, 253, 253, 261],
            clamp,
          ),
          rotate: `${frame > 74 && frame < 90 ? Math.sin(frame * 1.5) * 0.55 : 0}deg`,
        }}
      >
        <Touch x={195} y={596} at={25} label="Lunch + school supplies" />
      </Device>
      <Sticker
        from={84}
        style={{
          left: 100,
          top: 1230,
          background: "#FF3B30",
          color: "white",
          rotate: "-5deg",
        }}
      >
        Running low? You’ll know.
      </Sticker>
      <Sticker from={125} style={{ left: 640, top: 720, rotate: "7deg" }}>
        Pause. Plan. Protect.
      </Sticker>
      <div
        style={{
          position: "absolute",
          left: 88,
          right: 88,
          bottom: 113,
          fontSize: 29,
          textAlign: "center",
        }}
      >
        Real balance. Real feedback. More control.
      </div>
    </Canvas>
  );
};
