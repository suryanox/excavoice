import { useContext } from "react";
import {
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import { ConfigField } from "./ConfigField";
import type { SaveStatus } from "../hooks/useConfig";
import type { ExcaVoiceConfig, Mode } from "../lib/storage";
import { PortalContainerContext } from "./PortalContainerContext";

const LANGUAGES = [
  ["en", "English"],
  ["es", "Spanish (Español)"],
  ["fr", "French (Français)"],
  ["de", "German (Deutsch)"],
  ["pt", "Portuguese (Português)"],
  ["hi", "Hindi (हिन्दी)"],
  ["ja", "Japanese (日本語)"],
  ["zh", "Chinese (中文)"],
  ["ru", "Russian (Русский)"],
  ["ar", "Arabic (العربية)"],
];

export const MODES: Record<Mode, { label: string; description: string }> = {
  local: {
    label: "Local",
    description:
      "Gemini Nano builds the diagram on this device. No API key. Speech recognition may still use Google's servers.",
  },
  free: {
    label: "Free",
    description: "Your transcript is sent to OpenRouter and handled by its free models.",
  },
  custom: {
    label: "Custom",
    description: "Your transcript is sent to the OpenAI-compatible API and model you set below.",
  },
};

interface ConfigPanelProps {
  config: ExcaVoiceConfig;
  update: (changes: Partial<ExcaVoiceConfig>) => void;
  status: SaveStatus | null;
  onSave: () => void;
}

export function ConfigPanel({ config, update, status, onSave }: ConfigPanelProps) {
  const portalContainer = useContext(PortalContainerContext);

  return (
    <Stack spacing={1.5}>
      <ToggleButtonGroup
        exclusive
        fullWidth
        size="small"
        color="primary"
        value={config.mode}
        onChange={(_e, mode: Mode | null) => mode && update({ mode })}
      >
        {(Object.keys(MODES) as Mode[]).map((mode) => (
          <ToggleButton key={mode} value={mode} sx={{ textTransform: "none" }}>
            {MODES[mode].label}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
      <Typography variant="caption" sx={{ color: "text.secondary" }}>
        {MODES[config.mode].description}
      </Typography>

      {config.mode === "free" && (
        <ConfigField
          label="OpenRouter API key"
          type="password"
          value={config.openRouterKey}
          onChange={(openRouterKey) => update({ openRouterKey })}
          placeholder="sk-or-..."
        />
      )}
      {config.mode === "custom" && (
        <>
          <ConfigField
            label="API base URL"
            value={config.baseUrl}
            onChange={(baseUrl) => update({ baseUrl })}
            placeholder="https://litellm.example.com"
          />
          <ConfigField
            label="API key"
            type="password"
            value={config.apiKey}
            onChange={(apiKey) => update({ apiKey })}
            placeholder="sk-..."
          />
          <ConfigField
            label="Model"
            value={config.model}
            onChange={(model) => update({ model })}
            placeholder="gpt-4o-mini"
          />
        </>
      )}

      <ConfigField
        label="Pause before submitting (seconds)"
        type="number"
        value={String(config.pauseSeconds)}
        onChange={(value) => {
          const pauseSeconds = Number(value);
          if (Number.isFinite(pauseSeconds) && pauseSeconds > 0) update({ pauseSeconds });
        }}
        inputProps={{ min: 0.5, max: 10, step: 0.5 }}
      />
      <FormControl size="small" fullWidth>
        <InputLabel sx={{ color: "text.secondary" }}>Language</InputLabel>
        <Select
          label="Language"
          value={config.language}
          onChange={(e) => update({ language: e.target.value })}
          MenuProps={{
            container: portalContainer ?? undefined,
            PaperProps: { sx: { bgcolor: "background.paper", color: "text.primary" } },
          }}
          sx={{ color: "text.primary" }}
        >
          {LANGUAGES.map(([code, label]) => (
            <MenuItem key={code} value={code}>
              {label}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="caption" sx={{ color: status?.ok ? "success.main" : "error.main" }}>
          {status?.text || ""}
        </Typography>
        <Button variant="contained" onClick={onSave}>
          Save
        </Button>
      </Stack>
    </Stack>
  );
}
