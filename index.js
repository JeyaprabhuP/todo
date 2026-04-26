// Load AppDynamics (if enabled) before any other modules so the agent can instrument startup
try {
  require('./src/config/appdynamics');
} catch (err) {
  // If the module doesn't exist or fails, continue without blocking the app
  console.warn('AppDynamics module failed to load or is not present:', err.message);
}

const express = require('express');
const cors = require('cors');
const todoRoutes = require('./src/routes/todoRoutes');
const appdCorrelation = require('./src/middleware/appdCorrelation');
const otelLogger = require('./src/middleware/otelLogger');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// AppDynamics correlation middleware (logs singularityheader if present)
app.use(appdCorrelation);

// OpenTelemetry middleware: starts a request span and attaches AppDynamics correlation IDs
app.use(otelLogger);

app.use('/api', todoRoutes);

app.get('/', (req, res) => res.send({status: 'ok', message: 'Todo API'}));

app.listen(PORT, () => {
  console.log(`Todo API listening on port ${PORT}`);
});
