import { useRef, useReducer } from "react";
import moonReducer from "./moonStateReducer";
import useMoonViewer from "./useMoonViewer";
import useRecorder from "./useRecorder";
import usePluginStorage from "./usePluginStorage";
import MoonCanvas from "./MoonCanvas";
import MoonControls from "./MoonControls";
import "./App.css";
import PhaseButtons from "./PhaseButtons";
import Button from "./Button";
import { getPhaseByDate, phaseLabel } from "./helpers";

const App = () => {
  const [moonState, moonStateDispatch] = useReducer(moonReducer, {
    playing: true,
    phase: 0,
    phaseSpeed: 0.2,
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
          <div className="c-app__controls c-app__controls--bottom">
            <div className="c-app__control-group c-app__control-group--row">
              <span className="c-app__phase-label">{phaseLabel(moonState.phase)}</span>
              <PhaseButtons
                phase={moonState.phase}
                setPhase={(phase: number) => {
                  if (viewerRef.current) {
                    viewerRef.current.setPhase(phase);
                  }
                  moonStateDispatch({
                    type: "SET_PHASE",
                    phase
                  })
                }} />
              <Button
                spaceDecor
                modifier={["icon", "circle"]}
                onClick={() => {
                  const phaseNow = getPhaseByDate(Date.now());
                  if (viewerRef.current) {
                    viewerRef.current.setPhase(phaseNow);
                    
                    if (moonState.playing) {
                      moonStateDispatch({
                        type: "SET_PLAYING",
                        playing: false
                      });
                    }
                  }
                  moonStateDispatch({
                    type: "SET_PHASE",
                    phase: phaseNow
                  })
                }}>
                <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#000"><path d="M360-346q-33 0-56.5-23.5T280-426q0-33 23.5-56.5T360-506q33 0 56.5 23.5T440-426q0 33-23.5 56.5T360-346ZM232-132q-26 0-43-17t-17-43v-496q0-26 17-43t43-17h80v-92h32v92h276v-92h28v92h80q26 0 43 17t17 43v496q0 26-17 43t-43 17H232Zm0-28h496q12 0 22-10t10-22v-336H200v336q0 12 10 22t22 10Zm-32-396h560v-132q0-12-10-22t-22-10H232q-12 0-22 10t-10 22v132Zm0 0v-164 164Z"/></svg>
              </Button>
            </div>
          </div>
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