import mongoose from "mongoose";
import dotenv from "dotenv";
import Log from "../models/log.model.js";

dotenv.config();

const MONGO_URI = process.env.MONGO_URI;

const trunkChannelMap = {
  NT: "trunk_1",
  "WTG100-1-RST1": "trunk_2",
  "GXW-1-DC": "trunk_2",
};

const trunkPjsipMap = {
  NT: "trunk_1",
  "WTG100-1-RST1": "trunk_2",
  "GXW-1-DC": "trunk_2",
};

const seed = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB");

    await Log.deleteMany();

    const logs = [];

    const outboundSrcs = ["9221", "7001", "9414"];
    const externalSrcs = ["6530"];
    const outboundDsts = ["022038652", "0814234222", "022038221", "095109"];
    const externalDsts = ["8221", "8222", "08221", "08222", "2203"];
    const dispositions = ["ANSWERED", "FAILED", "NO ANSWER", "BUSY"];
    const dstTrunkNames = ["NT", "WTG100-1-RST1"];

    const callerNameMap = {
      9221: "025539222",
      7001: "Test1 NTPLC",
      9414: "025539241",
      6530: "",
    };
    const dcontextMap = {
      NT: "outbound-route-1",
      "WTG100-1-RST1": "outbound-route-3",
      "GXW-1-DC": "outbound-route-3",
    };

    const weightedRandom = (items, weights) => {
      const r = Math.random();
      let cumulative = 0;
      for (let i = 0; i < items.length; i++) {
        cumulative += weights[i];
        if (r < cumulative) return items[i];
      }
      return items[items.length - 1];
    };

    // ✅ สุ่ม hour ตาม weight — เช้า/บ่ายมากกว่ากลางคืน
    const hourWeights = [
      0.002,
      0.001,
      0.001,
      0.001,
      0.001,
      0.002, // 00-05 กลางคืน
      0.01,
      0.03,
      0.08,
      0.085,
      0.085,
      0.08, // 06-11 เช้า busy
      0.04,
      0.075,
      0.08,
      0.08,
      0.075,
      0.07, // 12-17 บ่าย busy
      0.04,
      0.03,
      0.02,
      0.015,
      0.01,
      0.005, // 18-23 เย็น-ดึก
    ];

    const pickHour = () =>
      weightedRandom(
        Array.from({ length: 24 }, (_, i) => i),
        hourWeights,
      );

    // ✅ disposition weight แยกวันธรรมดา vs วันหยุด
    const getDispositionWeights = (dayOfWeek) => {
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
      return isWeekend
        ? [0.35, 0.4, 0.2, 0.05] // วันหยุด: answered น้อยลง
        : [0.55, 0.25, 0.15, 0.05]; // วันธรรมดา: answered มาก
    };

    // ✅ จำนวน call ต่อวัน
    const getCallsPerDay = (dayOfWeek) => {
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
      return isWeekend
        ? Math.floor(Math.random() * 20) + 10 // 10-30 calls
        : Math.floor(Math.random() * 50) + 60; // 60-110 calls
    };

    let channelHex = 0x116b;
    let uniqueSeq = 6926;
    let acctId = 2618;

    const now = new Date();

    // ✅ วนทีละวัน 7 วันย้อนหลัง (วันนี้ = offset 0)
    for (let dayOffset = 6; dayOffset >= 0; dayOffset--) {
      const dayStart = new Date(now);
      dayStart.setDate(now.getDate() - dayOffset);
      dayStart.setHours(0, 0, 0, 0);

      const dayOfWeek = dayStart.getDay();
      const callsToday = getCallsPerDay(dayOfWeek);
      const dispositionWeights = getDispositionWeights(dayOfWeek);

      for (let i = 0; i < callsToday; i++) {
        const hour = pickHour();
        const minute = Math.floor(Math.random() * 60);
        const second = Math.floor(Math.random() * 60);

        const start = new Date(dayStart);
        start.setHours(hour, minute, second, 0);

        // ไม่ให้ข้อมูลเกินเวลาปัจจุบัน
        if (start > now) continue;

        const isExternal = Math.random() < 0.3;
        const userfield = isExternal ? "External" : "Outbound";

        const src = isExternal
          ? externalSrcs[Math.floor(Math.random() * externalSrcs.length)]
          : outboundSrcs[Math.floor(Math.random() * outboundSrcs.length)];

        const dst = isExternal
          ? externalDsts[Math.floor(Math.random() * externalDsts.length)]
          : outboundDsts[Math.floor(Math.random() * outboundDsts.length)];

        const dst_trunk_name =
          dstTrunkNames[Math.floor(Math.random() * dstTrunkNames.length)];
        const src_trunk_name = isExternal ? "GXW-1-DC" : "";
        const dstchannel_ext = trunkChannelMap[dst_trunk_name];
        const pjsipDstTrunk = trunkPjsipMap[dst_trunk_name];
        const dcontext = dcontextMap[dst_trunk_name];

        const srcChannelName = isExternal ? "trunk_3" : src;
        const chHex1 = channelHex.toString(16).padStart(8, "0");
        const chHex2 = (channelHex + 1).toString(16).padStart(8, "0");
        channelHex += 2;

        const channel = `PJSIP/${srcChannelName}-${chHex1}`;
        const dstchannel = `PJSIP/${pjsipDstTrunk}-${chHex2}`;

        const clidPatterns = [
          `"" <025539000>`,
          `"${src}" <025539${src.slice(-3)}>`,
        ];
        const clid = isExternal
          ? `"(null)" <025539000>`
          : clidPatterns[Math.floor(Math.random() * 2)];

        const caller_name = callerNameMap[src] ?? "";
        const disposition = weightedRandom(dispositions, dispositionWeights);
        const unixTs = Math.floor(start.getTime() / 1000);

        let duration = 0;
        let billsec = 0;
        let answer = null;
        let dstanswer = undefined;

        if (disposition === "ANSWERED") {
          duration = Math.floor(Math.random() * 300) + 5;
          billsec = Math.floor(duration * (0.7 + Math.random() * 0.3));
          const answerDelay = Math.floor(Math.random() * 10) + 1;
          answer = new Date(start.getTime() + answerDelay * 1000);
          dstanswer = dst;
        } else if (disposition === "NO ANSWER") {
          duration = Math.floor(Math.random() * 30) + 5;
          billsec = 0;
          const answerDelay = Math.floor(Math.random() * duration * 1000);
          answer = new Date(start.getTime() + answerDelay);
        }

        const end = new Date(start.getTime() + duration * 1000);
        const microPart = Math.floor(Math.random() * 1000000)
          .toString()
          .padStart(6, "0");
        const sessionSuffix = caller_name || src;

        logs.push({
          AcctId: String(acctId++),
          src,
          dst,
          dcontext,
          clid,
          channel,
          dstchannel,
          lastapp: "Dial",
          lastdata: `PJSIP/${dst}@${pjsipDstTrunk},,b(callee-handler^s^1)`,
          start,
          ...(answer ? { answer } : {}),
          end,
          duration,
          billsec,
          disposition,
          amaflags: "DOCUMENTATION",
          uniqueid: `${unixTs}.${uniqueSeq}`,
          userfield,
          channel_ext: isExternal ? "trunk_3" : src,
          dstchannel_ext,
          service: "s",
          caller_name,
          ...(dstanswer !== undefined ? { dstanswer } : {}),
          pbx_ip: "172.24.6.154",
          received_at: start,
          session: `${unixTs}${microPart}-${sessionSuffix}`,
          action_owner: src,
          action_type: "DIAL",
          src_trunk_name,
          dst_trunk_name,
          new_src: src,
          reason: "",
          sn: "347030F214",
        });

        uniqueSeq += 3;
      }
    }

    await Log.insertMany(logs);
    console.log(`Seed completed 🚀 — inserted ${logs.length} records`);
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seed();
