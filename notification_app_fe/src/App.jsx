import { useState, useCallback } from "react";
import { Routes, Route } from "react-router-dom";
import { Box, Container } from "@mui/material";
import Navbar from "./components/Navbar";
import AllNotifications from "./pages/AllNotifications";
import PriorityInbox from "./pages/PriorityInbox";

/**
 * Root App component.
 * Manages global seen/unseen state via localStorage.
 */
function App() {
  // Persist seen IDs in localStorage
  const [seenIds, setSeenIds] = useState(() => {
    try {
      const stored = localStorage.getItem("seenNotificationIds");
      return stored ? new Set(JSON.parse(stored)) : new Set();
    } catch {
      return new Set();
    }
  });

  const toggleSeen = useCallback((id) => {
    setSeenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      localStorage.setItem("seenNotificationIds", JSON.stringify([...next]));
      return next;
    });
  }, []);

  // Count unseen (we don't have total count here, so badge shows stored seen count inverse)
  const unseenCount = 0; // Will be visually indicated per-card instead

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "background.default",
        background:
          "radial-gradient(ellipse at 20% 0%, rgba(124, 77, 255, 0.08) 0%, transparent 50%), radial-gradient(ellipse at 80% 100%, rgba(0, 229, 255, 0.05) 0%, transparent 50%), #0A0E1A",
      }}
    >
      <Navbar unseenCount={unseenCount} />
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Routes>
          <Route
            path="/"
            element={
              <AllNotifications seenIds={seenIds} onToggleSeen={toggleSeen} />
            }
          />
          <Route
            path="/priority"
            element={
              <PriorityInbox seenIds={seenIds} onToggleSeen={toggleSeen} />
            }
          />
        </Routes>
      </Container>
    </Box>
  );
}

export default App;