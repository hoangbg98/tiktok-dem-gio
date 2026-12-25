// Toàn bộ luật cộng/trừ giờ. Không đụng mạng hay file nên test được độc lập.
export const GIO = 3600_000;

export function parseGio(s) {
  const m = /^\s*(\d{1,6}):([0-5]?\d):([0-5]?\d)\s*$/.exec(String(s));
  if (!m) throw new Error('Giờ phải có dạng GIỜ:PHÚT:GIÂY, ví dụ 2001:22:41');
  return (+m[1] * 3600 + +m[2] * 60 + +m[3]) * 1000;
}

const nameOf = (u) => u?.nickname || u?.displayId || 'Ai đó';
const idOf = (u) => String(u?.id || u?.displayId || '');

export class Engine {
  constructor(cfg, saved, { random = Math.random, now = Date.now, catalog = {} } = {}) {
    Object.assign(this, { cfg, random, now, catalog });
    this.byId = new Map();
    for (const q of cfg.qua) for (const id of q.ids) this.byId.set(String(id), q);
    this.conLai = saved?.conLai ?? parseGio(cfg.gioBanDau);
    this.timDu = saved?.timDu ?? 0;
    this.timRoom = saved?.timRoom ?? null; // { roomId, total }
    this.daFollow = new Set(saved?.daFollow ?? []);
    this.log = saved?.log ?? [];
    this.seq = saved?.seq ?? 0;
    this.chay = false; // mở lại app luôn ở trạng thái tạm dừng
    this.moc = null;
    this.streak = new Map();
    this.msgs = new Set();
  }

  toJSON() {
    this.tick();
    const { conLai, timDu, timRoom, log, seq } = this;
    return { conLai, timDu, timRoom, daFollow: [...this.daFollow], log, seq };
  }

  tick() {
    if (!this.chay) return;
    const t = this.now();
    this.conLai = Math.max(0, this.conLai - Math.max(0, t - this.moc));
    this.moc = t;
  }
  batDau() { if (!this.chay) { this.chay = true; this.moc = this.now(); } }
  tamDung() { this.tick(); this.chay = false; }
  datGio(ms) { this.tick(); this.conLai = Math.max(0, ms); }

  ghi(e) {
    this.tick();
    const truoc = this.conLai;
    this.conLai = Math.max(0, truoc + e.gio * GIO);
    const row = { id: ++this.seq, luc: this.now(), ...e, thucTe: this.conLai - truoc };
    this.log.unshift(row);
    this.log.length = Math.min(this.log.length, 300);
    return row;
  }

  hoanTac(id) {
    const r = this.log.find((x) => x.id === id);
    if (!r || r.daHoanTac) return null;
    this.tick();
    this.conLai = Math.max(0, this.conLai - r.thucTe);
    r.daHoanTac = true;
    return r;
  }

  trungLap(msgId) {
    if (!msgId || msgId === '0') return false;
    if (this.msgs.has(msgId)) return true;
    this.msgs.add(msgId);
    if (this.msgs.size > 5000) this.msgs.delete(this.msgs.values().next().value);
    return false;
  }

  // TikTok gửi combo dưới dạng số đếm tăng dần (1, 2, 3...) rồi một tin chốt.
  // Chỉ tính phần tăng thêm, nên không bao giờ cộng hai lần.
  soMoi(d) {
    const n = Math.max(1, Number(d.repeatCount) || 1);
    const g = String(d.groupId || '0');
    if (g === '0') {
      const type = d.gift?.type || this.catalog[String(d.giftId)]?.type;
      return type === 1 && !d.repeatEnd ? 0 : n; // combo thiếu mã nhóm: chờ tin chốt
    }
    const key = `${idOf(d.user)}|${d.giftId}|${g}`;
    const cu = this.streak.get(key) ?? 0;
    if (n <= cu) return 0;
    this.streak.set(key, n);
    if (this.streak.size > 5000) this.streak.delete(this.streak.keys().next().value);
    return n - cu;
  }

  gift(d) {
    if (this.trungLap(d.common?.msgId)) return null;
    const n = this.soMoi(d);
    if (!n) return null;
    const id = String(d.giftId);
    const q = this.byId.get(id);
    const nguoi = nameOf(d.user);
    if (!q) return this.ghi({ loai: 'qua-khac', nguoi, ten: d.gift?.name || this.catalog[id]?.ten || `Quà #${id}`, giftId: id, so: n, trung: 0, gio: 0 });
    let trung = 0; // mỗi món quay riêng một lần
    for (let i = 0; i < n; i++) if (this.random() * 100 < q.tiLeTrungLon) trung++;
    const gio = q.gio * (n - trung + trung * this.cfg.heSoTrungLon);
    return this.ghi({ loai: 'qua', nguoi, ten: q.ten, giftId: id, so: n, trung, gio, o: q.o });
  }

  follow(d) {
    if (this.trungLap(d.common?.msgId)) return null;
    const id = idOf(d.user);
    if (id) {
      if (this.daFollow.has(id)) return null; // bỏ follow rồi follow lại không được tính
      this.daFollow.add(id);
    }
    return this.ghi({ loai: 'follow', nguoi: nameOf(d.user), ten: 'Follow', so: 1, trung: 0, gio: this.cfg.gioMoiFollow });
  }

  like(d, roomId = '') {
    if (this.trungLap(d.common?.msgId)) return null;
    const count = Math.max(0, Number(d.count) || 0);
    const total = Number(d.total) || 0;
    let them = count;
    if (total) {
      const cu = this.timRoom?.roomId === roomId ? this.timRoom.total : Math.max(0, total - count);
      them = Math.max(0, total - cu);
      this.timRoom = { roomId, total: Math.max(cu, total) };
    }
    this.timDu += them;
    const moc = Math.floor(this.timDu / this.cfg.soTimMoiMoc);
    if (!moc) return null;
    this.timDu -= moc * this.cfg.soTimMoiMoc;
    return this.ghi({ loai: 'tim', nguoi: 'Cả phòng', ten: `${(moc * this.cfg.soTimMoiMoc).toLocaleString('vi-VN')} tim`, so: moc, trung: 0, gio: moc * this.cfg.gioMoiMocTim });
  }

  chinhTay(gio) { return this.ghi({ loai: 'tay', nguoi: 'Chủ phòng', ten: 'Chỉnh tay', so: 1, trung: 0, gio }); }
}
