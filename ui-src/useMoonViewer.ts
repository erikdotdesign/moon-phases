import { useEffect, useRef } from "react";
import { MOON } from "./moon";
import { MoonViewer } from "./moonViewer";
import { MoonAction, MoonState } from "./moonStateReducer";

const usePlanetViewer = (
  canvasRef: React.RefObject<HTMLCanvasElement>, 
  moonState: MoonState,
  moonStateDispatch: (action: MoonAction) => void
) => {
  const viewerRef = useRef<MoonViewer | null>(null);
  const unsubscribeRef = useRef<() => void>();

  useEffect(() => {
    if (!canvasRef.current) return;

    const viewer = new MoonViewer(canvasRef.current, { 
      onZoomChange: (zoom: number) => moonStateDispatch({ type: "SET_ZOOM", zoom })
    });

    const { textures, tilt, radius } = MOON;

    viewer.setMoon({ 
      textures, 
      tilt, 
      radius 
    });

    viewerRef.current = viewer;

    // === Subscribe to phase updates ===
    unsubscribeRef.current = viewer.onPhaseUpdate((phase) => {
      moonStateDispatch({ type: "SET_PHASE", phase });
    });

    viewer.startLoop();

    return () => {
      viewer.stopLoop(true);
      unsubscribeRef.current?.();
    };
  }, []);

  useEffect(() => {
    if (!viewerRef.current) return;
    viewerRef.current.setPhaseSpeed(moonState.playing ? moonState.phaseSpeed : 0);
  }, [moonState.playing, moonState.phaseSpeed]);

  useEffect(() => { 
    viewerRef.current?.toggleLibration(moonState.phaseLibration); 
  }, [moonState.phaseLibration]);

  useEffect(() => { 
    viewerRef.current?.toggleEnvironment(moonState.showEnvironment); 
  }, [moonState.showEnvironment]);

  useEffect(() => { 
    viewerRef.current?.toggleElevation(moonState.showElevation); 
  }, [moonState.showElevation]);

  useEffect(() => { 
    viewerRef.current?.toggleBloom(moonState.showBloom); 
  }, [moonState.showBloom]);

  return viewerRef;
};

export default usePlanetViewer;