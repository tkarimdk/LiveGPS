// Broadcast page.
// This page lets a user share their real GPS location or simulate movement in Dhaka.
// Location data is written to Firestore while broadcasting is active.

import { useEffect, useRef, useState } from "react";
import { doc, setDoc, deleteDoc } from "firebase/firestore";
import { signInAnonymously } from "firebase/auth";
import { database, auth } from "./firebase";

import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  FormControlLabel,
  Switch,
  TextField,
  Typography,
  Chip,
} from "@mui/material";

import {
  DirectionsWalkRounded,
  MyLocationRounded,
  NearMeRounded,
  StopCircleRounded,
  TravelExploreRounded,
} from "@mui/icons-material";

import {
  DEFAULT_COORDINATES,
  COORDINATE_VARIATION,
  SIMULATION_STEP,
  SIMULATION_INTERVAL_MS,
  REAL_LOCATION_INTERVAL_MS,
} from "./constants";

export default function BroadcastPage() {
  // Form and UI states.
  const [name, setName] = useState("");
  const [isBroadcasting, setIsBroadcasting] = useState(false);
  const [loading, setLoading] = useState(false);
  const [simulateMovement, setSimulateMovement] = useState(false);
  const [simulatedPosition, setSimulatedPosition] = useState(null);

  /*
    Refs are used for values that must survive re-renders without causing
    extra renders. They also help us stop active intervals correctly.
  */
  const uidRef = useRef(null);
  const simIntervalRef = useRef(null);
  const realIntervalRef = useRef(null);
  const mountedRef = useRef(true);

  // Sign in anonymously only once. If already signed in, reuse the current user.
  const ensureAnonAuth = async () => {
    if (auth.currentUser) return auth.currentUser;

    const { user } = await signInAnonymously(auth);
    return user;
  };

  // Write one location update to Firestore.
  const updateLocation = async (uid, coords, isSimulatedFlag) => {
    await setDoc(doc(database, "locations", uid), {
      name: name.trim(),
      latitude: Number(coords.latitude),
      longitude: Number(coords.longitude),
      timestamp: new Date(),
      isSimulated: Boolean(isSimulatedFlag),
    });
  };

  // Stop simulated movement interval.
  const stopSimulatedMovement = () => {
    if (simIntervalRef.current) {
      clearInterval(simIntervalRef.current);
      simIntervalRef.current = null;
    }

    if (mountedRef.current) {
      setSimulatedPosition(null);
    }
  };

  // Stop real location polling interval.
  const stopRealLocationUpdates = () => {
    if (realIntervalRef.current) {
      clearInterval(realIntervalRef.current);
      realIntervalRef.current = null;
    }
  };

  // Stop every active location loop.
  const stopAllLocationLoops = () => {
    stopSimulatedMovement();
    stopRealLocationUpdates();
  };

  /*
    Cleanup when the component is finally unmounted.
    In this project, App.jsx keeps this component mounted while moving between pages,
    but this cleanup still protects against browser reloads or route changes later.
  */
  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
      stopAllLocationLoops();
    };
  }, []);

  // Start fake movement around Dhaka.
  const startSimulatedMovement = async (uid) => {
    stopAllLocationLoops();

    // Generate a starting point near the default Dhaka coordinate.
    let position = {
      latitude:
        DEFAULT_COORDINATES.latitude +
        (Math.random() * COORDINATE_VARIATION - COORDINATE_VARIATION / 2),
      longitude:
        DEFAULT_COORDINATES.longitude +
        (Math.random() * COORDINATE_VARIATION - COORDINATE_VARIATION / 2),
    };

    if (mountedRef.current) {
      setSimulatedPosition(position);
    }

    await updateLocation(uid, position, true);

    // Every few seconds, apply a very small random movement.
    simIntervalRef.current = setInterval(async () => {
      position = {
        latitude:
          position.latitude +
          (Math.random() * SIMULATION_STEP - SIMULATION_STEP / 2),
        longitude:
          position.longitude +
          (Math.random() * SIMULATION_STEP - SIMULATION_STEP / 2),
      };

      try {
        await updateLocation(uid, position, true);

        if (mountedRef.current) {
          setSimulatedPosition(position);
        }
      } catch (error) {
        console.error("Simulation update error:", error);
      }
    }, SIMULATION_INTERVAL_MS);
  };

  // Start real GPS location updates using the browser Geolocation API.
  const startRealLocationUpdates = async (uid) => {
    stopAllLocationLoops();

    if (!navigator.geolocation) {
      console.error("Geolocation is not supported by this browser.");
      return;
    }

    const sendLocationOnce = () => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          updateLocation(uid, position.coords, false).catch((error) =>
            console.error("Location update error:", error)
          );
        },
        (error) => {
          console.error("Geolocation error:", error);
        },
        {
          enableHighAccuracy: true,
          maximumAge: 0,
          timeout: 10000,
        }
      );
    };

    // Send immediately, then continue polling.
    sendLocationOnce();
    realIntervalRef.current = setInterval(
      sendLocationOnce,
      REAL_LOCATION_INTERVAL_MS
    );
  };

  // Start a new broadcast session.
  const startBroadcasting = async () => {
    if (!name.trim()) return;

    setLoading(true);

    try {
      const user = await ensureAnonAuth();
      const uid = user.uid;

      uidRef.current = uid;

      if (simulateMovement) {
        await startSimulatedMovement(uid);
      } else {
        await startRealLocationUpdates(uid);
      }

      setIsBroadcasting(true);
    } catch (error) {
      console.error("Broadcast start error:", error);
    } finally {
      setLoading(false);
    }
  };

  // Stop broadcast and remove this user's location document from Firestore.
  const stopBroadcasting = async () => {
    try {
      const uid = uidRef.current;

      stopAllLocationLoops();

      if (uid) {
        await deleteDoc(doc(database, "locations", uid));
      }
    } catch (error) {
      console.error("Broadcast stop error:", error);
    } finally {
      uidRef.current = null;
      setIsBroadcasting(false);
    }
  };

  // Single button handler for start/stop.
  const toggleBroadcasting = async () => {
    if (isBroadcasting) {
      await stopBroadcasting();
    } else {
      await startBroadcasting();
    }
  };

  return (
    <Box
      sx={{
        minHeight: "calc(100vh - 70px)",
        p: 3,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background:
          "radial-gradient(circle at top left, rgba(56,189,248,0.20), transparent 35%), linear-gradient(135deg, #020617 0%, #0f172a 55%, #111827 100%)",
      }}
    >
      <Card
        sx={{
          width: "100%",
          maxWidth: 520,
          borderRadius: 6,
          background: "rgba(15, 23, 42, 0.78)",
          color: "white",
          border: "1px solid rgba(148, 163, 184, 0.24)",
          boxShadow: "0 30px 80px rgba(0,0,0,0.45)",
          backdropFilter: "blur(18px)",
        }}
      >
        <CardContent sx={{ p: 4 }}>
          <Box textAlign="center" mb={3}>
            <Avatar
              sx={{
                width: 68,
                height: 68,
                mx: "auto",
                mb: 2,
                background: isBroadcasting
                  ? "linear-gradient(135deg, #22c55e, #14b8a6)"
                  : "linear-gradient(135deg, #38bdf8, #6366f1)",
                boxShadow: isBroadcasting
                  ? "0 0 34px rgba(34,197,94,0.45)"
                  : "0 0 34px rgba(56,189,248,0.45)",
              }}
            >
              {isBroadcasting ? <NearMeRounded /> : <TravelExploreRounded />}
            </Avatar>

            <Typography variant="h4" fontWeight={900}>
              {isBroadcasting ? "Broadcasting Live" : "Start Tracking"}
            </Typography>

            <Typography sx={{ color: "#94a3b8", mt: 1 }}>
              Share your live position or simulate movement around Dhaka.
            </Typography>
          </Box>

          <TextField
            label="Your Name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            fullWidth
            variant="outlined"
            InputProps={{
              readOnly: isBroadcasting,
            }}
            sx={{
              mb: 3,
              "& .MuiOutlinedInput-root": {
                color: "white",
                borderRadius: 3,
                background: "rgba(2, 6, 23, 0.55)",
                "& fieldset": {
                  borderColor: "rgba(148, 163, 184, 0.35)",
                },
                "&:hover fieldset": {
                  borderColor: "#38bdf8",
                },
                "&.Mui-focused fieldset": {
                  borderColor: "#38bdf8",
                },
              },
              "& .MuiInputBase-input": {
                color: "white",
                WebkitTextFillColor: "white",
              },
              "& .MuiInputLabel-root": {
                color: "#94a3b8",
              },
              "& .MuiInputLabel-root.Mui-focused": {
                color: "#38bdf8",
              },
            }}
          />

          <Box
            sx={{
              mb: 3,
              p: 2,
              borderRadius: 4,
              background: "rgba(2, 6, 23, 0.45)",
              border: "1px solid rgba(148, 163, 184, 0.18)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 2,
            }}
          >
            <Box display="flex" alignItems="center" gap={1.2}>
              <DirectionsWalkRounded sx={{ color: "#38bdf8" }} />
              <Box>
                <Typography fontWeight={800}>Simulate Movement</Typography>
                <Typography variant="caption" sx={{ color: "#94a3b8" }}>
                  Fake moving marker in Dhaka
                </Typography>
              </Box>
            </Box>

            <FormControlLabel
              sx={{ m: 0 }}
              control={
                <Switch
                  checked={simulateMovement}
                  onChange={() => setSimulateMovement((current) => !current)}
                  disabled={isBroadcasting}
                />
              }
              label=""
            />
          </Box>

          <Button
            variant="contained"
            onClick={toggleBroadcasting}
            size="large"
            fullWidth
            startIcon={
              loading ? (
                <CircularProgress size={20} color="inherit" />
              ) : isBroadcasting ? (
                <StopCircleRounded />
              ) : (
                <MyLocationRounded />
              )
            }
            disabled={loading || (!isBroadcasting && !name.trim())}
            sx={{
              py: 1.55,
              borderRadius: 999,
              textTransform: "none",
              fontSize: "1rem",
              fontWeight: 900,
              background: isBroadcasting
                ? "linear-gradient(135deg, #ef4444, #f97316)"
                : "linear-gradient(135deg, #38bdf8, #6366f1)",
              boxShadow: isBroadcasting
                ? "0 18px 35px rgba(239, 68, 68, 0.28)"
                : "0 18px 35px rgba(56, 189, 248, 0.28)",
              "&:hover": {
                transform: "translateY(-1px)",
                boxShadow: isBroadcasting
                  ? "0 22px 45px rgba(239, 68, 68, 0.35)"
                  : "0 22px 45px rgba(56, 189, 248, 0.35)",
              },
            }}
          >
            {loading
              ? "Processing..."
              : isBroadcasting
              ? "Stop Broadcasting"
              : "Start Broadcasting"}
          </Button>

          {isBroadcasting && (
            <Box
              mt={3}
              p={2}
              borderRadius={4}
              sx={{
                background: "rgba(34, 197, 94, 0.10)",
                border: "1px solid rgba(34, 197, 94, 0.28)",
              }}
            >
              <Box display="flex" justifyContent="space-between" gap={2}>
                <Typography variant="body2" sx={{ color: "#dcfce7" }}>
                  {simulateMovement
                    ? "Simulation active"
                    : "Real location active"}
                </Typography>

                <Chip
                  size="small"
                  label="LIVE"
                  sx={{
                    color: "#bbf7d0",
                    background: "rgba(34, 197, 94, 0.18)",
                    fontWeight: 900,
                  }}
                />
              </Box>

              {simulateMovement && (
                <Typography variant="caption" sx={{ color: "#94a3b8" }}>
                  {simulatedPosition
                    ? `${simulatedPosition.latitude.toFixed(
                        5
                      )}, ${simulatedPosition.longitude.toFixed(5)}`
                    : "moving..."}
                </Typography>
              )}
            </Box>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}
