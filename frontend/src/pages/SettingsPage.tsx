import { Box, Button, Card, CardContent, MenuItem, TextField, Typography } from "@mui/material";
import Editor from "@monaco-editor/react";
import { useState } from "react";
import { apiClient } from "../api/client";

const SettingsPage = () => {
  const [model, setModel] = useState("gpt-4o");
  const [config, setConfig] = useState("{}");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const validateConfig = async () => {
    setLoading(true);
    setMessage(null);
    setError(null);
    try {
      const { data, error } = await apiClient.post("/config/validate", {
        mode: "json",
        content: config,
      });
      if (error) throw error;
      setMessage(data?.valid ? "Config is valid." : "Config has issues.");
    } catch {
      setError("Failed to validate config.");
    } finally {
      setLoading(false);
    }
  };

  const applyConfig = async () => {
    setLoading(true);
    setMessage(null);
    setError(null);
    try {
      const { data, error } = await apiClient.post("/config/apply", {
        mode: "json",
        content: config,
        message: `Apply config for model ${model}`,
      });
      if (error) throw error;
      setMessage(data?.details ?? "Config applied.");
    } catch {
      setError("Failed to apply config.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardContent>
        <Typography variant="h5" gutterBottom>
          Settings
        </Typography>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <TextField
            select
            label="Assistant Model"
            value={model}
            onChange={(event) => setModel(event.target.value)}
          >
            <MenuItem value="gpt-4o">GPT-4o</MenuItem>
            <MenuItem value="gpt-4.1">GPT-4.1</MenuItem>
            <MenuItem value="mistral">Mistral</MenuItem>
          </TextField>
          <Box sx={{ height: 300 }}>
            <Editor
              height="100%"
              defaultLanguage="json"
              value={config}
              onChange={(value) => setConfig(value ?? "")}
              options={{ minimap: { enabled: false } }}
            />
          </Box>
          <Box sx={{ display: "flex", gap: 2 }}>
            <Button variant="outlined" onClick={validateConfig} disabled={loading}>
              Validate Config
            </Button>
            <Button variant="contained" onClick={applyConfig} disabled={loading}>
              Apply Config
            </Button>
          </Box>
          {loading && <Typography>Working...</Typography>}
          {message && <Typography color="primary">{message}</Typography>}
          {error && <Typography color="error">{error}</Typography>}
        </Box>
      </CardContent>
    </Card>
  );
};

export default SettingsPage;
