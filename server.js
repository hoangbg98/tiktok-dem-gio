import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TikTokLiveConnection } from 'tiktok-live-connector';
import { Engine, parseGio } from './engine.js';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const at = (...p) => path.join(DIR, ...p);
const DATA = process.env.DEMGIO_DATA || at('du-lieu.json');
const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, ''));

let cfg;
try { cfg = readJson(at('config.json')); }
catch (e) { console.error('config.json bị sai định dạng:', e.message); process.exit(1); }
const PORT = Number(process.env.PORT) || cfg.port;

let saved = null;
if (fs.existsSync(DATA)) {
  try { saved = readJson(DATA); }
  catch { const b = `${DATA}.hong-${Date.now()}`; fs.copyFileSync(DATA, b); console.error('File dữ liệu bị hỏng, đã lưu bản sao:', b); }
}
const eng = new Engine(cfg, saved, { catalog: readJson(at('danh-muc-qua.json')) });
let username = saved?.username ?? cfg.tiktokUsername ?? '';

// ---- chủ đề: mỗi thư mục trong public/chu-de có 4 lớp ảnh + theme.json ----
const CHU_DE = at('public', 'chu-de');
const MAC_DINH = 'giang-sinh-do';
const LOP = ['1-nen', '2-khung', '3-trang-tri', '4-logo'];
const dsChuDe = () => fs.readdirSync(CHU_DE, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
let tenChuDe = saved?.chuDe ?? MAC_DINH;
function docChuDe(ten) {
  const tim = (t, lop) => {
    const dir = path.join(CHU_DE, t);
    const f = fs.existsSync(dir) && fs.readdirSync(dir).find((x) => new RegExp(`^${lop}\\.(png|webp|jpe?g)$`, 'i').test(x));
    return f ? `/chu-de/${encodeURIComponent(t)}/${encodeURIComponent(f)}?v=${Math.round(fs.statSync(path.join(dir, f)).mtimeMs)}` : null;
  };
  let mau = {};
  try { mau = readJson(path.join(CHU_DE, ten, 'theme.json')); }
  catch (e) { if (e.code !== 'ENOENT') console.error(`theme.json của "${ten}" bị sai:`, e.message); }
  return { ten, lop: LOP.map((l) => tim(ten, l) ?? tim(MAC_DINH, l)), hoa: tim(ten, '5-canh-hoa'), mau };
}
let chuDe = docChuDe(tenChuDe);

function save() {
  fs.writeFileSync(DATA + '.tmp', JSON.stringify({ ...eng.toJSON(), username, chuDe: tenChuDe }));
  fs.renameSync(DATA + '.tmp', DATA);
}

// ---- gửi trạng thái cho overlay và bảng điều khiển ----
const clients = new Set();
let ketNoi = { trangThai: 'tat', chu: 'Chưa kết nối' };
const push = (type, data) => { const s = `event: ${type}\ndata: ${JSON.stringify(data)}\n\n`; for (const c of clients) c.write(s); };
const state = () => { eng.tick(); return { conLai: eng.conLai, chay: eng.chay, timDu: eng.timDu, moc: cfg.soTimMoiMoc, username, ketNoi, qua: cfg.qua, chuDe, dsChuDe: dsChuDe(), luat: { follow: cfg.gioMoiFollow, tim: cfg.gioMoiMocTim, heSo: cfg.heSoTrungLon }, log: eng.log.slice(0, 60) }; };
const sync = () => push('state', state());
function xong(row) { if (row) { save(); if (row.gio) push('su-kien', row); } sync(); }

// ---- kết nối TikTok ----
let conn = null, phien = 0, hen = null, lan = 0;
const setKN = (trangThai, chu) => { ketNoi = { trangThai, chu }; console.log(new Date().toLocaleTimeString('vi-VN'), chu); sync(); };

function ngat() {
  phien++; clearTimeout(hen);
  const c = conn; conn = null;
  if (c) c.disconnect().catch(() => {});
}
function henLai(p, lyDo, giay) {
  if (p !== phien) return;
  phien++; conn = null; clearTimeout(hen);
  setKN('cho', `${lyDo} Tự thử lại sau ${giay} giây.`);
  hen = setTimeout(noi, giay * 1000);
}
async function noi() {
  ngat();
  const p = phien;
  setKN('dang', `Đang kết nối @${username}...`);
  try {
    const c = conn = new TikTokLiveConnection(username, { processInitialData: false, ...(cfg.eulerApiKey ? { apiKey: cfg.eulerApiKey } : {}) });
    const on = (ev, f) => c.on(ev, (d) => { if (p === phien) try { f(d); } catch (e) { console.error('Lỗi xử lý', ev, e); } });
    on('gift', (d) => xong(eng.gift(d)));
    on('follow', (d) => xong(eng.follow(d)));
    on('like', (d) => { const r = eng.like(d, String(c.roomId || '')); if (r) xong(r); });
    on('error', (e) => console.error('TikTok:', e?.info || e?.message || e));
    on('streamEnd', () => henLai(p, 'Phiên live đã kết thúc.', 60));
    on('disconnected', () => henLai(p, 'Mất kết nối.', 10));
    await c.connect();
    if (p !== phien) { c.disconnect().catch(() => {}); return; }
    lan = 0;
    setKN('ok', `Đã kết nối @${username}`);
  } catch (e) {
    if (p !== phien) return;
    console.error(e?.message || e);
    const off = e?.constructor?.name === 'UserOfflineError' || /offline|isn't online|not live/i.test(e?.message || '');
    henLai(p, off ? 'Tài khoản chưa live.' : 'Chưa kết nối được (chưa live, sai tên, hoặc TikTok tạm chặn).', off ? 60 : Math.min(300, 30 * 2 ** lan++));
  }
}

// ---- lệnh từ bảng điều khiển ----
let thu = 0;
const lenh = {
  'ket-noi': ({ ten }) => {
    const u = String(ten || '').trim().replace(/^.*tiktok\.com\//i, '').replace(/^@/, '').replace(/[/?].*$/, '');
    if (!/^[\w.]{2,24}$/.test(u)) throw new Error('Tên TikTok không hợp lệ');
    username = u; lan = 0; save(); noi();
  },
  'ngat': () => { ngat(); setKN('tat', 'Đã ngắt kết nối'); },
  'bat-dau': () => { eng.batDau(); save(); sync(); },
  'tam-dung': () => { eng.tamDung(); save(); sync(); },
  'dat-gio': ({ gio }) => { eng.datGio(parseGio(gio)); save(); sync(); },
  'chinh': ({ gio }) => { if (!Number.isFinite(gio) || !gio) throw new Error('Số giờ không hợp lệ'); xong(eng.chinhTay(gio)); },
  'chu-de': ({ ten }) => {
    if (!dsChuDe().includes(ten)) throw new Error('Không có chủ đề này');
    tenChuDe = ten; chuDe = docChuDe(ten); save(); sync();
  },
  'hoan-tac': ({ id }) => { eng.hoanTac(id); save(); sync(); },
  'thu': ({ giftId, so = 1 }) => {
    const n = Math.min(99, Math.max(1, so | 0));
    xong(eng.gift({ giftId, repeatCount: n, repeatEnd: 1, groupId: `thu${Date.now()}-${++thu}`, user: { id: 'thu', nickname: 'Thử nghiệm' } }));
  },
};

const TYPES = { '.html': 'text/html; charset=utf-8', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.woff2': 'font/woff2' };
const FILES = { '/': 'dieu-khien.html', '/overlay': 'overlay.html' };
const HOSTS = new Set([`localhost:${PORT}`, `127.0.0.1:${PORT}`]);

const server = http.createServer(async (req, res) => {
  const bad = (code, msg) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify({ loi: msg })); };
  if (!HOSTS.has(req.headers.host)) return bad(403, 'Chỉ dùng trên máy này');
  const { pathname } = new URL(req.url, 'http://x');
  if (req.method === 'POST' && pathname.startsWith('/api/')) {
    const o = req.headers.origin;
    if ((o && !HOSTS.has(o.replace(/^http:\/\//, ''))) || !/^application\/json/.test(req.headers['content-type'] || '')) return bad(403, 'Từ chối');
    const f = Object.hasOwn(lenh, pathname.slice(5)) && lenh[pathname.slice(5)];
    if (!f) return bad(404, 'Không có lệnh này');
    try {
      let b = '';
      for await (const c of req) if ((b += c).length > 10000) throw new Error('Quá dài');
      f(JSON.parse(b || '{}'));
      res.writeHead(200, { 'content-type': 'application/json' }); res.end('{}');
    } catch (e) { bad(400, e.message); }
    return;
  }
  if (pathname === '/events') {
    res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache' });
    res.write(`retry: 1000\nevent: state\ndata: ${JSON.stringify(state())}\n\n`);
    clients.add(res); req.on('close', () => clients.delete(res));
    return;
  }
  let ten;
  try { ten = decodeURIComponent(pathname); } catch { return bad(404, 'Không có'); }
  const file = at('public', FILES[ten] ?? path.normalize(ten));
  if (!file.startsWith(at('public') + path.sep) || !TYPES[path.extname(file).toLowerCase()]) return bad(404, 'Không có');
  fs.readFile(file, (e, d) => { if (e) return bad(404, 'Không có'); res.writeHead(200, { 'content-type': TYPES[path.extname(file).toLowerCase()], 'cache-control': 'no-cache' }); res.end(d); });
});
server.on('error', (e) => { console.error(e.code === 'EADDRINUSE' ? `Cổng ${PORT} đang bận: có thể app đã mở sẵn ở cửa sổ khác.` : e); process.exit(1); });
server.listen(PORT, '127.0.0.1', () => console.log(`\n  Bảng điều khiển: http://localhost:${PORT}/\n  Overlay cho OBS: http://localhost:${PORT}/overlay\n\n  Giữ cửa sổ này mở trong lúc live. Nhấn Ctrl+C để tắt.\n`));

setInterval(() => { if (eng.chay) save(); }, 3000);
setInterval(sync, 5000);
for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, () => { save(); process.exit(0); });
process.on('unhandledRejection', (e) => console.error('Lỗi:', e?.message || e));
