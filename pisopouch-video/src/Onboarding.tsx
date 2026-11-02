import { interpolate, useCurrentFrame } from "remotion";
import { Canvas, Header, clamp } from "./design";
import { Chapter, Device, Stage, Sticker, Touch } from "./motion";
export const Onboarding = () => {
  const frame = useCurrentFrame();
  return (
    <Canvas>
      <Stage />
      <Header step="PLAN / 02" />
      <Chapter
        number="01"
        title="Type. Split. Done."
        subtitle="Your real allowance setup"
      />
      <Device
        scene="amount"
        frame={frame}
        style={{
          translate: `0 ${interpolate(frame, [0, 18], [180, 0], clamp)}px`,
          rotate: `${interpolate(frame, [0, 22], [-6, 0], clamp)}deg`,
        }}
      >
        <Touch x={74} y={530} at={28} />
        <Touch x={195} y={722} at={38} />
        <Touch x={195} y={722} at={48} />
        <Touch x={195} y={722} at={58} />
        <Touch x={195} y={804} at={92} label="See my plan" />
      </Device>
      <Sticker from={64} style={{ left: 650, top: 660, rotate: "8deg" }}>
        ₱1,000 in.
      </Sticker>
      <Sticker
        from={110}
        style={{ left: 87, top: 1430, rotate: "-6deg", background: "#FFD100" }}
      >
        ₱160 / school day
      </Sticker>
      <div
        style={{
          position: "absolute",
          left: 88,
          right: 88,
          bottom: 119,
          fontSize: 29,
          textAlign: "center",
        }}
      >
        Your allowance. A plan that actually adds up.
      </div>
    </Canvas>
  );
};
