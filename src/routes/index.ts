import { Hono } from "hono";

const app = new Hono();

// Home route - return API status and SvelteKit integration info
app.get("/", (c) => {
  return c.json({
    name: "Bulk Email Sender API",
    status: "running",
    version: "2.0.0",
    docs: "/health",
  });
});

export default app;
