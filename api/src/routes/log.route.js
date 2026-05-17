import express from "express";
import {
  getLogs,
  createLog,
  getLogById,
  bulkCreateLogs,
  getStatsSummary,
  getStatsDisposition,
  getStatsTrunk,
  getTrunkMonitoring,
  getStatsHourly,
  getDurationDistribution,
  getStatsPeakTrafficHours,
} from "../controllers/log.controller.js";

const router = express.Router();

router.get("/", getLogs);
router.get("/:id", getLogById);

router.get("/stats/summary", getStatsSummary);
router.get("/stats/disposition", getStatsDisposition);
router.get("/stats/trunk", getStatsTrunk);
router.get("/stats/monitor/trunk", getTrunkMonitoring);
router.get("/stats/hourly", getStatsHourly);
router.get("/stats/duration-distribution", getDurationDistribution);
router.get("/stats/peak-traffic-hours", getStatsPeakTrafficHours);

router.post("/", createLog);
router.post("/bulk", bulkCreateLogs);

export default router;
