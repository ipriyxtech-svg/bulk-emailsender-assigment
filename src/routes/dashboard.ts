import { Hono } from "hono";
import { requireAuth } from "../middleware/auth";
import { logService } from "../services/logService";
import { batchService } from "../services/batchService";
import { schedulerService } from "../services/schedulerService";

const app = new Hono();

// Dashboard stats endpoint
app.get("/dashboard/stats", (c) => {
  const user = requireAuth(c);
  try {
    const logs = logService.getLogs();
    const stats = logService.getStats();
    const batchStatus = batchService.getBatchStatus();
    const scheduledJobs = schedulerService.getScheduledJobs();
    const userConfigs = require("../services/userDatabase").userDatabase.getUserSMTPConfigs(user.id);

    return c.json({
      success: true,
      stats: {
        totalSent: stats.sent || 0,
        totalFailed: stats.failed || 0,
        successRate: stats.sent > 0
          ? `${Math.round((stats.sent / (stats.sent + stats.failed)) * 100)}%`
          : "—",
        activeConfigs: userConfigs.length,
        scheduledJobsCount: scheduledJobs.filter((j: any) => j.status === "scheduled").length,
        isRunning: batchStatus.isRunning,
      }
    });
  } catch (err: any) {
    return c.json({
      success: true,
      stats: { totalSent: 0, totalFailed: 0, successRate: "—", activeConfigs: 0, scheduledJobsCount: 0, isRunning: false }
    });
  }
});

// Dashboard scheduled jobs (alias for /scheduled-jobs)
app.get("/dashboard/scheduled-jobs", (c) => {
  requireAuth(c);
  try {
    const jobs = schedulerService.getScheduledJobs();
    return c.json({ success: true, jobs });
  } catch (err) {
    return c.json({ success: true, jobs: [] });
  }
});

// Send status alias
app.get("/send/status", (c) => {
  requireAuth(c);
  try {
    const status = batchService.getBatchStatus();
    return c.json({ success: true, status });
  } catch (err) {
    return c.json({ success: true, status: { isRunning: false } });
  }
});

// Report logs alias
app.get("/report/logs", (c) => {
  requireAuth(c);
  try {
    const logs = logService.getLogs();
    const stats = logService.getStats();
    return c.json({ success: true, logs, stats });
  } catch (err) {
    return c.json({ success: true, logs: [], stats: {} });
  }
});

// Simple in-memory cache for dashboard state
let dashboardState = {
  lastBatchCheck: 0,
  lastScheduledCheck: 0,
  hasBatchJobs: false,
  hasScheduledJobs: false,
  cacheValidFor: 5000, // Cache valid for 5 seconds
};

// NEW: Lightweight endpoint to check if polling is needed
app.get("/dashboard/poll-status", (c) => {
  const user = requireAuth(c);

  try {
    const now = Date.now();
    let hasActiveBatch = false;
    let hasScheduledJobs = false;
    let hasRunningScheduledJobs = false;

    // Use cached values if recent enough
    if (now - dashboardState.lastBatchCheck < dashboardState.cacheValidFor) {
      hasActiveBatch = dashboardState.hasBatchJobs;
    } else {
      // Check batch status (only import when needed)
      try {
        const { batchService } = require("../services/batchService");
        const batchStatus = batchService.getBatchStatus();
        hasActiveBatch = batchStatus.isRunning;
        dashboardState.hasBatchJobs = hasActiveBatch;
        dashboardState.lastBatchCheck = now;
      } catch (error: any) {
        console.warn("Batch service not available:", error.message);
        hasActiveBatch = false;
      }
    }

    // Use cached values if recent enough
    if (
      now - dashboardState.lastScheduledCheck <
      dashboardState.cacheValidFor
    ) {
      hasScheduledJobs = dashboardState.hasScheduledJobs;
    } else {
      // Check scheduled jobs (only import when needed)
      try {
        const { schedulerService } = require("../services/schedulerService");
        const scheduledJobs = schedulerService.getScheduledJobs();
        hasScheduledJobs = scheduledJobs && scheduledJobs.length > 0;
        hasRunningScheduledJobs =
          scheduledJobs &&
          scheduledJobs.some((job: any) => job.status === "running");
        dashboardState.hasScheduledJobs = hasScheduledJobs;
        dashboardState.lastScheduledCheck = now;
      } catch (error: any) {
        console.warn("Scheduler service not available:", error.message);
        hasScheduledJobs = false;
      }
    }

    // Determine if polling is needed and at what interval
    let pollNeeded = false;
    let pollInterval = 30000; // Default 30 seconds (slow polling)

    if (hasActiveBatch) {
      pollNeeded = true;
      pollInterval = 3000; // Fast polling for active batch jobs (3 seconds)
    } else if (hasRunningScheduledJobs) {
      pollNeeded = true;
      pollInterval = 10000; // Medium polling for running scheduled jobs (10 seconds)
    } else if (hasScheduledJobs) {
      pollNeeded = true;
      pollInterval = 30000; // Slow polling for pending scheduled jobs (30 seconds)
    }

    return c.json({
      success: true,
      data: {
        pollNeeded,
        pollInterval,
        hasActiveBatch,
        hasScheduledJobs,
        hasRunningScheduledJobs,
        activeBatchCount: hasActiveBatch ? 1 : 0,
        scheduledJobCount: hasScheduledJobs ? 1 : 0, // Simplified count
        lastUpdated: new Date().toISOString(),
        cached: true,
      },
    });
  } catch (error) {
    console.error("Poll status error:", error);
    return c.json({
      success: true,
      data: {
        pollNeeded: false,
        pollInterval: 30000,
        hasActiveBatch: false,
        hasScheduledJobs: false,
        hasRunningScheduledJobs: false,
        activeBatchCount: 0,
        scheduledJobCount: 0,
        lastUpdated: new Date().toISOString(),
        error: "Service unavailable",
      },
    });
  }
});

// NEW: Optimized dashboard data endpoint (only called when needed)
app.get("/dashboard/data", (c) => {
  const user = requireAuth(c);

  try {
    let batchStatus = null;
    let scheduledJobs = null;

    // Only fetch batch data if we know there are active jobs
    if (dashboardState.hasBatchJobs) {
      try {
        const { batchService } = require("../services/batchService");
        batchStatus = batchService.getBatchStatus();
      } catch (error: any) {
        console.warn("Batch service unavailable:", error.message);
      }
    }

    // Only fetch scheduled jobs if we know there are any
    if (dashboardState.hasScheduledJobs) {
      try {
        const { schedulerService } = require("../services/schedulerService");
        const allJobs = schedulerService.getScheduledJobs();
        // Filter to only return relevant ones and limit to 5
        scheduledJobs = allJobs
          .filter(
            (job: any) => job.status === "scheduled" || job.status === "running"
          )
          .slice(0, 5);
      } catch (error: any) {
        console.warn("Scheduler service unavailable:", error.message);
      }
    }

    return c.json({
      success: true,
      data: {
        batch: batchStatus,
        scheduledJobs: scheduledJobs || [],
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("Dashboard data error:", error);
    return c.json(
      {
        success: false,
        message: "Failed to fetch dashboard data",
        data: {
          batch: null,
          scheduledJobs: [],
          timestamp: new Date().toISOString(),
        },
      },
      500
    );
  }
});

export default app;
