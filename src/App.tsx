import { useState } from "react";
import { Box } from "@mui/material";
import { useExcaVoice } from "./hooks/useExcaVoice";
import { Chip } from "./components/Chip";
import { ConfigPanel, MODES } from "./components/ConfigPanel";
import { LogsPanel } from "./components/LogsPanel";
import { Panel } from "./components/Panel";

export function App() {
  const [view, setView] = useState<"none" | "config" | "logs">("none");
  const xv = useExcaVoice();

  const toggleConfig = () => {
    if (view === "config") {
      setView("none");
    } else {
      xv.showConfig();
      setView("config");
    }
  };

  const openLogs = () => setView("logs");

  const saveConfig = async () => {
    if (await xv.onSave()) setView("none");
  };

  return (
    <Box
      sx={{
        position: "fixed",
        bottom: "0px",
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 2147483647,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 1,
      }}
    >
      {view !== "none" && (
        <Panel
          title={view === "config" ? "Configuration" : "Logs"}
          onClose={() => setView("none")}
        >
          {view === "config" ? (
            <ConfigPanel
              config={xv.config}
              update={xv.update}
              status={xv.status}
              onSave={saveConfig}
            />
          ) : (
            <LogsPanel logs={xv.logs} live={xv.live} />
          )}
        </Panel>
      )}

      <Chip
        listening={xv.listening}
        mode={MODES[xv.mode].label}
        view={view}
        onMic={() => xv.onMic(openLogs, () => setView("none"))}
        onToggleConfig={toggleConfig}
      />
    </Box>
  );
}
