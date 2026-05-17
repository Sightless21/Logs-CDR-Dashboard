import mongoose from "mongoose";

const logSchema = new mongoose.Schema(
  {
    AcctId: String,
    src: String,
    dst: String,
    dcontext: String,
    clid: String,
    channel: String,
    dstchannel: String,
    lastapp: String,
    lastdata: String,
    start: Date,
    answer: Date,
    end: Date,
    duration: {
      type: Number,
      default: 0,
    },
    billsec: {
      type: Number,
      default: 0,
    },
    disposition: String,
    amaflags: String,
    uniqueid: String,
    userfield: String,
    channel_ext: String,
    dstchannel_ext: String,
    service: String,
    caller_name: String,
    dstanswer: String,
    pbx_ip: String,
    received_at: Date,
    session: String,
    action_owner: String,
    action_type: String,
    src_trunk_name: String,
    dst_trunk_name: String,
    new_src: String,
    reason: String,
    sn: String,
  },
  {
    timestamps: true,
  },
);

logSchema.index({ start: -1 });
logSchema.index({ src: 1, start: -1 });
logSchema.index({ dst: 1, start: -1 });
logSchema.index({ disposition: 1, start: -1 });
logSchema.index({ dst_trunk_name: 1, start: -1 });
logSchema.index({ received_at: -1 });
logSchema.index({ uniqueid: 1 }, { unique: true });

export default mongoose.model("Log", logSchema);
