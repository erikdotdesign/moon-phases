import Control from "./Control";
import FieldSet from "./FieldSet";

const LayerControls = ({
  showEnvironment,
  setShowEnvironment,
  showElevation,
  setShowElevation,
  showBloom,
  setShowBloom,
}: {
  showEnvironment: boolean;
  setShowEnvironment: (showEnvironment: boolean) => void;
  showElevation: boolean;
  setShowElevation: (showElevation: boolean) => void;
  showBloom: boolean;
  setShowBloom: (showBloom: boolean) => void;
}) => {
  return (
    <FieldSet 
      label="Layers"
      spaceDecor>
      <Control
        label="Background"
        type="checkbox"
        checked={showEnvironment}
        onChange={() => setShowEnvironment(!showEnvironment)} />
      <Control
        label="Elevation"
        type="checkbox"
        checked={showElevation}
        onChange={() => setShowElevation(!showElevation)} />
      <Control
        label="Bloom"
        type="checkbox"
        checked={showBloom}
        onChange={() => setShowBloom(!showBloom)} />
    </FieldSet>
  );
};

export default LayerControls;