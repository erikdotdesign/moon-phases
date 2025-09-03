import { phaseLabel, getPhaseByDate } from "./helpers";
import Button from "./Button";

const PhaseButtons = ({
  phase,
  setPhase
}: {
  phase: number;
  setPhase: (phase: number) => void;
}) => {

  const phases = [{
    name: "New Moon",
    svg: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M23 12C23 5.92487 18.0751 1 12 1C5.92487 1 1 5.92487 1 12C1 18.0751 5.92487 23 12 23V24C5.37258 24 0 18.6274 0 12C0 5.37258 5.37258 0 12 0C18.6274 0 24 5.37258 24 12C24 18.6274 18.6274 24 12 24V23C18.0751 23 23 18.0751 23 12Z" /></svg>
  },{
    name: "Waxing Crescent",
    svg: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M12 0C18.6274 0 24 5.37258 24 12C24 18.6274 18.6274 24 12 24C5.37258 24 0 18.6274 0 12C0 5.37258 5.37258 0 12 0ZM10.1777 1.1543C4.96937 2.02781 1.00021 6.5552 1 12.0117C1 17.4677 4.96836 21.9937 10.1758 22.8682C15.3836 21.994 19.3525 17.4679 19.3525 12.0117C19.3523 6.55622 15.3847 2.02902 10.1777 1.1543ZM22.0703 7.52441C22.0272 7.42803 21.9832 7.3322 21.9375 7.2373C21.9353 7.23271 21.9329 7.22822 21.9307 7.22363C21.9788 7.32302 22.0251 7.42339 22.0703 7.52441ZM21.7314 6.83594C21.7186 6.81179 21.7074 6.78673 21.6943 6.7627C21.6728 6.72298 21.65 6.68395 21.6279 6.64453C21.6634 6.70779 21.6972 6.77192 21.7314 6.83594ZM18.1768 2.88965C18.2711 2.95352 18.3648 3.01828 18.457 3.08496C18.3619 3.01621 18.2653 2.94955 18.168 2.88379L18.1768 2.88965ZM15.2256 1.47852C15.2419 1.48351 15.2581 1.48907 15.2744 1.49414C15.1454 1.45405 15.0157 1.41531 14.8848 1.37988L15.2256 1.47852Z" /></svg>
  },{
    name: "First Quarter",
    svg: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M12 0C18.6274 0 24 5.37258 24 12C24 18.6274 18.6274 24 12 24C5.37258 24 0 18.6274 0 12C0 5.37258 5.37258 0 12 0ZM12 1C5.92532 1.00053 1.00098 5.92519 1.00098 12C1.00098 18.0748 5.92532 22.9985 12 22.999V1Z" /></svg>
  },{
    name: "Waxing Gibbous",
    svg: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M12 0C18.6274 0 24 5.37258 24 12C24 18.6274 18.6274 24 12 24C5.37258 24 0 18.6274 0 12C0 5.37258 5.37258 0 12 0ZM12 1C5.92507 1.00012 1 5.92504 1 12C1.0001 18.0749 5.92513 22.9999 12 23C12.625 23 13.2374 22.9439 13.834 22.8438C8.63296 21.9699 4.67001 17.4494 4.66992 12C4.66992 6.55049 8.63285 2.02912 13.834 1.15527C13.2375 1.05514 12.625 1 12 1Z" /></svg>
  },{
    name: "Full Moon",
    svg: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="12" /></svg>
  },{
    name: "Waning Gibbous",
    svg: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M12 0C5.37258 0 0 5.37258 0 12C0 18.6274 5.37258 24 12 24C18.6274 24 24 18.6274 24 12C24 5.37258 18.6274 0 12 0ZM12 1C18.0749 1.00012 23 5.92504 23 12C22.9999 18.0749 18.0749 22.9999 12 23C11.375 23 10.7626 22.9439 10.166 22.8438C15.367 21.9699 19.33 17.4494 19.3301 12C19.3301 6.55049 15.3671 2.02912 10.166 1.15527C10.7625 1.05514 11.375 1 12 1Z" /></svg>
  },{
    name: "Last Quarter",
    svg: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M12 0C5.37258 0 0 5.37258 0 12C0 18.6274 5.37258 24 12 24C18.6274 24 24 18.6274 24 12C24 5.37258 18.6274 0 12 0ZM12 1C18.0747 1.00053 22.999 5.92519 22.999 12C22.999 18.0748 18.0747 22.9985 12 22.999V1Z" /></svg>
  },{
    name: "Waning Crescent",
    svg: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M12 0C5.37258 0 0 5.37258 0 12C0 18.6274 5.37258 24 12 24C18.6274 24 24 18.6274 24 12C24 5.37258 18.6274 0 12 0ZM13.8223 1.1543C19.0306 2.02781 22.9998 6.5552 23 12.0117C23 17.4677 19.0316 21.9937 13.8242 22.8682C8.61644 21.994 4.64746 17.4679 4.64746 12.0117C4.64767 6.55622 8.61534 2.02902 13.8223 1.1543ZM1.92969 7.52441C1.97275 7.42803 2.01676 7.3322 2.0625 7.2373C2.06471 7.23271 2.06712 7.22822 2.06934 7.22363C2.02122 7.32302 1.97488 7.42339 1.92969 7.52441ZM2.26855 6.83594C2.28144 6.81179 2.2926 6.78673 2.30566 6.7627C2.32724 6.72298 2.35002 6.68395 2.37207 6.64453C2.33665 6.70779 2.30275 6.77192 2.26855 6.83594ZM5.82324 2.88965C5.72889 2.95352 5.63521 3.01828 5.54297 3.08496C5.63805 3.01621 5.7347 2.94955 5.83203 2.88379L5.82324 2.88965ZM8.77441 1.47852C8.75807 1.48351 8.7419 1.48907 8.72559 1.49414C8.85457 1.45405 8.98427 1.41531 9.11523 1.37988L8.77441 1.47852Z" /></svg>
  }];

  return (
    <div className="c-app__controls c-app__controls--bottom">
      <div className="c-app__control-group c-app__control-group--row">
        <span className="c-app__phase-label">{phaseLabel(phase)}</span>
        <div className="c-button-group">
          {
            phases.map((p, i) => (
              <Button
                modifier={[...(phaseLabel(phase) === p.name ? ["radio-active"] : []), "radio", "icon"]}
                spaceDecor
                key={i}
                onClick={() => setPhase(i / 8)}>
                { p.svg }
              </Button>
            ))
          }
        </div>
        <Button
          spaceDecor
          modifier={["icon", "circle"]}
          onClick={() => {
            const phaseNow = getPhaseByDate(Date.now());
            setPhase(phaseNow);
          }}>
          <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#000"><path d="M360-346q-33 0-56.5-23.5T280-426q0-33 23.5-56.5T360-506q33 0 56.5 23.5T440-426q0 33-23.5 56.5T360-346ZM232-132q-26 0-43-17t-17-43v-496q0-26 17-43t43-17h80v-92h32v92h276v-92h28v92h80q26 0 43 17t17 43v496q0 26-17 43t-43 17H232Zm0-28h496q12 0 22-10t10-22v-336H200v336q0 12 10 22t22 10Zm-32-396h560v-132q0-12-10-22t-22-10H232q-12 0-22 10t-10 22v132Zm0 0v-164 164Z"/></svg>
        </Button>
      </div>
    </div>
  );
};

export default PhaseButtons;