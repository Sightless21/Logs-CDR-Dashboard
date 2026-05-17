/**
 * test-api.js
 *
 * วิธีรัน:
 *   node test-api.js
 */

const BASE_URL = "http://localhost:4000/api/logs";

const singleLog = {
  AcctId: "9999",
  src: "9221",
  dst: "022038652",
  dcontext: "outbound-route-1",
  clid: '"" <025539000>',
  channel: "PJSIP/9221-0000FFFF",
  dstchannel: "PJSIP/trunk_1-0000FFFE",
  lastapp: "Dial",
  lastdata: "PJSIP/022038652@trunk_1,,b(callee-handler^s^1)",
  start: "2026-05-17 10:00:00",
  answer: "2026-05-17 10:00:08",
  end: "2026-05-17 10:00:38",
  duration: 38,
  billsec: 30,
  disposition: "ANSWERED",
  amaflags: "DOCUMENTATION",
  uniqueid: `test-single-${Date.now()}`,
  userfield: "Outbound",
  channel_ext: "9221",
  dstchannel_ext: "trunk_1",
  service: "s",
  caller_name: "025539222",
  dstanswer: "022038652",
  pbx_ip: "172.24.6.154",
  received_at: new Date().toISOString(),
  session: `${Date.now()}-025539222`,
  action_owner: "9221",
  action_type: "DIAL",
  src_trunk_name: "",
  dst_trunk_name: "NT",
  new_src: "9221",
  reason: "",
  sn: "347030F214",
};

const ts = Date.now();

