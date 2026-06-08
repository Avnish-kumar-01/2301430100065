import { useState, useEffect, useCallback } from "react";
import {
  Box,
  Typography,
  CircularProgress,
  Alert,
  Pagination,
  ToggleButtonGroup,
  ToggleButton,
  Chip,
  Skeleton,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import FilterListIcon from "@mui/icons-material/FilterList";
import NotificationCard from "../components/NotificationCard";
import { fetchNotifications } from "../api/notificationService";
import { Log } from "../../../logging_middleware/logger.js";

const TYPES = ["all", "event", "result", "placement"];
const LIMIT = 10;

export default function AllNotifications({ seenIds, onToggleSeen }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [typeFilter, setTypeFilter] = useState("all");
  const [totalEstimate, setTotalEstimate] = useState(5);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = { limit: LIMIT, page };
      if (typeFilter !== "all") params.notification_type = typeFilter;

      const data = await fetchNotifications(params);
      const items = data.notifications || [];
      setNotifications(items);

      // Estimate pages based on returned data
      if (items.length === LIMIT) {
        setTotalEstimate((prev) => Math.max(prev, page + 1));
      } else if (items.length > 0) {
        setTotalEstimate(page);
      }

      // Log page view
      Log("frontend", "info", "AllNotifications", `Loaded page ${page}, filter=${typeFilter}, count=${items.length}`);
    } catch (err) {
      setError(err.message || "Failed to fetch notifications");
      Log("frontend", "error", "AllNotifications", `Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [page, typeFilter]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const handleTypeChange = (_e, newType) => {
    if (newType !== null) {
      setTypeFilter(newType);
      setPage(1);
      setTotalEstimate(5);
    }
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" gutterBottom>
          All Notifications
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Browse and manage all campus notifications
        </Typography>
      </Box>

      {/* Filters */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 2,
          mb: 3,
          flexWrap: "wrap",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <FilterListIcon sx={{ color: "text.secondary", fontSize: 20 }} />
          <Typography variant="body2" color="text.secondary" fontWeight={600}>
            Filter:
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
              {t === "all" ? "All" : t.charAt(0).toUpperCase() + t.slice(1)}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>

        {/* Count chip */}
        <Chip
          label={`${notifications.length} shown`}
          size="small"
          sx={{ bgcolor: "rgba(124, 77, 255, 0.1)", color: "primary.light" }}
        />
      </Box>

      {/* Error */}
      {error && (
        <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      {/* Loading skeleton */}
      {loading && (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {[...Array(4)].map((_, i) => (
            <Skeleton
              key={i}
              variant="rounded"
              height={100}
              sx={{ bgcolor: "rgba(124, 77, 255, 0.05)", borderRadius: 3 }}
            />
          ))}
        </Box>
      )}

      {/* Notifications List */}
      {!loading && notifications.length === 0 && !error && (
        <Box sx={{ textAlign: "center", py: 8 }}>
          <Typography variant="h6" color="text.secondary">
            No notifications found
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Try changing the filter or check back later
          </Typography>
        </Box>
      )}

      {!loading && (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {notifications.map((notif, idx) => (
            <Box
              key={notif.id || notif.ID || idx}
              sx={{
                animation: `fadeSlideIn 0.3s ease ${idx * 0.05}s both`,
                "@keyframes fadeSlideIn": {
                  from: { opacity: 0, transform: "translateY(12px)" },
                  to: { opacity: 1, transform: "translateY(0)" },
                },
              }}
            >
              <NotificationCard
                notification={notif}
                isSeen={seenIds.has(notif.id || notif.ID)}
                onToggleSeen={onToggleSeen}
                showScore={false}
              />
            </Box>
          ))}
        </Box>
      )}

      {/* Pagination */}
      {!loading && notifications.length > 0 && (
        <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
          <Pagination
            count={totalEstimate}
            page={page}
            onChange={(_e, val) => setPage(val)}
            color="primary"
            sx={{
              "& .MuiPaginationItem-root": {
                color: "text.secondary",
                borderColor: "rgba(124, 77, 255, 0.2)",
                "&.Mui-selected": {
                  bgcolor: "primary.main",
                  color: "#fff",
                },
              },
            }}
          />
        </Box>
      )}
    </Box>
  );
}
