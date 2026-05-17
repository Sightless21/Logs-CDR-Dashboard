import type { CDRRecord, TrunkStats, CallStats } from './types';

// Seeded random for consistent SSR/client values
function seededRandom(seed: number) {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

// Generate realistic CDR data with deterministic seed
export function generateMockCDRData(count: number = 100): CDRRecord[] {
  const dispositions: CDRRecord['disposition'][] = ['ANSWERED', 'NO ANSWER', 'BUSY', 'FAILED'];
  const userfields: CDRRecord['userfield'][] = ['Outbound', 'External', 'Internal'];
  const trunks = ['NT', 'GXW-1-DC', 'WTG100-1-RST1', 'SIP-Trunk-2', 'PSTN-GW'];
  const extensions = ['6530', '7001', '8001', '8004', '9221', '9414', '7002', '8005'];
  const callerNames = ['Test1 NTPLC', '025539222', '025539241', '', '(null)', 'John Doe', 'Sales Dept'];
  
  const records: CDRRecord[] = [];
  // Use a fixed base time instead of Date.now()
  const baseTime = new Date('2026-05-03T12:00:00Z').getTime();
  
  for (let i = 0; i < count; i++) {
    const seed = i + 1;
    const r1 = seededRandom(seed);
    const r2 = seededRandom(seed * 2);
    const r3 = seededRandom(seed * 3);
    const r4 = seededRandom(seed * 4);
    const r5 = seededRandom(seed * 5);
    const r6 = seededRandom(seed * 6);
    const r7 = seededRandom(seed * 7);
    const r8 = seededRandom(seed * 8);
    const r9 = seededRandom(seed * 9);
    const r10 = seededRandom(seed * 10);
    
    const disposition = dispositions[Math.floor(r1 * dispositions.length)];
    const startTime = new Date(baseTime - r2 * 24 * 60 * 60 * 1000);
    const duration = disposition === 'ANSWERED' 
      ? Math.floor(r3 * 600) + 10 
      : Math.floor(r3 * 30);
    const billsec = disposition === 'ANSWERED' 
      ? Math.floor(duration * (0.7 + r4 * 0.3)) 
      : 0;
    const endTime = new Date(startTime.getTime() + duration * 1000);
    const answerTime = disposition === 'ANSWERED' 
      ? new Date(startTime.getTime() + r5 * 10000) 
      : null;

    const ext = extensions[Math.floor(r6 * extensions.length)];
    const dst = r7 > 0.5 
      ? `0${Math.floor(r8 * 900000000 + 100000000)}` 
      : `${Math.floor(r8 * 9000 + 1000)}`;

    const hexStr1 = Math.floor(r9 * 0xffffffff).toString(16).padStart(8, '0');
    const hexStr2 = Math.floor(r10 * 0xffffffff).toString(16).padStart(8, '0');

    records.push({
      _id: `cdr-${i}-${seed.toString(36)}`,
      AcctId: String(2600 + i),
      src: ext,
      dst,
      dcontext: `outbound-route-${Math.floor(r1 * 5) + 1}`,
      clid: `"" <025539000>`,
      channel: `PJSIP/${ext}-${hexStr1}`,
      dstchannel: `PJSIP/trunk_1-${hexStr2}`,
      lastapp: 'Dial',
      lastdata: `PJSIP/${dst}@trunk_1,,b(callee-handler^s^1)`,
      start: formatDateTime(startTime),
      answer: answerTime ? formatDateTime(answerTime) : '',
      end: formatDateTime(endTime),
      duration,
      billsec,
      disposition,
      amaflags: 'DOCUMENTATION',
      uniqueid: `1714737600.${1000 + i}`,
      userfield: userfields[Math.floor(r2 * userfields.length)],
      channel_ext: ext,
      dstchannel_ext: 'trunk_1',
      service: 's',
      caller_name: callerNames[Math.floor(r3 * callerNames.length)],
      dstanswer: disposition === 'ANSWERED' ? dst : undefined,
      pbx_ip: '172.24.6.154',
      received_at: startTime.toISOString(),
      session: `session-${i}-${ext}`,
      action_owner: ext,
      action_type: 'DIAL',
      src_trunk_name: r4 > 0.7 ? trunks[Math.floor(r5 * trunks.length)] : '',
      dst_trunk_name: trunks[Math.floor(r6 * trunks.length)],
      new_src: ext,
      reason: '',
      sn: '347030F214',
      createdAt: startTime.toISOString(),
      updatedAt: startTime.toISOString(),
    });
  }

  return records.sort((a, b) => new Date(b.start).getTime() - new Date(a.start).getTime());
}

function formatDateTime(date: Date): string {
  return date.toISOString().replace('T', ' ').substring(0, 19);
}

export function calculateStats(records: CDRRecord[]): CallStats {
  const total = records.length;
  const answered = records.filter(r => r.disposition === 'ANSWERED').length;
  const failed = records.filter(r => r.disposition === 'FAILED').length;
  const busy = records.filter(r => r.disposition === 'BUSY').length;
  const noAnswer = records.filter(r => r.disposition === 'NO ANSWER').length;
  
  const totalBillsec = records.reduce((sum, r) => sum + (r.billsec || 0), 0);
  const answeredCalls = records.filter(r => r.disposition === 'ANSWERED');
  const avgDuration = answeredCalls.length > 0 
    ? Math.round(totalBillsec / answeredCalls.length) 
    : 0;

  return {
    totalCalls: total,
    answered,
    failed,
    busy,
    noAnswer,
    asr: total > 0 ? Math.round((answered / total) * 100) : 0,
    avgDuration,
    totalMinutes: Math.round(totalBillsec / 60),
  };
}

export function calculateTrunkStats(records: CDRRecord[]): TrunkStats[] {
  const trunkMap = new Map<string, CDRRecord[]>();
  
  records.forEach(record => {
    const trunk = record.dst_trunk_name || 'Unknown';
    if (!trunkMap.has(trunk)) {
      trunkMap.set(trunk, []);
    }
    trunkMap.get(trunk)!.push(record);
  });

  return Array.from(trunkMap.entries()).map(([name, trunkRecords]) => {
    const stats = calculateStats(trunkRecords);
    return {
      name,
      totalCalls: stats.totalCalls,
      answered: stats.answered,
      failed: stats.failed,
      busy: stats.busy,
      noAnswer: stats.noAnswer,
      asr: stats.asr,
      avgDuration: stats.avgDuration,
    };
  }).sort((a, b) => b.totalCalls - a.totalCalls);
}

export function getHourlyCallVolume(records: CDRRecord[]): { hour: string; calls: number; answered: number }[] {
  const hourMap = new Map<number, { calls: number; answered: number }>();
  
  for (let i = 0; i < 24; i++) {
    hourMap.set(i, { calls: 0, answered: 0 });
  }

  records.forEach(record => {
    const hour = new Date(record.start.replace(' ', 'T')).getHours();
    const current = hourMap.get(hour)!;
    current.calls++;
    if (record.disposition === 'ANSWERED') {
      current.answered++;
    }
  });

  return Array.from(hourMap.entries()).map(([hour, data]) => ({
    hour: `${hour.toString().padStart(2, '0')}:00`,
    calls: data.calls,
    answered: data.answered,
  }));
}

export function getDispositionData(records: CDRRecord[]): { name: string; value: number; fill: string }[] {
  const stats = calculateStats(records);
  return [
    { name: 'Answered', value: stats.answered, fill: 'var(--color-success)' },
    { name: 'No Answer', value: stats.noAnswer, fill: 'var(--color-warning)' },
    { name: 'Busy', value: stats.busy, fill: 'var(--color-info)' },
    { name: 'Failed', value: stats.failed, fill: 'var(--color-destructive)' },
  ];
}

// Pre-generate mock data with deterministic values
export const mockCDRData = generateMockCDRData(200);
