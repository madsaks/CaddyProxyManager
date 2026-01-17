import { Box, Button, Card, CardContent, TextField, Typography } from "@mui/material";
import { useState } from "react";
import { apiClient } from "../api/client";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

const AssistantChat = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendMessage = async () => {
    if (!input.trim()) return;
    setLoading(true);
    setError(null);

    const newMessages = [...messages, { role: "user", content: input.trim() }];
    setMessages(newMessages);
    setInput("");

    try {
      const { data, error } = await apiClient.post("/assistant/chat", {
        messages: newMessages,
      });
      if (error) {
        throw error;
      }
      if (data?.reply) {
        setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
      }
    } catch {
      setError("Failed to reach the assistant backend.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardContent>
        <Typography variant="h5" gutterBottom>
          Assistant Chat
        </Typography>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <Box sx={{ minHeight: 200, maxHeight: 400, overflowY: "auto" }}>
            {messages.map((message, index) => (
              <Typography key={`${message.role}-${index}`} sx={{ mb: 1 }}>
                <strong>{message.role}:</strong> {message.content}
              </Typography>
            ))}
            {loading && <Typography>Assistant is typing...</Typography>}
            {error && <Typography color="error">{error}</Typography>}
          </Box>
          <Box sx={{ display: "flex", gap: 2 }}>
            <TextField
              fullWidth
              label="Message"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  sendMessage();
                }
              }}
            />
            <Button variant="contained" onClick={sendMessage} disabled={loading}>
              Send
            </Button>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default AssistantChat;
