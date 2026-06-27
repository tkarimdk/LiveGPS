// Map page.
// This page listens to the Firestore "locations" collection in realtime
// and displays all active users on an OpenStreetMap map.

import { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot, query } from "firebase/firestore";
import { signInAnonymously } from "firebase/auth";
import { auth, database } from "./firebase";
import { DEFAULT_COORDINATES } from "./constants";

import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

import {
  Avatar,
  Box,
  CircularProgress,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Paper,
  Typography,
  Chip,
} from "@mui/material";

import { NearMeRounded, RadarRounded, RouteRounded } from "@mui/icons-material";

// Keeps the map centered when active user positions change.
function MapUpdater({ center }) {
  const map = useMap();

  useEffect(() => {
    map.setView(center);
  }, [center, map]);

  return null;
}

// Creates a Leaflet marker using CSS instead of image files.
const createCssMarker = (type) =>
  L.divIcon({
    className: "",
    html: `<div class="gps-marker gps-marker-${type}"><div class="gps-marker-dot"></div></div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    popupAnchor: [0, -17],
  });

const realLocationIcon = createCssMarker("real");
const simulatedLocationIcon = createCssMarker("sim");

export default function MapViewPage() {
  const [users, setUsers] = useState({});
  const [loading, setLoading] = useState(true);

  // Ignore invalid location documents so the map does not crash.
  const activeUsers = useMemo(() => {
    return Object.entries(users).filter(([, user]) => {
      return Number.isFinite(user.latitude) && Number.isFinite(user.longitude);
    });
  }, [users]);

  // Center map around all active users. If none exist, center on Dhaka.
  const center = useMemo(() => {
    if (activeUsers.length === 0) {
      return [DEFAULT_COORDINATES.latitude, DEFAULT_COORDINATES.longitude];
    }

    const latitudes = activeUsers.map(([, user]) => user.latitude);
    const longitudes = activeUsers.map(([, user]) => user.longitude);

    return [
      (Math.max(...latitudes) + Math.min(...latitudes)) / 2,
      (Math.max(...longitudes) + Math.min(...longitudes)) / 2,
    ];
  }, [activeUsers]);

  // Start realtime Firestore listener.
  useEffect(() => {
    let unsubscribe = null;

    const listenToLocations = async () => {
      try {
        if (!auth.currentUser) {
          await signInAnonymously(auth);
        }

        const locationsQuery = query(collection(database, "locations"));

        unsubscribe = onSnapshot(locationsQuery, (snapshot) => {
          const usersData = {};

          snapshot.forEach((doc) => {
            usersData[doc.id] = doc.data();
          });

          setUsers(usersData);
          setLoading(false);
        });
      } catch (error) {
        console.error("Map listener error:", error);
        setLoading(false);
      }
    };

    listenToLocations();

    return () => {
      if (typeof unsubscribe === "function") {
        unsubscribe();
      }
    };
  }, []);

  return (
    <Box sx={{ height: "calc(100vh - 70px)", width: "100%", position: "relative" }}>
      <MapContainer center={center} zoom={13} style={{ height: "100%", width: "100%" }}>
        <MapUpdater center={center} />

        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />

        {activeUsers.map(([userId, user]) => (
          <Marker
            key={userId}
            position={[user.latitude, user.longitude]}
            icon={user.isSimulated ? simulatedLocationIcon : realLocationIcon}
          >
            <Popup>
              <Box display="flex" alignItems="center" gap={1.4}>
                <Avatar
                  sx={{
                    background: user.isSimulated
                      ? "linear-gradient(135deg, #22c55e, #14b8a6)"
                      : "linear-gradient(135deg, #38bdf8, #6366f1)",
                    width: 36,
                    height: 36,
                    fontWeight: 900,
                  }}
                >
                  {user.name?.charAt(0).toUpperCase() || "?"}
                </Avatar>

                <Box>
                  <Typography fontWeight={900}>
                    {user.name || "Anonymous"}
                  </Typography>

                  <Typography variant="caption" display="block">
                    {user.isSimulated ? "Simulated movement" : "Real location"}
                  </Typography>

                  <Typography variant="caption" display="block">
                    {user.latitude.toFixed(6)}, {user.longitude.toFixed(6)}
                  </Typography>
                </Box>
              </Box>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      <Paper
        sx={{
          position: "absolute",
          top: 18,
          left: 18,
          zIndex: 1000,
          p: 2.2,
          borderRadius: 5,
          width: 330,
          maxHeight: "80vh",
          overflow: "auto",
          color: "white",
          background: "rgba(15, 23, 42, 0.86)",
          border: "1px solid rgba(148, 163, 184, 0.25)",
          boxShadow: "0 24px 70px rgba(0,0,0,0.35)",
          backdropFilter: "blur(18px)",
        }}
      >
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
          <Box display="flex" alignItems="center" gap={1.2}>
            <RadarRounded sx={{ color: "#38bdf8" }} />

            <Box>
              <Typography variant="h6" fontWeight={900} lineHeight={1}>
                Active Trackers
              </Typography>
              <Typography variant="caption" sx={{ color: "#94a3b8" }}>
                Live Firestore updates
              </Typography>
            </Box>
          </Box>

          <Chip
            size="small"
            label={activeUsers.length}
            sx={{
              color: "#e0f2fe",
              background: "rgba(56, 189, 248, 0.18)",
              fontWeight: 900,
            }}
          />
        </Box>

        {loading ? (
          <Box display="flex" justifyContent="center" p={2}>
            <CircularProgress size={24} />
          </Box>
        ) : activeUsers.length === 0 ? (
          <Box textAlign="center" p={2}>
            <NearMeRounded sx={{ color: "#64748b", fontSize: 42, mb: 1 }} />
            <Typography variant="body2" sx={{ color: "#94a3b8" }}>
              No active broadcasts
            </Typography>
          </Box>
        ) : (
          <List dense sx={{ pt: 0 }}>
            {activeUsers.map(([userId, user]) => (
              <ListItem
                key={userId}
                sx={{
                  px: 1,
                  py: 1,
                  mb: 1,
                  borderRadius: 3,
                  background: "rgba(2, 6, 23, 0.42)",
                  border: "1px solid rgba(148, 163, 184, 0.12)",
                }}
              >
                <ListItemAvatar>
                  <Avatar
                    sx={{
                      background: user.isSimulated
                        ? "linear-gradient(135deg, #22c55e, #14b8a6)"
                        : "linear-gradient(135deg, #38bdf8, #6366f1)",
                      width: 36,
                      height: 36,
                      fontWeight: 900,
                    }}
                  >
                    {user.name?.charAt(0).toUpperCase() || "?"}
                  </Avatar>
                </ListItemAvatar>

                <ListItemText
                  primary={
                    <Box display="flex" alignItems="center" gap={1}>
                      <Typography fontWeight={900}>
                        {user.name || "Anonymous"}
                      </Typography>

                      {user.isSimulated && (
                        <RouteRounded sx={{ color: "#22c55e", fontSize: 16 }} />
                      )}
                    </Box>
                  }
                  secondary={
                    <Typography variant="caption" sx={{ color: "#94a3b8" }}>
                      {user.latitude.toFixed(6)}, {user.longitude.toFixed(6)}
                    </Typography>
                  }
                />
              </ListItem>
            ))}
          </List>
        )}
      </Paper>
    </Box>
  );
}
