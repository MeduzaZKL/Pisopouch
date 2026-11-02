import {
  Composition,
  Folder,
  Sequence,
  staticFile,
  useVideoConfig,
} from "remotion";
import { Audio } from "@remotion/media";
import { Canvas, Header } from "./design";
import { Device } from "./motion";
import { Opening } from "./Opening";
import { Onboarding } from "./Onboarding";
import { Dashboard } from "./Dashboard";
import { Warning } from "./Warning";
import { Closing } from "./Closing";
export const PisoPouch = () => {
  const { fps } = useVideoConfig();
  return (
    <>
      <Audio
        name="Original score and interaction sounds"
        src={staticFile("pisopouch-score.wav")}
        volume={0.65}
        premountFor={fps}
      />
      <Sequence
        name="01 — Hanging by a thread"
        durationInFrames={120}
        premountFor={fps}
      >
        <Opening />
      </Sequence>
      <Sequence
        name="02 — Plan your allowance"
        from={120}
        durationInFrames={180}
        premountFor={fps}
      >
        <Onboarding />
      </Sequence>
      <Sequence
        name="03 — One-tap expense"
        from={300}
        durationInFrames={180}
        premountFor={fps}
      >
        <Dashboard />
      </Sequence>
      <Sequence
        name="04 — Low-balance alert"
        from={480}
        durationInFrames={180}
        premountFor={fps}
      >
        <Warning />
      </Sequence>
      <Sequence
        name="05 — Every Piso Has a Purpose"
        from={660}
        durationInFrames={240}
        premountFor={fps}
      >
        <Closing />
      </Sequence>
    </>
  );
};
// Pause here and use the actual app: keypad, quick log, navigation, undo and stats.
const TryTheApp = () => (
  <Canvas>
    <Header step="TRY IT" />
    <div
      style={{
        position: "absolute",
        top: 245,
        left: 88,
        right: 88,
        fontSize: 60,
        textAlign: "center",
      }}
    >
      Go on. Tap something.
    </div>
    <Device scene="dashboard" frame={100} />
  </Canvas>
);
export const MyComposition = () => (
  <>
    <Composition
      id="PisoPouch"
      component={PisoPouch}
      durationInFrames={900}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="TryTheApp"
      component={TryTheApp}
      durationInFrames={900}
      fps={30}
      width={1080}
      height={1920}
    />
    <Folder name="Scenes">
      <Composition
        id="Opening"
        component={Opening}
        durationInFrames={120}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Onboarding"
        component={Onboarding}
        durationInFrames={180}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Dashboard"
        component={Dashboard}
        durationInFrames={180}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Warning"
        component={Warning}
        durationInFrames={180}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Closing"
        component={Closing}
        durationInFrames={240}
        fps={30}
        width={1080}
        height={1920}
      />
    </Folder>
  </>
);
