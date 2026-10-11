"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const http_1 = __importDefault(require("http"));
const os_1 = __importDefault(require("os"));
const cors_1 = __importDefault(require("cors"));
const medicines_1 = require("./routes/medicines");
const schedules_1 = require("./routes/schedules");
const inventory_1 = require("./routes/inventory");
const events_1 = require("./routes/events");
const simulation_1 = require("./routes/simulation");
const controlHub_1 = require("./realtime/controlHub");
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3001;
// Middleware
app.use((0, cors_1.default)({ origin: true, credentials: true }));
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
// Health check
app.get('/api/health', (_req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString(), service: 'Smart Tablet Feeder API' });
});
// Routes
app.use('/api/medicines', medicines_1.medicinesRouter);
app.use('/api/schedules', schedules_1.schedulesRouter);
app.use('/api/inventory', inventory_1.inventoryRouter);
app.use('/api/events', events_1.eventsRouter);
app.use('/api/simulation', simulation_1.simulationRouter);
app.get('/api/mobile/access', (_req, res) => {
    const addresses = Object.values(os_1.default.networkInterfaces()).flatMap((entries) => entries ?? [])
        .filter((entry) => entry.family === 'IPv4' && !entry.internal).map((entry) => entry.address);
    res.json({ address: addresses[0] ?? null });
});
// Global error handler
app.use((err, _req, res, _next) => {
    console.error('[ERROR]', err.message);
    res.status(500).json({ error: err.message || 'Internal server error' });
});
const server = http_1.default.createServer(app);
(0, controlHub_1.attachControlHub)(server);
server.listen(PORT, () => {
    console.log(`Smart Tablet Feeder API running on http://localhost:${PORT}`);
});
exports.default = app;
//# sourceMappingURL=server.js.map