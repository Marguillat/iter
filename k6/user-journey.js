import { check, group, sleep } from "k6";
import http from "k6/http";
import { Trend } from "k6/metrics";

const gatewayUrl = (__ENV.GATEWAY_URL || "http://127.0.0.1:8081").replace(/\/+$/, "");
const frontUrl = (__ENV.FRONT_URL || "http://127.0.0.1:8080").replace(/\/+$/, "");
const gtin = __ENV.GTIN || "884993074531";

export const userJourneyDuration = new Trend("user_journey_duration", true);

function checkPassport(response) {
  check(response, {
    "Passport request returns HTTP 200": (res) => res.status === 200,
    "Passport response contains a passport id": (res) => {
      if (res.status !== 200) return false;
      try {
        return typeof res.json("passportId") === "string";
      } catch {
        return false;
      }
    },
  });
}

function randomSleep(minSeconds, maxSeconds) {
  sleep(minSeconds + Math.random() * (maxSeconds - minSeconds));
}

export function naturalUserJourney() {
  const startedAt = Date.now();

  group("User journey: browse products and open a passport", () => {
    const listingResponse = http.get(`${frontUrl}/`);
    check(listingResponse, {
      "Product listing returns HTTP 200": (res) => res.status === 200,
      "Product listing serves HTML": (res) =>
        String(res.body).toLowerCase().includes("<html"),
    });

    randomSleep(1, 3);

    const detailPageResponse = http.get(`${frontUrl}/passport/${gtin}`);
    check(detailPageResponse, {
      "Passport detail page returns HTTP 200": (res) => res.status === 200,
    });

    randomSleep(1, 3);

    const passportResponse = http.get(`${gatewayUrl}/api/dpp/${gtin}`);
    checkPassport(passportResponse);
  });

  userJourneyDuration.add(Date.now() - startedAt);
  randomSleep(5, 15);
}
