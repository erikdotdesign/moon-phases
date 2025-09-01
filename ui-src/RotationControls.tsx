import Control from "./Control";
import FieldSet from "./FieldSet";

const RotationControls = ({
  phase,
  setPhase,
  phaseSpeed,
  setPhaseSpeed
}: {
  phase: number;
  setPhase: (phase: number) => void;
  phaseSpeed: number;
  setPhaseSpeed: (phaseSpeed: number) => void;
}) => {
  return (
    <FieldSet 
      label="Phase"
      spaceDecor>
      <Control
        label="Phase"
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={phase}
        right={<span>{(phase * 100).toFixed(0)}%</span>}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPhase(e.target.valueAsNumber)} />
      <Control
        label="Speed"
        type="range"
        min={0.01}
        max={0.1}
        step={0.01}
        value={phaseSpeed}
        right={<span>{phaseSpeed}</span>}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPhaseSpeed(e.target.valueAsNumber)} />
    </FieldSet>
  );
};

export default RotationControls;