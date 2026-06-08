import { useState, useEffect, useCallback } from "react";
import {
  Box,
  Typography,
  CircularProgress,
  Alert,
  Slider,
  ToggleButtonGroup,
  ToggleButton,
  Chip,
  Skeleton,
  Paper,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import FilterListIcon from "@mui/icons-material/FilterList";
import StarIcon from "@mui/icons-material/Star";
import TuneIcon from "@mui/icons-material/Tune";
import NotificationCard from "../components/NotificationCard";
import { fetchAllNotifications } from "../api/notificationService";
import { getTopPriority } from "../utils/priorityEngine";
import { Log } from "../../../logging_middleware/logger.js";

const TYPES = ["all", "event", "result", "placement"];

export default function PriorityInbox({ seenIds, onToggleSeen }) {
  const [topNotifications, setTopNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [topN, setTopN] = useState(10);
  const [typeFilter, setTypeFilter] = useState("all");
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const loadPriority = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const filterType = typeFilter !== "all" ? typeFilter : undefined;
      const allNotifs = await fetchAllNotifications(filterType);
      const top = getTopPriority(allNotifs, topN);
      setTopNotifications(top);

      Log(
        "frontend",
        "info",
        "PriorityInbox",
        `Computed top-${topN} from ${allNotifs.length} notifications, filter=${typeFilter}`
      );
    } catch (err) {
      setError(err.message || "Failed to compute priority inbox");
      Log("frontend", "error", "PriorityInbox", `Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [topN, typeFilter]);

  useEffect(() => {
    loadPriority();
  }, [loadPriority]);

  const handleTypeChange = (_e, newType) => {
    if (newType !== null) {
      setTypeFilter(newType);
    }
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
          <StarIcon sx={{ color: "warning.main", fontSize: 32 }} />
          <Typography variant="h4">Priority Inbox</Typography>
        </Box>
        <Typography variant="body2" color="text.secondary">
          Top {topN} most important notifications ranked by type weight × recency
        </Typography>
      </Box>

      {/* Controls Panel */}
      <Paper
        sx={{
          p: 2.5,
          mb: 3,
          bgcolor: "rgba(124, 77, 255, 0.05)",
          border: "1px solid rgba(124, 77, 255, 0.15)",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
          <TuneIcon sx={{ color: "primary.main", fontSize: 20 }} />
          <Typography variant="subtitle2" color="primary.light" fontWeight={600}>
            Priority Controls
          </Typography>
        </Box>

        {/* Top-N Slider */}
        <Box sx={{ mb: 2 }}>
          <Typography variant="caption" color="text.secondary" gutterBottom>
            Number of top notifications: <strong style={{ color: "#B388FF" }}>{topN}</strong>
          </Typography>
          <Slider
            value={topN}
            onChange={(_e, val) => setTopN(val)}
            min={5}
            max={30}
            step={5}
            marks={[
              { value: 5, label: "5" },
              { value: 10, label: "10" },
              { value: 15, label: "15" },
              { value: 20, label: "20" },
              { value: 25, label: "25" },
              { value: 30, label: "30" },
            ]}
            sx={{
              color: "primary.main",
              "& .MuiSlider-markLabel": { color: "text.secondary", fontSize: 11 },
            }}
          />
        </Box>

        {/* Type Filter */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <FilterListIcon sx={{ color: "text.secondary", fontSize: 18 }} />
            <Typography variant="caption" color="text.secondary" fontWeight={600}>
              Type Filter:
            </Typography>
          </Box>
          <ToggleButtonGroup
            value={typeFilter}
            exclusive
            onChange={handleTypeChange}
            size="small"
            sx={{
              "& .MuiToggleButton-root": {
                border: "1px solid rgba(124, 77, 255, 0.2)",
                color: "text.secondary",
                textTransform: "capitalize",
                px: isMobile ? 1.5 : 2,
                "&.Mui-selected": {
                  bgcolor: "rgba(124, 77, 255, 0.15)",
                  color: "primary.main",
                  borderColor: "primary.main",
                },
                "&:hover": {
                  bgcolor: "rgba(124, 77, 255, 0.08)",
                },
              },
            }}
          >
            {TYPES.map((t) => (
              <ToggleButton key={t} value={t}>
                {t === "all" ? "All Types" : t.charAt(0).toUpperCase() + t.slice(1)}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </Box>
      </Paper>

      {/* Algorithm Info */}
      <Paper
        sx={{
          p: 2,
          mb: 3,
          bgcolor: "rgba(0, 229, 255, 0.04)",
          border: "1px solid rgba(0, 229, 255, 0.12)",
        }}
      >
        <Typography variant="caption" color="secondary.main" fontWeight={600}>
          📊 Scoring Algorithm
        </Typography>
        <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
          Priority = TypeWeight × RecencyScore | Weights: Placement(3) &gt; Result(2) &gt; Event(1) |
          Recency: exponential decay (half-life 24h) | Data structure: Min-Heap for O(M log N) efficiency
        </Typography>
      </Paper>

      {/* Error */}
      {error && (
        <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      {/* Loading */}
      {loading && (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {[...Array(5)].map((_, i) => (
            <Skeleton
              key={i}
              variant="rounded"
              height={110}
              sx={{ bgcolor: "rgba(124, 77, 255, 0.05)", borderRadius: 3 }}
            />
          ))}
        </Box>
      )}

      {/* Results */}
      {!loading && topNotifications.length === 0 && !error && (
        <Box sx={{ textAlign: "center", py: 8 }}>
          <Typography variant="h6" color="text.secondary">
            No priority notifications
          </Typography>
        </Box>
      )}

      {!loading && (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {topNotifications.map((notif, idx) => (
            <Box
              key={notif.id || notif.ID || idx}
              sx={{
                position: "relative",
                animation: `fadeSlideIn 0.35s ease ${idx * 0.06}s both`,
                "@keyframes fadeSlideIn": {
                  from: { opacity: 0, transform: "translateY(16px)" },
                  to: { opacity: 1, transform: "translateY(0)" },
                },
              }}
            >
              {/* Rank badge */}
              <Chip
                label={`#${idx + 1}`}
                size="small"
                sx={{
                  position: "absolute",
                  top: -10,
                  left: 16,
                  zIndex: 1,
                  bgcolor:
                    idx === 0
                      ? "warning.main"
                      : idx === 1
                      ? "#B0BEC5"
                      : idx === 2
                      ? "#A1887F"
                      : "primary.dark",
                  color: idx < 3 ? "#000" : "#fff",
                  fontWeight: 700,
                  fontSize: "0.75rem",
                  height: 22,
                }}
              />
              <NotificationCard
                notification={notif}
                isSeen={seenIds.has(notif.id || notif.ID)}
                onToggleSeen={onToggleSeen}
                showScore={true}
              />
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
}
