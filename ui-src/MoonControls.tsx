import { MoonState, MoonAction } from "./moonStateReducer";
import { MoonViewer } from "./moonViewer";
import { Recorder } from './useRecorder';
import PhaseControls from "./PhaseControls";
import LayerControls from "./LayerControls";
import PlayerControls from './PlayerControls';

const MoonControls = ({
  moonState,
  moonStateDispatch,
  recorderRef,
  viewerRef
}: {
  moonState: MoonState;
  moonStateDispatch: (action: MoonAction) => void;
  recorderRef: Recorder;
  viewerRef: React.RefObject<MoonViewer>;
}) => {
  return (
    <div className="c-app__controls c-app__controls--right">
      <div className="c-app__control-group">
        <PhaseControls
          phase={moonState.phase}
          setPhase={(phase: number) => {
            // Directly update MoonViewer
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
          }}
          phaseSpeed={moonState.phaseSpeed}
          setPhaseSpeed={(phaseSpeed: number) => {
            moonStateDispatch({
              type: "SET_PHASE_SPEED",
              phaseSpeed
            })
          }}
          phaseLibration={moonState.phaseLibration}
          setPhaseLibration={(phaseLibration: boolean) => {
            moonStateDispatch({
              type: "SET_PHASE_LIBRATION",
              phaseLibration
            })
          }} />
        <LayerControls
          showEnvironment={moonState.showEnvironment}
          setShowEnvironment={(showEnvironment: boolean) => {
            moonStateDispatch({
              type: "SET_SHOW_ENVIRONMENT",
              showEnvironment
            })
          }}
          showElevation={moonState.showElevation}
          setShowElevation={(showElevation: boolean) => {
            moonStateDispatch({
              type: "SET_SHOW_ELEVATION",
              showElevation
            })
          }}
          showBloom={moonState.showBloom}
          setShowBloom={(showBloom: boolean) => {
            moonStateDispatch({
              type: "SET_SHOW_BLOOM",
              showBloom
            })
          }} />
      </div>
      <div className="c-app__control-group c-app__control-group--row c-app__control-group--fixed">
        <PlayerControls
          playing={moonState.playing}
          setPlaying={(playing: boolean) => {
            moonStateDispatch({
              type: "SET_PLAYING",
              playing
            })
          }}
          recorderRef={recorderRef} />
      </div>
    </div>
  );
};

export default MoonControls;