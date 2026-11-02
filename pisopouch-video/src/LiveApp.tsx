import { useEffect, useRef } from "react";
import { IFrame, staticFile, useDelayRender } from "remotion";

export type AppScene = "amount" | "dashboard" | "warning" | "streak";
/** Executes the compiled Expo application. No screenshots or replacement app UI. */
export const LiveApp = ({
  scene,
  frame,
}: {
  scene: AppScene;
  frame: number;
}) => {
  const ref = useRef<HTMLIFrameElement>(null);
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  useEffect(() => {
    const id = `${scene}-${frame}`;
    const handle = delayRender(`Waiting for real PisoPouch screen: ${id}`);
    let completed = false;
    const send = () =>
      ref.current?.contentWindow?.postMessage(
        { type: "pisopouch-frame", id, scene, frame },
        window.location.origin,
      );
    const ready = (event: MessageEvent) => {
      if (event.origin === window.location.origin && event.source === ref.current?.contentWindow && event.data?.type === 'pisopouch-error' && event.data.id === id) {
        cancelRender(new Error(event.data.message)); return;
      }
      if (
        event.origin !== window.location.origin ||
        event.source !== ref.current?.contentWindow ||
        event.data?.type !== "pisopouch-ready" ||
        event.data.id !== id
      )
        return;
      if (!completed) {
        completed = true;
        continueRender(handle);
      }
    };
    window.addEventListener("message", ready);
    send();
    // Retries cover cold app startup and font hydration. Acknowledgements release render locks.
    const retry = window.setInterval(() => {
      if (!completed) send();
    }, 500);
    const timeout = window.setTimeout(() => {
      if (!completed)
        cancelRender(
          new Error(
            `The real app did not acknowledge ${id}. Run npm run build:app.`,
          ),
        );
    }, 25000);
    return () => {
      window.removeEventListener("message", ready);
      clearInterval(retry);
      clearTimeout(timeout);
      if (!completed) continueRender(handle);
    };
  }, [scene, frame, delayRender, continueRender, cancelRender]);
  return (
    <IFrame
      ref={ref}
      title="PisoPouch — actual Expo application"
      src={staticFile("live-app/index.html")}
      style={{
        width: 390,
        height: 844,
        border: 0,
        background: "#F2F2F4",
        display: "block",
      }}
    />
  );
};
