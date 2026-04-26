/**
 * AppDynamics initializer.
 * Controls agent startup via env vars:
 *  - APPDYNAMICS_MODE: "disabled" (default), "enabled", or "dual"
 *  - APPDYNAMICS_AGENT_ACCOUNT_ACCESS_KEY, APPDYNAMICS_CONTROLLER_HOST, etc.
 *
 * "dual" is treated the same as "enabled" for the nodejs agent, but this
 * file exposes APPDYNAMICS_DUAL_MODE=true to let other parts of the app
 * know the dual mode was requested (for example to enable RUM snippets elsewhere).
 */

const mode = (process.env.APPDYNAMICS_MODE || 'disabled').toLowerCase();

if (mode === 'enabled' || mode === 'dual') {
  // Indicate dual mode to other modules
  if (mode === 'dual') process.env.APPDYNAMICS_DUAL_MODE = 'true';

    try {
    // Allow disabling the native libagent explicitly for environments where
    // the native binary fails to initialize (for example unsupported Node ABI
    // or missing native deps). Set APPDYNAMICS_DISABLE_LIBAGENT=true to force
    // JS-only / OTEL-only behavior.
    const disableNative = (process.env.APPDYNAMICS_DISABLE_LIBAGENT === 'true');

    // If the user requested to disable the native lib, set an env var the
    // agent may inspect (best-effort) and avoid requiring the package's
    // heavy initialization that triggers the native addon. We'll still try
    // to require the agent but guard any failures so the app keeps running.
    if (disableNative) {
      process.env.APPDYNAMICS_AGENT_DISABLE_NATIVE = 'true';
    }

    // Lazy require the agent so installs without appdynamics still work if not installed
    let appd;
    try {
      appd = require('appdynamics');
    } catch (e) {
      // If require fails (for example native addon init error), log and
      // continue without crashing the application. The rest of the app can
      // continue and we expose that AppDynamics did not start.
      console.warn('AppDynamics package require failed:', e && e.message || e);
      appd = null;
    }

    // Minimal recommended config; users should set controller info via env vars
    // Build profile config using env vars the agent expects
    const config = {
      controllerHostName: process.env.APPDYNAMICS_CONTROLLER_HOST_NAME || process.env.APPDYNAMICS_CONTROLLER_HOST || 'localhost',
      controllerPort: process.env.APPDYNAMICS_CONTROLLER_PORT ? Number(process.env.APPDYNAMICS_CONTROLLER_PORT) : 8090,
      controllerSslEnabled: process.env.APPDYNAMICS_CONTROLLER_SSL_ENABLED === 'true' || process.env.APPDYNAMICS_CONTROLLER_SSL === 'true',
      accountName: process.env.APPDYNAMICS_AGENT_ACCOUNT_NAME || process.env.APPDYNAMICS_AGENT_ACCOUNT || undefined,
      accountAccessKey: process.env.APPDYNAMICS_AGENT_ACCOUNT_ACCESS_KEY || undefined,
      applicationName: process.env.APPDYNAMICS_AGENT_APPLICATION_NAME || process.env.APPDYNAMICS_APP_NAME || 'todo-app',
      tierName: process.env.APPDYNAMICS_AGENT_TIER_NAME || process.env.APPDYNAMICS_TIER_NAME || process.env.HOSTNAME || 'todo-tier',
      nodeName: process.env.APPDYNAMICS_AGENT_NODE_NAME || process.env.APPDYNAMICS_NODE_NAME || require('os').hostname() + ':' + process.pid,
      // Debug/logging options
      debug: (process.env.APPDYNAMICS_AGENT_DEBUG === 'true' || process.env.APPDYNAMICS_DEBUG === 'true'),
      logging: {
        // If set to 'console' will print a debug message with log file path or skip file creation
        logfiles: process.env.APPDYNAMICS_LOGGER_OUTPUT_TYPE === 'console' ? [{ outputType: 'console' }] : undefined
      }
    };

    // If required fields are missing, warn but still attempt to start the agent.
    if (!config.account || !config.accessKey) {
      console.warn('AppDynamics config missing account or accessKey. Agent will attempt to start but may not register.');
    }

    // If APPDYNAMICS_MODE=dual, signal the agent to run in dual (AppD + OTEL) mode
    if ((process.env.APPDYNAMICS_MODE || '').toLowerCase() === 'dual') {
      config.agent_deployment_mode = 'dual';
      // allow configuring OTLP endpoint via env
      config.openTelemetry = config.openTelemetry || {};
      config.openTelemetry.enabled = true;
      config.openTelemetry.collectorEndpoint = process.env.OTEL_EXPORTER_OTLP_ENDPOINT || process.env.OTEL_COLLECTOR_ENDPOINT || 'http://localhost:4318';
    }

    if (appd && typeof appd.profile === 'function') {
      try {
        appd.profile(config);
        console.log('AppDynamics agent initialized in', mode, 'mode');
      } catch (e) {
        console.warn('AppDynamics agent/profile failed to start:', e && e.message || e);
      }
    } else {
      console.warn('AppDynamics agent not started (package missing or disabled). Running without native libagent.');
    }
  } catch (err) {
    console.warn('Failed to load/initialize AppDynamics agent (outer):', err && err.message || err);
    // Keep running without AppDynamics if package isn't installed or init fails
  }
} else {
  // AppDynamics disabled - no-op
  // Helpful for other modules to check for dual mode
  process.env.APPDYNAMICS_DUAL_MODE = 'false';
  console.log('AppDynamics is disabled (APPDYNAMICS_MODE set to', mode + ')');
}
