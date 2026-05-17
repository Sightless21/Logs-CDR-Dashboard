export const parseDate = (value) => {
  if (!value) return undefined;
  if (value instanceof Date) return value;
  const date = new Date(String(value).replace(" ", "T"));
  return isNaN(date.getTime()) ? undefined : date;
};

export const buildLogFilter = (query) => {
  const {
    src,
    dst,
    disposition,
    channel_ext,
    dstchannel_ext,
    userfield,
    action_owner,
    dst_trunk_name,
    caller_name,
    from,
    to,
    search,
  } = query;

  const filter = {};

  if (src) filter.src = src;
  if (dst) filter.dst = dst;
  if (disposition) filter.disposition = disposition;
  if (channel_ext) filter.channel_ext = channel_ext;
  if (dstchannel_ext) filter.dstchannel_ext = dstchannel_ext;
  if (userfield) filter.userfield = userfield;
  if (action_owner) filter.action_owner = action_owner;
  if (dst_trunk_name) filter.dst_trunk_name = dst_trunk_name;
  if (caller_name) filter.caller_name = caller_name;

  if (search) {
    const regex = { $regex: search, $options: "i" };
    filter.$or = [
      { src: regex },
      { dst: regex },
      { caller_name: regex },
      { uniqueid: regex },
    ];
  }

  const fromDate = parseDate(from);
  const toDate = parseDate(to);
  const toDateEndOfDay = toDate
    ? new Date(toDate.setHours(23, 59, 59, 999))
    : undefined;

  if (fromDate || toDateEndOfDay) {
    filter.start = {};
    if (fromDate) filter.start.$gte = fromDate;
    if (toDateEndOfDay) filter.start.$lte = toDateEndOfDay;
  }

  return filter;
};

export const normalizeNull = (val) => (!val || val === "(null)" ? "" : val);
