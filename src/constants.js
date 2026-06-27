// Shared app constants.
// Keeping these values in one file makes simulation behavior easy to tune.

// Default map/simulation center: Dhaka, Bangladesh.
export const DEFAULT_COORDINATES = {
  latitude: 23.8103,
  longitude: 90.4125,
};

// Starting random area around the default coordinate.
// Smaller value = simulated users start closer together.
export const COORDINATE_VARIATION = 0.006;

// Tiny movement applied on every simulation update.
// This creates a walking/moving effect instead of jumping too far.
export const SIMULATION_STEP = 0.00012;

// Simulated users move every 5 seconds.
export const SIMULATION_INTERVAL_MS = 5000;

// Real GPS is requested every 3 seconds while broadcasting.
export const REAL_LOCATION_INTERVAL_MS = 3000;
