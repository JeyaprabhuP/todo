// Minimal OpenTelemetry helper: returns a tracer if the OTEL API is available.
// This file intentionally avoids installing SDK pieces; it prefers the API
// surface so it works whether or not the full SDK is present.
function getTracer(name = 'appdynamics-instrumentation') {
  try {
    const api = require('@opentelemetry/api');
    return api.trace.getTracer(name);
  } catch (e) {
    // OTEL API not present; return null to let callers fall back
    console.warn('otelHelper: OpenTelemetry API not available:', e && e.message || e);
    return null;
  }
}

module.exports = { getTracer };
