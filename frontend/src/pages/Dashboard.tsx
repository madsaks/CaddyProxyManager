import { Card, CardContent, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import { apiClient } from "../api/client";

const Dashboard = () => {
  const [status, setStatus] = useState<{ uptime?: string; version?: string }>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiClient
      .get("/status")
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          setError("Failed to load status");
        } else {
          setStatus(data ?? undefined);
        }
      })
      .catch(() => setError("Failed to load status"))
      .finally(() => setLoading(false));

    return () => {
      active = false;
    };
  }, []);

  return (
    <Card>
      <CardContent>
        <Typography variant="h5" gutterBottom>
          Caddy Console Overview
        </Typography>
        {loading && <Typography>Loading status...</Typography>}
        {error && <Typography color="error">{error}</Typography>}
        {!loading && !error && (
          <>
            <Typography>Uptime: {status?.uptime ?? "-"}</Typography>
            <Typography>Version: {status?.version ?? "-"}</Typography>
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default Dashboard;
