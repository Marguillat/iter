import { check, group, sleep } from "k6";
import http from "k6/http";
import { Trend } from "k6/metrics";

const apiUrl = (__ENV.API_URL || "http://127.0.0.1:80").replace(/\/+$/, "");
const gatewayUrl = (__ENV.GATEWAY_URL || "http://127.0.0.1:8081").replace(/\/+$/, "");
const frontUrl = (__ENV.FRONT_URL || "http://127.0.0.1:8080").replace(/\/+$/, "");
const gtin = __ENV.GTIN || "884993074531";
const duration = __ENV.K6_DURATION || "30s";

function positiveIntegerEnv(name, defaultValue) {
  const value = Number(__ENV[name] || defaultValue);
  if (!Number.isInteger(value) || value < 1) {
    throw new Error(`${name} must be a positive integer`);
  }
  return value;
}

const componentVus = positiveIntegerEnv("COMPONENT_VUS", "1");
const e2eVus = positiveIntegerEnv("E2E_VUS", "1");
const e2eSleepSeconds = Number(__ENV.E2E_SLEEP_SECONDS || "7");

if (!Number.isFinite(e2eSleepSeconds) || e2eSleepSeconds < 0) {
  throw new Error("E2E_SLEEP_SECONDS must be a non-negative number");
}

const e2eFlowDuration = new Trend("e2e_flow_duration", true);

const componentScenarios = {
  api_health: {
    executor: "constant-vus",
    vus: componentVus,
    duration,
    exec: "apiHealth",
    tags: { test_type: "component", component: "api" },
  },
  api_passport: {
    executor: "constant-vus",
    vus: componentVus,
    duration,
    exec: "apiPassport",
    tags: { test_type: "component", component: "api" },
  },
  frontend: {
    executor: "constant-vus",
    vus: componentVus,
    duration,
    exec: "frontend",
    tags: { test_type: "component", component: "frontend" },
  },
  end_to_end: {
    executor: "constant-vus",
    vus: e2eVus,
    duration,
    exec: "endToEnd",
    tags: { test_type: "e2e" },
  },
};

export const options = {
  scenarios: componentScenarios,
  thresholds: {
    "http_req_failed{test_type:component}": ["rate<0.01"],
    "http_req_duration{test_type:component}": ["p(95)<500"],
    "http_req_failed{test_type:e2e}": ["rate<0.01"],
    "http_req_duration{test_type:e2e}": ["p(95)<1000"],
    e2e_flow_duration: ["p(95)<1500"],
  },
};

function checkPassport(response, label) {
  check(response, {
    [`${label} returns HTTP 200`]: (res) => res.status === 200,
    [`${label} contains a passport id`]: (res) => {
      if (res.status !== 200) return false;
      try {
        return typeof res.json("passportId") === "string";
      } catch {
        return false;
      }
    },
  });
}

export function apiHealth() {
  group("API component: health", () => {
    const response = http.get(`${apiUrl}/health`);
    check(response, { "API health returns HTTP 200": (res) => res.status === 200 });
  });
  sleep(1);
}

export function apiPassport() {
  group("API component: passport read (API + replica DB)", () => {
    const response = http.get(`${apiUrl}/api/dpp/${gtin}`);
    checkPassport(response, "Direct API passport");
  });
  sleep(1);
}

export function frontend() {
  group("Frontend component: static page", () => {
    const response = http.get(`${frontUrl}/`);
    check(response, {
      "Frontend returns HTTP 200": (res) => res.status === 200,
      "Frontend serves HTML": (res) =>
        String(res.body).toLowerCase().includes("<html"),
    });
  });
  sleep(1);
}

export function endToEnd() {
  const startedAt = Date.now();

  group("E2E: frontend and gateway-to-API passport read", () => {
    const frontResponse = http.get(`${frontUrl}/`, {
      tags: { component: "frontend" },
    });
    check(frontResponse, {
      "E2E frontend returns HTTP 200": (res) => res.status === 200,
    });

    const apiResponse = http.get(`${gatewayUrl}/api/dpp/${gtin}`, {
      tags: { component: "gateway-api" },
    });
    checkPassport(apiResponse, "Gateway API passport");
  });

  e2eFlowDuration.add(Date.now() - startedAt);
  sleep(e2eSleepSeconds);
}
