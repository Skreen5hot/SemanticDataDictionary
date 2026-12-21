// Task J (V-S9 reproducibility): a preload that moves the clock of this process (and, through NODE_OPTIONS, of every
// child node process, the SDD CLI included) about 3.6 years ahead: Date, Date.now() and new Date() with no argument;
// and sets the time zone to Pacific/Kiritimati (UTC+14). Git Bash on Windows drops a TZ given on the command line, so
// the zone is set here, through process.env.TZ, which node honours when assigned and which children inherit.
// Written by the judge (Claude, an agent).
process.env.TZ = 'Pacific/Kiritimati';
const SKEW = Math.round(3.6 * 365.25 * 86400 * 1000);
const RealDate = Date;
class SkewDate extends RealDate {
  constructor(...a) { if (a.length === 0) super(RealDate.now() + SKEW); else super(...a); }
  static now() { return RealDate.now() + SKEW; }
}
SkewDate.parse = RealDate.parse; SkewDate.UTC = RealDate.UTC;
globalThis.Date = SkewDate;
