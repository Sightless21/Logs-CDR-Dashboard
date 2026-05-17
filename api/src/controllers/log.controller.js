import Log from "../models/log.model.js";
import {
  buildLogFilter,
  parseDate,
  normalizeNull,
} from "../utils/buildLogFilter.js";
import { asrField } from "../utils/aggregation.js";

const ASR_THRESHOLDS = { HEALTHY: 80, DEGRADED: 50 };

const DURATION_RANGES = ["0-30s", "30-60s", "1-2m", "2-5m", "5-10m", "10m+"];

const DAY_MAP = {
  1: "Sun",
  2: "Mon",
  3: "Tue",
  4: "Wed",
  5: "Thu",
  6: "Fri",
  7: "Sat",
};

const deriveChannelType = (channel = "") => {
  if (channel.startsWith("PJSIP")) return "SIP";
  if (channel.startsWith("DAHDI")) return "PRI";
  if (channel.startsWith("IAX")) return "IAX";
  return "UNKNOWN";
};

const deriveTrunkStatus = (asr) => {
  if (asr >= ASR_THRESHOLDS.HEALTHY) return "healthy";
  if (asr >= ASR_THRESHOLDS.DEGRADED) return "degraded";
  return "critical";
};

const enrichTrunk = (trunk) => {
  const provider = trunk._id || trunk.sampleSrcTrunk || "Unknown";
  const channel = trunk.sampleDstChannel || trunk.sampleChannel || "";

  return {
    name: trunk._id,
    provider,
    type: deriveChannelType(channel),
    totalCalls: trunk.totalCalls,
    answered: trunk.answered,
    failed: trunk.failed,
    busy: trunk.busy,
    noAnswer: trunk.noAnswer,
    asr: trunk.asr,
    failureRate: trunk.failureRate,
    avgDuration: Number((trunk.avgDuration || 0).toFixed(2)),
    totalMinutes: Number(((trunk.totalBillsec || 0) / 60).toFixed(2)),
    lastActive: trunk.lastActive?.toISOString() ?? null,
    status: deriveTrunkStatus(trunk.asr),
  };
};

