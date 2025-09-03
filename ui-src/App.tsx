import { useRef, useReducer } from "react";
import moonReducer from "./moonStateReducer";
import useMoonViewer from "./useMoonViewer";
import useRecorder from "./useRecorder";
import usePluginStorage from "./usePluginStorage";
import MoonCanvas from "./MoonCanvas";
import MoonControls from "./MoonControls";
import PhaseButtons from "./PhaseButtons";
import "./App.css";

const App = () => {
  const [moonState, moonStateDispatch] = useReducer(moonReducer, {
    playing: true,
    phase: 0,
    phaseSpeed: 0.1,
    phaseLibration: true,
    showEnvironment: true,
    showElevation: true,
    showBloom: true,
    zoom: 5
  });

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const viewerRef = useMoonViewer(canvasRef, moonState, moonStateDispatch);
  const recorderRef = useRecorder(canvasRef, viewerRef, moonState.phase);

  usePluginStorage(
    moonState, 
    moonStateDispatch, 
    viewerRef
  );

  return (
    <main className="c-app">
      <section className="c-app__body">
        <div className="c-app__canvas-controls figma-dark">
          <MoonCanvas
            canvasRef={canvasRef}
            recorderRef={recorderRef} />
          <PhaseButtons
            phase={moonState.phase}
            setPhase={(phase: number) => {
              if (viewerRef.current) {
                viewerRef.current.setPhase(phase);

                if (moonState.playing) {
                  moonStateDispatch({
                    type: "SET_PLAYING",
                    playing: false
                  });
                }
              }
              moonStateDispatch({
                type: "SET_PHASE",
                phase
              })
            }} />
        </div>
        <MoonControls
          moonState={moonState}
          moonStateDispatch={moonStateDispatch}
          viewerRef={viewerRef}
          recorderRef={recorderRef} />
      </section>
    </main>
  );
};

export default App;