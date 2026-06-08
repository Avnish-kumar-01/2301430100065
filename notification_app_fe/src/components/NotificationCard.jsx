import { Card, CardContent, Typography, Chip, Box, IconButton } from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import EventIcon from "@mui/icons-material/Event";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import WorkIcon from "@mui/icons-material/Work";
import AccessTimeIcon from "@mui/icons-material/AccessTime";

const TYPE_CONFIG = {
  event: {
    color: "#00E5FF",
    bgColor: "rgba(0, 229, 255, 0.08)",
    borderColor: "rgba(0, 229, 255, 0.3)",
    icon: <EventIcon fontSize="small" />,
    label: "Event",
  },
  Event: {
    color: "#00E5FF",
    bgColor: "rgba(0, 229, 255, 0.08)",
    borderColor: "rgba(0, 229, 255, 0.3)",
    icon: <EventIcon fontSize="small" />,
    label: "Event",
  },
  result: {
    color: "#FFAB00",
    bgColor: "rgba(255, 171, 0, 0.08)",
    borderColor: "rgba(255, 171, 0, 0.3)",
    icon: <EmojiEventsIcon fontSize="small" />,
    label: "Result",
  },
  Result: {
    color: "#FFAB00",
    bgColor: "rgba(255, 171, 0, 0.08)",
    borderColor: "rgba(255, 171, 0, 0.3)",
    icon: <EmojiEventsIcon fontSize="small" />,
    label: "Result",
  },
  placement: {
    color: "#00E676",
    bgColor: "rgba(0, 230, 118, 0.08)",
    borderColor: "rgba(0, 230, 118, 0.3)",
    icon: <WorkIcon fontSize="small" />,
    label: "Placement",
  },
  Placement: {
    color: "#00E676",
    bgColor: "rgba(0, 230, 118, 0.08)",
    borderColor: "rgba(0, 230, 118, 0.3)",
    icon: <WorkIcon fontSize="small" />,
    label: "Placement",
  },
};

function timeAgo(timestamp) {
  const diff = Date.now() - new Date(timestamp).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export default function NotificationCard({
  notification,
  isSeen,
  onToggleSeen,
  showScore,
}) {
  const type = notification.Type || notification.type || "event";
  const config = TYPE_CONFIG[type] || TYPE_CONFIG.event;
  const message = notification.Message || notification.message || "";
  const timestamp = notification.Timestamp || notification.timestamp || "";
  const id = notification.id || notification.ID || "";

  return (
    <Card
      sx={{
        position: "relative",
        bgcolor: isSeen ? "background.paper" : config.bgColor,
        borderColor: isSeen ? "rgba(124, 77, 255, 0.1)" : config.borderColor,
        opacity: isSeen ? 0.7 : 1,
        transition: "all 0.3s ease",
        overflow: "visible",
        "&::before": !isSeen
          ? {
              content: '""',
              position: "absolute",
              left: 0,
              top: "50%",
              transform: "translateY(-50%)",
              width: 4,
              height: "60%",
              bgcolor: config.color,
              borderRadius: "0 4px 4px 0",
            }
          : {},
      }}
    >
      <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          {/* Left content */}
          <Box sx={{ flex: 1, mr: 1 }}>
            {/* Type chip + score */}
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
              <Chip
                icon={config.icon}
                label={config.label}
                size="small"
                sx={{
                  bgcolor: `${config.color}22`,
                  color: config.color,
                  border: `1px solid ${config.color}44`,
                  "& .MuiChip-icon": { color: config.color },
                }}
              />
              {showScore && notification.score !== undefined && (
                <Chip
                  label={`Score: ${notification.score.toFixed(2)}`}
                  size="small"
                  variant="outlined"
                  sx={{
                    color: "primary.light",
                    borderColor: "primary.dark",
                    fontSize: "0.7rem",
                  }}
                />
              )}
              {!isSeen && (
                <Box
                  sx={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    bgcolor: config.color,
                    boxShadow: `0 0 8px ${config.color}`,
                    animation: "pulse 2s infinite",
                    "@keyframes pulse": {
                      "0%, 100%": { opacity: 1 },
                      "50%": { opacity: 0.4 },
                    },
                  }}
                />
              )}
            </Box>

            {/* Message */}
            <Typography
              variant="body1"
              sx={{
                color: isSeen ? "text.secondary" : "text.primary",
                fontWeight: isSeen ? 400 : 500,
                lineHeight: 1.5,
                mb: 1,
              }}
            >
              {message}
            </Typography>

            {/* Timestamp */}
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
              <AccessTimeIcon sx={{ fontSize: 14, color: "text.secondary" }} />
              <Typography variant="caption" color="text.secondary">
                {timeAgo(timestamp)}
              </Typography>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ ml: 1, opacity: 0.6 }}
              >
                {new Date(timestamp).toLocaleString()}
              </Typography>
            </Box>
          </Box>

          {/* Seen toggle */}
          <IconButton
            size="small"
            onClick={() => onToggleSeen(id)}
            sx={{
              color: isSeen ? "text.secondary" : config.color,
              transition: "all 0.2s",
              "&:hover": {
                bgcolor: `${config.color}22`,
              },
            }}
            title={isSeen ? "Mark as unseen" : "Mark as seen"}
          >
            {isSeen ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
          </IconButton>
        </Box>
      </CardContent>
    </Card>
  );
}
