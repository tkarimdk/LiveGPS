// Top navigation bar.
// Provides links between the Broadcast page and the Map page.

import { Link, useLocation } from "react-router-dom";
import { AppBar, Box, Button, Toolbar, Typography } from "@mui/material";
import { CellTower, MapRounded, MyLocationRounded } from "@mui/icons-material";

export default function NavBar() {
  const location = useLocation();

  // Returns styles for nav buttons and highlights the active page.
  const navButtonStyle = (path) => ({
    color: "white",
    px: 2,
    py: 1,
    borderRadius: 999,
    textTransform: "none",
    fontWeight: 700,
    background:
      location.pathname === path
        ? "rgba(56, 189, 248, 0.22)"
        : "transparent",
    border:
      location.pathname === path
        ? "1px solid rgba(56, 189, 248, 0.55)"
        : "1px solid transparent",
    "&:hover": {
      background: "rgba(56, 189, 248, 0.16)",
      border: "1px solid rgba(56, 189, 248, 0.35)",
    },
  });

  return (
    <AppBar
      position="static"
      sx={{
        background:
          "linear-gradient(135deg, #020617 0%, #0f172a 45%, #312e81 100%)",
        boxShadow: "0 8px 30px rgba(15, 23, 42, 0.35)",
      }}
    >
      <Toolbar sx={{ minHeight: 70 }}>
        <Box display="flex" alignItems="center" flexGrow={1} gap={1.4}>
          <Box
            sx={{
              width: 42,
              height: 42,
              borderRadius: "14px",
              display: "grid",
              placeItems: "center",
              background: "linear-gradient(135deg, #38bdf8, #6366f1)",
              boxShadow: "0 0 24px rgba(56, 189, 248, 0.45)",
            }}
          >
            <CellTower />
          </Box>

          <Box>
            <Typography fontWeight={900} lineHeight={1}>
              LiveGPS
            </Typography>
            <Typography variant="caption" sx={{ color: "#cbd5e1" }}>
              Realtime location tracker
            </Typography>
          </Box>
        </Box>

        <Box display="flex" gap={1}>
          <Button
            component={Link}
            to="/"
            startIcon={<MyLocationRounded />}
            sx={navButtonStyle("/")}
          >
            Broadcast
          </Button>

          <Button
            component={Link}
            to="/map"
            startIcon={<MapRounded />}
            sx={navButtonStyle("/map")}
          >
            Map
          </Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
}
