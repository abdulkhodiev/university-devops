const express = require("express");
const client = require("prom-client");

const app = express();
const PORT = process.env.PORT || 3000;

// Create a Registry to register metrics
const register = new client.Registry();

// Add default metrics (CPU, memory, event loop lag, etc.)
client.collectDefaultMetrics({ register });

// Custom metric: total HTTP requests
const httpRequestsTotal = new client.Counter({
    name: "http_requests_total",
    help: "Total number of HTTP requests",
    labelNames: ["method", "route", "status_code"],
});

register.registerMetric(httpRequestsTotal);

// Custom metric: app uptime
const uptimeGauge = new client.Gauge({
    name: "app_uptime_seconds",
    help: "Application uptime in seconds",
});

register.registerMetric(uptimeGauge);

setInterval(() => {
    uptimeGauge.set(process.uptime());
}, 5000);

// Root endpoint
app.get("/", (req, res) => {
    httpRequestsTotal.inc({ method: req.method, route: "/", status_code: 200 });
    res.json({
        message: "Hello from Node.js DevOps App 🚀",
        timestamp: new Date().toISOString(),
    });
});

// Metrics endpoint
app.get("/metrics", async (req, res) => {
    res.set("Content-Type", register.contentType);
    res.end(await register.metrics());
});

// Health check endpoint
app.get("/health", (req, res) => {
    httpRequestsTotal.inc({
        method: req.method,
        route: "/health",
        status_code: 200,
    });
    res.send("OK");
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
