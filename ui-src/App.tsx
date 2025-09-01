import { useRef, useReducer } from "react";
import moonReducer from "./moonStateReducer";
import useMoonViewer from "./useMoonViewer";
import useRecorder from "./useRecorder";
import usePluginStorage from "./usePluginStorage";
import MoonCanvas from "./MoonCanvas";
import MoonControls from "./MoonControls";
import "./App.css";

const App = () => {
  const [moonState, moonStateDispatch] = useReducer(moonReducer, {
    playing: true,
    phase: 0,
    phaseSpeed: 0.2,
    showEnvironment: true,
    showElevation: true,
    showBloom: true,
    zoom: 5
  });

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const viewerRef = useMoonViewer(canvasRef, moonState, moonStateDispatch);
  const recorderRef = useRecorder(canvasRef);

  usePluginStorage(
    moonState, 
    moonStateDispatch, 
    viewerRef
  );

  return (
    <main className="c-app">
      <section className="c-app__body">
        <MoonCanvas
          canvasRef={canvasRef}
          recorderRef={recorderRef} />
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