export const getLogs = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const filter = buildLogFilter(req.query);

    const pageNum = Math.max(Number(page) || 1, 1);
    const limitNum = Math.min(Math.max(Number(limit) || 20, 1), 1000);
    const skip = (pageNum - 1) * limitNum;

    const [data, total] = await Promise.all([
      Log.find(filter).sort({ start: -1 }).skip(skip).limit(limitNum).lean(),
      Log.countDocuments(filter),
    ]);

    res.json({
      data,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

export const getLogById = async (req, res) => {
  const { id } = req.params;
  try {
    const log = await Log.findById(id).lean();
    if (!log) {
      return res.status(404).json({ message: "Log not found" });
    }
    res.json(log);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

export const createLog = async (req, res) => {
  try {
    const payload = {
      ...req.body,
      caller_name: normalizeNull(req.body.caller_name),
      start: parseDate(req.body.start),
      answer: parseDate(req.body.answer),
      end: parseDate(req.body.end),
      received_at: parseDate(req.body.received_at),
    };

    const log = await Log.create(payload);
    res.status(201).json(log);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: "Duplicate uniqueid" });
    }
    res.status(400).json({ message: err.message });
  }
};

export const bulkCreateLogs = async (req, res) => {
  try {
    if (!Array.isArray(req.body)) {
      return res.status(400).json({ message: "Payload must be an array" });
    }

    const normalizedLogs = req.body.map((log) => ({
      ...log,
      caller_name: normalizeNull(log.caller_name),
      start: parseDate(log.start),
      answer: parseDate(log.answer),
      end: parseDate(log.end),
      received_at: parseDate(log.received_at),
    }));

    // FIX: was missing `const` — would throw ReferenceError in strict mode (ES modules)
    const result = await Log.insertMany(normalizedLogs, { ordered: false });

    res.status(201).json({ inserted: result.length, failed: 0 });
  } catch (err) {
    if (err.name === "MongoBulkWriteError" || err.name === "BulkWriteError") {
      return res.status(207).json({
        // FIX: was `?? result.length` — result may be unassigned when catch fires
        inserted: err.insertedDocs?.length ?? 0,
        failed: err.writeErrors?.length ?? 0,
        duplicates:
          err.writeErrors?.filter((e) => e.code === 11000).length ?? 0,
      });
    }
    res.status(500).json({ message: "Server error" });
  }
};

export const getStatsSummary = async (req, res) => {
  try {
    // startDate/endDate intentionally excluded — this endpoint always shows all-time totals
    const { startDate, endDate, ...restQuery } = req.query;
    const baseFilter = buildLogFilter(restQuery);

    const now = new Date();
    const todayStart = new Date(now.setHours(0, 0, 0, 0));
    const yesterdayStart = new Date(todayStart.getTime() - 24 * 60 * 60 * 1000);

    // PERF FIX: was 3 separate DB round trips — now a single aggregate with $facet
    const [facetResult] = await Log.aggregate([
      { $match: baseFilter },
      {
        $facet: {
          summary: [
            {
              $group: {
                _id: null,
                totalCalls: { $sum: 1 },
                answered: {
                  $sum: {
                    $cond: [{ $eq: ["$disposition", "ANSWERED"] }, 1, 0],
                  },
                },
                failed: {
                  $sum: { $cond: [{ $eq: ["$disposition", "FAILED"] }, 1, 0] },
                },
                busy: {
                  $sum: { $cond: [{ $eq: ["$disposition", "BUSY"] }, 1, 0] },
                },
                noAnswer: {
                  $sum: {
                    $cond: [{ $eq: ["$disposition", "NO ANSWER"] }, 1, 0],
                  },
                },
                totalBillsec: { $sum: "$billsec" },
                avgDuration: { $avg: "$billsec" },
              },
            },
            {
              $project: {
                _id: 0,
                totalCalls: 1,
                answered: 1,
                failed: 1,
                busy: 1,
                noAnswer: 1,
                totalMinutes: {
                  $round: [{ $divide: ["$totalBillsec", 60] }, 2],
                },
                avgDuration: { $round: ["$avgDuration", 2] },
                asr: asrField("$answered", "$totalCalls"),
              },
            },
          ],
          todayCount: [
            { $match: { start: { $gte: todayStart } } },
            { $count: "n" },
          ],
          yesterdayCount: [
            { $match: { start: { $gte: yesterdayStart, $lt: todayStart } } },
            { $count: "n" },
          ],
        },
      },
    ]);

    const summaryData = facetResult.summary[0] ?? {};
    const todayStats = facetResult.todayCount[0]?.n ?? 0;
    const yesterdayStats = facetResult.yesterdayCount[0]?.n ?? 0;

    const trendRaw =
      yesterdayStats === 0
        ? 0
        : Math.round(((todayStats - yesterdayStats) / yesterdayStats) * 100);

    res.json({
      ...summaryData,
      trend: {
        value: Math.abs(trendRaw),
        isPositive: trendRaw >= 0,
      },
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

export const getStatsDisposition = async (req, res) => {
  try {
    const filter = buildLogFilter(req.query);

    const result = await Log.aggregate([
      { $match: filter },
      { $group: { _id: "$disposition", total: { $sum: 1 } } },
      { $project: { _id: 0, disposition: "$_id", total: 1 } },
      { $sort: { total: -1 } },
    ]);

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

export const getStatsTrunk = async (req, res) => {
  try {
    const filter = buildLogFilter(req.query);

    const result = await Log.aggregate([
      { $match: filter },
      {
        $group: {
          _id: "$dst_trunk_name",
          totalCalls: { $sum: 1 },
          answered: {
            $sum: { $cond: [{ $eq: ["$disposition", "ANSWERED"] }, 1, 0] },
          },
          failed: {
            $sum: { $cond: [{ $eq: ["$disposition", "FAILED"] }, 1, 0] },
          },
          avgBillsec: { $avg: "$billsec" },
        },
      },
      {
        $project: {
          _id: 0,
          trunk: "$_id",
          totalCalls: 1,
          answered: 1,
          failed: 1,
          avgBillsec: { $round: ["$avgBillsec", 2] },
          asr: asrField("$answered", "$totalCalls"),
        },
      },
      { $sort: { totalCalls: -1 } },
    ]);

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

export const getTrunkMonitoring = async (req, res) => {
  try {
    const filter = buildLogFilter(req.query);

    const result = await Log.aggregate([
      { $match: filter },
      {
        $group: {
          _id: "$dst_trunk_name",
          totalCalls: { $sum: 1 },
          answered: {
            $sum: { $cond: [{ $eq: ["$disposition", "ANSWERED"] }, 1, 0] },
          },
          failed: {
            $sum: { $cond: [{ $eq: ["$disposition", "FAILED"] }, 1, 0] },
          },
          busy: {
            $sum: { $cond: [{ $eq: ["$disposition", "BUSY"] }, 1, 0] },
          },
          noAnswer: {
            $sum: { $cond: [{ $eq: ["$disposition", "NO ANSWER"] }, 1, 0] },
          },
          avgDuration: { $avg: "$billsec" },
          totalBillsec: { $sum: "$billsec" },
          // IMPORTANT: start may be a string — convert before $max
          lastActive: {
            $max: {
              $cond: [
                { $eq: [{ $type: "$start" }, "date"] },
                "$start",
                {
                  $dateFromString: {
                    dateString: "$start",
                    format: "%Y-%m-%d %H:%M:%S",
                    timezone: "Asia/Bangkok",
                  },
                },
              ],
            },
          },
          sampleChannel: { $first: "$channel" },
          sampleDstChannel: { $first: "$dstchannel" },
          sampleSrcTrunk: { $first: "$src_trunk_name" },
        },
      },
      {
        $addFields: {
          asr: asrField("$answered", "$totalCalls"),
          failureRate: {
            $round: [
              {
                $multiply: [
                  {
                    $divide: [
                      "$failed",
                      {
                        $cond: [{ $eq: ["$totalCalls", 0] }, 1, "$totalCalls"],
                      },
                    ],
                  },
                  100,
                ],
              },
              2,
            ],
          },
        },
      },
      { $sort: { totalCalls: -1 } },
    ]);

    const enriched = result.map(enrichTrunk);

    const summary = {
      total: enriched.length,
      healthy: enriched.filter((t) => t.status === "healthy").length,
      degraded: enriched.filter((t) => t.status === "degraded").length,
      critical: enriched.filter((t) => t.status === "critical").length,
    };

    res.json({ data: enriched, summary });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

export const getStatsHourly = async (req, res) => {
  try {
    const filter = buildLogFilter(req.query);

    const result = await Log.aggregate([
      { $match: filter },
      {
        $group: {
          _id: {
            $hour: { date: { $toDate: "$start" }, timezone: "Asia/Bangkok" },
          },
          calls: { $sum: 1 },
          answered: {
            $sum: { $cond: [{ $eq: ["$disposition", "ANSWERED"] }, 1, 0] },
          },
        },
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          _id: 0,
          hour: {
            $concat: [
              {
                $cond: [
                  { $lt: ["$_id", 10] },
                  { $concat: ["0", { $toString: "$_id" }] },
                  { $toString: "$_id" },
                ],
              },
              ":00",
            ],
          },
          calls: 1,
          answered: 1,
        },
      },
    ]);

    const hourly = Array.from({ length: 24 }, (_, h) => {
      const label = `${String(h).padStart(2, "0")}:00`;
      const found = result.find((r) => r.hour === label);
      return {
        hour: label,
        calls: found?.calls ?? 0,
        answered: found?.answered ?? 0,
      };
    });

    res.json(hourly);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

export const getDurationDistribution = async (req, res) => {
  try {
    const filter = buildLogFilter(req.query);

    const result = await Log.aggregate([
      { $match: filter },
      {
        $addFields: {
          range: {
            $switch: {
              branches: [
                { case: { $lt: ["$billsec", 30] }, then: "0-30s" },
                { case: { $lt: ["$billsec", 60] }, then: "30-60s" },
                { case: { $lt: ["$billsec", 120] }, then: "1-2m" },
                { case: { $lt: ["$billsec", 300] }, then: "2-5m" },
                { case: { $lt: ["$billsec", 600] }, then: "5-10m" },
              ],
              default: "10m+",
            },
          },
        },
      },
      { $group: { _id: "$range", count: { $sum: 1 } } },
    ]);

    // PERF FIX: DURATION_RANGES is now a module-level constant
    const distribution = DURATION_RANGES.map((range) => {
      const found = result.find((r) => r._id === range);
      return { range, count: found?.count ?? 0 };
    });

    res.json(distribution);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

export const getStatsPeakTrafficHours = async (req, res) => {
  try {
    const filter = buildLogFilter(req.query);

    const result = await Log.aggregate([
      { $match: filter },
      {
        $group: {
          _id: {
            day: {
              $dayOfWeek: {
                date: { $toDate: "$start" },
                timezone: "Asia/Bangkok",
              },
            },
            hour: {
              $hour: { date: { $toDate: "$start" }, timezone: "Asia/Bangkok" },
            },
          },
          count: { $sum: 1 },
        },
      },
      {
        $project: { _id: 0, day: "$_id.day", hour: "$_id.hour", count: 1 },
      },
      { $sort: { day: 1, hour: 1 } },
    ]);

    const heatmapData = [];
    for (let dayNum = 1; dayNum <= 7; dayNum++) {
      const dayData = { day: DAY_MAP[dayNum] };
      for (let hour = 0; hour < 24; hour++) {
        const found = result.find((r) => r.day === dayNum && r.hour === hour);
        dayData[`h${hour}`] = found?.count ?? 0;
      }
      heatmapData.push(dayData);
    }

    res.json(heatmapData);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};
