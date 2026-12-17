import { naturalUserJourney, userJourneyDuration } from "./user-journey.js";

function positiveIntegerEnv(name, defaultValue) {
  const value = Number(__ENV[name] || defaultValue);
  if (!Number.isInteger(value) || value < 1) {
    throw new Error(`${name} must be a positive integer`);
  }
  return value;
}

const peakVus = positiveIntegerEnv("LOAD_PEAK_VUS", "5");
const rampDuration = __ENV.LOAD_RAMP_DURATION || "30s";
const holdDuration = __ENV.LOAD_HOLD_DURATION || "2m";
const rampDownDuration = __ENV.LOAD_RAMP_DOWN_DURATION || "30s";

export const options = {
  scenarios: {
    user_journey: {
      executor: "ramping-vus",
      exec: "naturalUserJourney",
      startVUs: 1,
      stages: [
        { duration: rampDuration, target: peakVus },
        { duration: holdDuration, target: peakVus },
        { duration: rampDownDuration, target: 0 },
      ],
      gracefulRampDown: "10s",
      tags: { test_type: "load" },
    },
  },
  thresholds: {
    "http_req_failed{test_type:load}": ["rate<0.01"],
    "http_req_duration{test_type:load}": ["p(95)<1000"],
    user_journey_duration: ["p(95)<15000"],
  },
};

export default naturalUserJourney;
