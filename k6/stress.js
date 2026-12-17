import { naturalUserJourney } from "./user-journey.js";

export const options = {
  scenarios: {
    user_journey: {
      executor: "ramping-vus",
      exec: "naturalUserJourney",
      startVUs: 1,
      stages: [
        { duration: "1m", target: 10 },
        { duration: "1m", target: 25 },
        { duration: "1m", target: 50 },
        { duration: "1m", target: 100 },
        { duration: "1m", target: 150 },
        { duration: "30s", target: 0 },
      ],
      gracefulRampDown: "10s",
      tags: { test_type: "stress" },
    },
  },
};

export default naturalUserJourney;
