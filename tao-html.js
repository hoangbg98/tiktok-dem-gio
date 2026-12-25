// Gộp public/overlay.html + ảnh + font thành một file dem-gio.html. Chạy lại khi đổi ảnh: node tao-html.js [tên chủ đề]
import fs from 'node:fs';
const cfg = JSON.parse(fs.readFileSync('config.json', 'utf8'));
const b64 = (f, t) => `url(data:${t};base64,${fs.readFileSync('public/' + f).toString('base64')})`;
let h = fs.readFileSync('public/overlay.html', 'utf8');
const thay = (a, b) => { if (!h.includes(a)) throw new Error('Không thấy: ' + a); h = h.replaceAll(a, () => b); };
const chuDe = process.argv[2] || 'giang-sinh-do';
const KIEU = { png: 'image/png', webp: 'image/webp', jpg: 'image/jpeg', jpeg: 'image/jpeg' };
const data = (f) => `data:${KIEU[f.split('.').pop().toLowerCase()]};base64,${fs.readFileSync(f).toString('base64')}`;
const lop = ['1-nen', '2-khung', '3-trang-tri', '4-logo'].map((l) => {
  for (const t of [chuDe, 'giang-sinh-do']) {
    const d = `public/chu-de/${t}/`, f = fs.readdirSync(d).find((x) => x.startsWith(l + '.'));
    if (f) return data(d + f);
  }
});
const tj = `public/chu-de/${chuDe}/theme.json`;
const mau = fs.existsSync(tj) ? JSON.parse(fs.readFileSync(tj, 'utf8')) : {};
const fh = fs.readdirSync(`public/chu-de/${chuDe}/`).find((x) => x.startsWith('5-canh-hoa.'));
const hoa = fh ? data(`public/chu-de/${chuDe}/${fh}`) : null;
const qua = Object.fromEntries(cfg.qua.filter((q) => q.o).map((q) => [q.o.join('-'), data(`public/qua/${q.o.join('-')}.png`)]));
thay('/*QUA*/null', JSON.stringify(qua));
for (const f of ['alfa-latin', 'alfa-vietnamese', 'mont-latin', 'mont-vietnamese']) thay(`url(fonts/${f}.woff2)`, b64(`fonts/${f}.woff2`, 'font/woff2'));
const [g, p, s] = cfg.gioBanDau.split(':').map(Number);
thay('let con=0', `let con=${(g * 3600 + p * 60 + s) * 1000}`);
// App đang chạy thì nhúng overlay của app lên trên; chưa chạy thì vẫn hiện ảnh và giờ ban đầu.
const i = h.indexOf("const es=new EventSource('/events')"), j = h.indexOf('</script>', i);
if (i < 0 || j < 0) throw new Error('Không thấy phần kết nối');
h = h.slice(0, i) + `datChuDe(${JSON.stringify({ lop, mau, hoa })});veBang(${JSON.stringify(cfg.qua)},${JSON.stringify({ follow: cfg.gioMoiFollow, tim: cfg.gioMoiMocTim, heSo: cfg.heSoTrungLon, moc: cfg.soTimMoiMoc })});
const URL_APP='http://localhost:${cfg.port}/overlay';let ok=false;
const f=document.createElement('iframe');f.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;opacity:0';
addEventListener('message',e=>{if(e.source===f.contentWindow&&e.data==='dem-gio-ok'){ok=true;f.style.opacity=1}});
const thu=()=>{if(!ok)f.src=URL_APP+'?'+Date.now()};document.body.append(f);thu();setInterval(thu,4000);
` + h.slice(j);
fs.writeFileSync('dem-gio.html', h);
console.log('Đã tạo dem-gio.html', Math.round(h.length / 1024), 'KB');
