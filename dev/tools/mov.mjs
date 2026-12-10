// Shared by record-screens.mjs and make-sample-cut.mjs.
import { writeFileSync } from 'node:fs';

// MP4 without ffmpeg: the JPEG frames go into a QuickTime "Photo JPEG" movie (written
// here, each frame held for as many 1/30 s ticks as it stayed on screen), then macOS's
// built-in avconvert re-encodes it to H.264 MP4 at full size.
const box = (type, ...parts) => { const body = Buffer.concat(parts); const h = Buffer.alloc(8); h.writeUInt32BE(body.length + 8); h.write(type, 4, 'latin1'); return Buffer.concat([h, body]); };
const u32 = (...v) => { const b = Buffer.alloc(4 * v.length); v.forEach((x, i) => b.writeUInt32BE(x >>> 0, i * 4)); return b; };
const u16 = (...v) => { const b = Buffer.alloc(2 * v.length); v.forEach((x, i) => b.writeUInt16BE(x & 0xffff, i * 2)); return b; };
const matrix = u32(0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000);
export function writeMov(file, frames, w, h, scale = 30) {
  // frames: [{ data: Buffer (JPEG), ticks }]
  const total = frames.reduce((a, f) => a + f.ticks, 0);
  const ftyp = box('ftyp', Buffer.from('qt  '), u32(0x200), Buffer.from('qt  '));
  const mdatBody = Buffer.concat(frames.map((f) => f.data));
  const mdatStart = ftyp.length + 8;
  let off = mdatStart;
  const offsets = frames.map((f) => { const o = off; off += f.data.length; return o; });
  const name = Buffer.alloc(32); name.write('\u000aPhoto JPEG', 0, 'latin1');
  const jpeg = box('jpeg', Buffer.alloc(6), u16(1), u16(0, 0), Buffer.from('appl'), u32(0, 1023), u16(w, h), u32(72 << 16, 72 << 16, 0), u16(1), name, u16(24, 0xffff));
  const stbl = box('stbl',
    box('stsd', u32(0, 1), jpeg),
    box('stts', u32(0, frames.length), Buffer.concat(frames.map((f) => u32(1, f.ticks)))),
    box('stsc', u32(0, 1, 1, 1, 1)),
    box('stsz', u32(0, 0, frames.length), Buffer.concat(frames.map((f) => u32(f.data.length)))),
    box('stco', u32(0, frames.length), Buffer.concat(offsets.map((o) => u32(o)))));
  const dinf = box('dinf', box('dref', u32(0, 1), box('alis', u32(1))));
  const minf = box('minf', box('vmhd', u32(1), u16(0x40, 0x8000, 0x8000, 0x8000)), box('hdlr', u32(0), Buffer.from('dhlralisappl'), u32(0, 0), Buffer.from([0])), dinf, stbl);
  const mdia = box('mdia', box('mdhd', u32(0, 0, 0, scale, total), u16(0, 0)), box('hdlr', u32(0), Buffer.from('mhlrvideappl'), u32(0, 0), Buffer.from([0])), minf);
  const trak = box('trak', box('tkhd', u32(0xf, 0, 0, 1, 0, total, 0, 0), u16(0, 0, 0, 0), matrix, u32(w << 16, h << 16)), mdia);
  const moov = box('moov', box('mvhd', u32(0, 0, 0, scale, total, 0x10000), u16(0x100), Buffer.alloc(10), matrix, Buffer.alloc(24), u32(2)), trak);
  writeFileSync(file, Buffer.concat([ftyp, box('mdat', mdatBody), moov]));
}
