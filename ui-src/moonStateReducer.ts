export type MoonPhase = "newMoon" | "waxingCrescent" | "firstQuarter" | "waxingGibbous" | "fullMoon" | "waningGibbous" | "thirdQuarter" | "waningCrescent";

export type MoonState = {
  playing: boolean;
  phase: number;
  phaseSpeed: number;
  phaseLibration: boolean;
  showEnvironment: boolean;
  showElevation: boolean;
  showBloom: boolean;
  zoom: number;
};

export type MoonAction = 
  | { type: "HYDRATE_STATE"; state: MoonState } 
  | { type: "SET_PLAYING", playing: boolean } 
  | { type: "SET_PHASE", phase: number } 
  | { type: "SET_PHASE_SPEED"; phaseSpeed: number } 
  | { type: "SET_PHASE_LIBRATION"; phaseLibration: boolean }
  | { type: "SET_SHOW_ENVIRONMENT"; showEnvironment: boolean }
  | { type: "SET_SHOW_ELEVATION"; showElevation: boolean }
  | { type: "SET_SHOW_BLOOM"; showBloom: boolean }
  | { type: "SET_ZOOM"; zoom: number };

const moonReducer = (state: MoonState, action: MoonAction): MoonState => {
  switch (action.type) {
    case "HYDRATE_STATE": return { ...state, ...action.state };
    case "SET_PLAYING": return { ...state, playing: action.playing };
    case "SET_PHASE": return { ...state, phase: action.phase };
    case "SET_PHASE_SPEED": return { ...state, phaseSpeed: action.phaseSpeed };
    case "SET_PHASE_LIBRATION": return { ...state, phaseLibration: action.phaseLibration };
    case "SET_SHOW_ENVIRONMENT": return { ...state, showEnvironment: action.showEnvironment };
    case "SET_SHOW_ELEVATION": return { ...state, showElevation: action.showElevation };
    case "SET_SHOW_BLOOM": return { ...state, showBloom: action.showBloom };
    case "SET_ZOOM": return { ...state, zoom: action.zoom };
    default: return state;
  }
};

export default moonReducer;