const bulkLogs = [
  {
    AcctId: "9001",
    src: "7001",
    dst: "0814234222",
    dcontext: "outbound-route-1",
    clid: '"" <025539000>',
    channel: "PJSIP/7001-000AA001",
    dstchannel: "PJSIP/trunk_1-000AA002",
    lastapp: "Dial",
    lastdata: "PJSIP/0814234222@trunk_1,,b(callee-handler^s^1)",
    start: "2026-05-17 09:00:00",
    answer: "2026-05-17 09:00:08",
    end: "2026-05-17 09:00:13",
    duration: 13,
    billsec: 5,
    disposition: "ANSWERED",
    amaflags: "DOCUMENTATION",
    uniqueid: `bulk-answered-${ts}`,
    userfield: "Outbound",
    channel_ext: "7001",
    dstchannel_ext: "trunk_1",
    service: "s",
    caller_name: "Test1 NTPLC",
    dstanswer: "0814234222",
    pbx_ip: "172.24.6.154",
    received_at: new Date().toISOString(),
    session: `${ts}-7001`,
    action_owner: "7001",
    action_type: "DIAL",
    src_trunk_name: "",
    dst_trunk_name: "NT",
    new_src: "7001",
    reason: "",
    sn: "347030F214",
  },

  {
    AcctId: "9002",
    src: "9414",
    dst: "95109",
    dcontext: "outbound-route-5",
    clid: '"" <025539000>',
    channel: "PJSIP/9414-000AA003",
    dstchannel: "PJSIP/trunk_1-000AA004",
    lastapp: "Dial",
    lastdata: "PJSIP/95109@trunk_1,,b(callee-handler^s^1)",
    start: "2026-05-17 09:01:00",
    end: "2026-05-17 09:01:00",
    duration: 0,
    billsec: 0,
    disposition: "FAILED",
    amaflags: "DOCUMENTATION",
    uniqueid: `bulk-failed-${ts}`,
    userfield: "Outbound",
    channel_ext: "9414",
    dstchannel_ext: "trunk_1",
    service: "s",
    caller_name: "025539241",
    pbx_ip: "172.24.6.154",
    received_at: new Date().toISOString(),
    session: `${ts}-9414`,
    action_owner: "9414",
    action_type: "DIAL",
    src_trunk_name: "",
    dst_trunk_name: "NT",
    new_src: "9414",
    reason: "",
    sn: "347030F214",
  },
  {
    AcctId: "9003",
    src: "7001",
    dst: "0814234222",
    dcontext: "outbound-route-1",
    clid: '"" <025539000>',
    channel: "PJSIP/7001-000AA005",
    dstchannel: "PJSIP/trunk_1-000AA006",
    lastapp: "Dial",
    lastdata: "PJSIP/0814234222@trunk_1,,b(callee-handler^s^1)",
    start: "2026-05-17 09:02:00",
    answer: "2026-05-17 09:02:07",
    end: "2026-05-17 09:02:07",
    duration: 7,
    billsec: 0,
    disposition: "NO ANSWER",
    amaflags: "DOCUMENTATION",
    uniqueid: `bulk-noanswer-${ts}`,
    userfield: "Outbound",
    channel_ext: "7001",
    dstchannel_ext: "trunk_1",
    service: "s",
    caller_name: "Test1 NTPLC",
    pbx_ip: "172.24.6.154",
    received_at: new Date().toISOString(),
    session: `${ts}-7001-na`,
    action_owner: "7001",
    action_type: "DIAL",
    src_trunk_name: "",
    dst_trunk_name: "NT",
    new_src: "7001",
    reason: "",
    sn: "347030F214",
  },
  {
    AcctId: "9004",
    src: "6530",
    dst: "8222",
    dcontext: "outbound-route-3",
    clid: '"(null)" <025539000>',
    channel: "PJSIP/trunk_3-000AA007",
    dstchannel: "PJSIP/trunk_2-000AA008",
    lastapp: "Dial",
    lastdata: "PJSIP/8222@trunk_2,,b(callee-handler^s^1)",
    start: "2026-05-17 09:03:00",
    end: "2026-05-17 09:03:00",
    duration: 0,
    billsec: 0,
    disposition: "FAILED",
    amaflags: "DOCUMENTATION",
    uniqueid: `bulk-null-caller-${ts}`,
    userfield: "External",
    channel_ext: "trunk_3",
    dstchannel_ext: "trunk_2",
    service: "s",
    caller_name: "(null)",
    pbx_ip: "172.24.6.154",
    received_at: new Date().toISOString(),
    session: `${ts}-6530`,
    action_owner: "6530",
    action_type: "DIAL",
    src_trunk_name: "GXW-1-DC",
    dst_trunk_name: "WTG100-1-RST1",
    new_src: "6530",
    reason: "",
    sn: "347030F214",
  },
  {
    AcctId: "9005",
    src: "6530",
    dst: "022038221",
    dcontext: "outbound-route-1",
    clid: '"" <025539000>',
    channel: "PJSIP/trunk_3-000AA009",
    dstchannel: "PJSIP/trunk_1-000AA00A",
    lastapp: "Dial",
    lastdata: "PJSIP/022038221@trunk_1,,b(callee-handler^s^1)",
    start: "2026-05-17 09:05:00",
    answer: "2026-05-17 09:05:06",
    end: "2026-05-17 09:07:35",
    duration: 155,
    billsec: 149,
    disposition: "ANSWERED",
    amaflags: "DOCUMENTATION",
    uniqueid: `bulk-empty-caller-${ts}`,
    userfield: "External",
    channel_ext: "trunk_3",
    dstchannel_ext: "trunk_1",
    service: "s",
    caller_name: "",
    dstanswer: "022038221",
    pbx_ip: "172.24.6.154",
    received_at: new Date().toISOString(),
    session: `${ts}-6530-ans`,
    action_owner: "6530",
    action_type: "DIAL",
    src_trunk_name: "GXW-1-DC",
    dst_trunk_name: "NT",
    new_src: "6530",
    reason: "",
    sn: "347030F214",
  },
];

async function post(url, body) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  return { status: res.status, data };
}

function log(label, result, expectStatus) {
  const ok = result.status === expectStatus;
  console.log(`\n${"─".repeat(55)}`);
  console.log(`${ok ? "✅" : "❌"} ${label}`);
  console.log(
    `   HTTP ${result.status} (expect ${expectStatus}) ${ok ? "PASS" : "FAIL"}`,
  );
  console.log(JSON.stringify(result.data, null, 2));
}

async function run() {
  console.log(`\n🚀  Testing: ${BASE_URL}\n`);

  const r1 = await post(BASE_URL, singleLog);
  log("POST /logs — single ANSWERED", r1, 201);

  const r2 = await post(BASE_URL, singleLog);
  log("POST /logs — duplicate uniqueid", r2, 409);

  const r3 = await post(`${BASE_URL}/bulk`, bulkLogs);
  log(
    'POST /logs/bulk — 5 records (ANSWERED/FAILED/NO ANSWER/(null)/"")',
    r3,
    201,
  );

  const r4 = await post(`${BASE_URL}/bulk`, bulkLogs);
  log("POST /logs/bulk — all duplicates", r4, 207);

  const r5 = await post(`${BASE_URL}/bulk`, { invalid: true });
  log("POST /logs/bulk — invalid payload (not array)", r5, 400);

  console.log(`\n${"─".repeat(55)}\n✅  Done\n`);
}

run().catch((err) => {
  console.error("\n❌  Network error — server running?", err.message);
});
