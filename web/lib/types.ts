export interface CDRRecord {
  _id: string;
  AcctId: string;
  src: string;
  dst: string;
  dcontext: string;
  clid: string;
  channel: string;
  dstchannel: string;
  lastapp: string;
  lastdata: string;
  start: string;
  answer?: string | null;
  end: string;
  duration: number;
  billsec: number;
  disposition: 'ANSWERED' | 'NO ANSWER' | 'BUSY' | 'FAILED';
  amaflags: string;
  uniqueid: string;
  userfield: 'Outbound' | 'External' | 'Internal';
  channel_ext: string;
  dstchannel_ext: string;
  service: string;
  caller_name: string;
  dstanswer?: string;
  pbx_ip: string;
  received_at: string;
  session: string;
  action_owner: string;
  action_type: string;
  src_trunk_name: string;
  dst_trunk_name: string;
  new_src: string;
  reason: string;
  sn: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface TrunkStats {
  name: string;
  totalCalls: number;
  answered: number;
  failed: number;
  busy: number;
  noAnswer: number;
  asr: number;
  avgDuration: number;
}

export interface CallStats {
  totalCalls: number;
  answered: number;
  failed: number;
  busy: number;
  noAnswer: number;
  asr: number;
  avgDuration: number;
  totalMinutes: number;
}
