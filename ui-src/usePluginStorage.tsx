import { useEffect } from "react";
import { MoonViewer } from "./moonViewer";
import { MoonState, MoonAction } from "./moonStateReducer";

const usePluginStorage = (
  moonState: MoonState, 
  moonStateDispatch: (action: MoonAction) => void,
  viewerRef: React.RefObject<MoonViewer | null>, 
) => {
  // Load on mount
  useEffect(() => {
    parent.postMessage({ pluginMessage: { type: "load-storage", key: "cache" } }, "*");
    window.onmessage = (event) => {
      const msg = event.data.pluginMessage;
      if (msg.type === "storage-loaded" && msg.key === "cache" && msg.value) {
        moonStateDispatch({
          type: "HYDRATE_STATE", 
          state: msg.value
        });
        viewerRef.current?.setPhase(msg.value.phase);
        viewerRef.current?.setZoomLevel(msg.value.zoom);
      }
    };
  }, []);

  // Save whenever state changes
  useEffect(() => {
    parent.postMessage({
      pluginMessage: { type: "save-storage", key: "cache", value: moonState },
    }, "*");
  }, [moonState]);
};

export default usePluginStorage;