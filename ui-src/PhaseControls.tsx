import Control from "./Control";
import FieldSet from "./FieldSet";

const PhaseControls = ({
  phase,
  setPhase,
  phaseSpeed,
  setPhaseSpeed,
  phaseLibration,
  setPhaseLibration
}: {
  phase: number;
  setPhase: (phase: number) => void;
  phaseSpeed: number;
  setPhaseSpeed: (phaseSpeed: number) => void;
  phaseLibration: boolean;
  setPhaseLibration: (phaseLibration: boolean) => void;
}) => {
  return (
    <FieldSet 
      label="Phase"
      spaceDecor>
      <Control
        label="Offset"
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={phase}
        right={<span>{(phase * 100).toFixed(0)}%</span>}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPhase(e.target.valueAsNumber)} />
      <Control
        label="Speed"
        labelAlt="(°/s)"
        type="range"
        min={0.01}
        max={1}
        step={0.01}
        value={phaseSpeed}
        right={<span>{(phaseSpeed * 360).toFixed(0)}°</span>}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPhaseSpeed(e.target.valueAsNumber)} />
      <Control
        label="Libration"
        type="checkbox"
        checked={phaseLibration}
        onChange={() => setPhaseLibration(!phaseLibration)} />
    </FieldSet>
  );
};

export default PhaseControls;