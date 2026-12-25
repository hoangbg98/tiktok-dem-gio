import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Engine, GIO, parseGio } from './engine.js';
const cfg = JSON.parse(fs.readFileSync(new URL('./config.json', import.meta.url), 'utf8'));
const catalog = JSON.parse(fs.readFileSync(new URL('./danh-muc-qua.json', import.meta.url), 'utf8'));
const mk = (r = 0.999, saved = { conLai: 5000 * GIO }, now = () => 0) => new Engine(cfg, saved, { random: () => r, now, catalog });
let m = 0;
const g = (giftId, repeatCount = 1, x = {}) => ({ giftId: String(giftId), repeatCount, repeatEnd: 0, groupId: 'g1', user: { id: '1', nickname: 'A' }, common: { msgId: String(++m) }, ...x });

test('12 quà đúng số giờ, có và không trúng lớn; ID có trong danh mục', () => {
  assert.equal(cfg.qua.length, 12);
  for (const q of cfg.qua) for (const id of q.ids) {
    assert.ok(catalog[id], `thiếu ${id}`);
    assert.equal(mk().gift(g(id)).gio, q.gio);
    assert.equal(mk(0).gift(g(id)).gio, q.gio * 2);
  }
});
test('tỉ lệ trúng lớn đúng ngưỡng', () => {
  assert.equal(mk(0.249).gift(g(9340)).trung, 1);
  assert.equal(mk(0.25).gift(g(9340)).trung, 0);
});
test('combo 1,2,5 + tin chốt chỉ tính 5', () => {
  const e = mk();
  for (const [n, end] of [[1, 0], [2, 0], [5, 0], [5, 1]]) e.gift(g(9340, n, { repeatEnd: end }));
  assert.equal(e.conLai, 5005 * GIO);
  e.gift(g(9340, 1, { groupId: 'g2' }));
  assert.equal(e.conLai, 5006 * GIO);
});
test('tin trùng msgId bỏ qua; quà lạ không đổi giờ', () => {
  const e = mk(); const d = g(7168);
  e.gift(d); assert.equal(e.gift(d), null);
  assert.equal(e.gift(g(5655)).gio, 0);
  assert.equal(e.conLai, 5500 * GIO);
});
test('không âm, hoàn tác trả đúng phần thực trừ', () => {
  const e = mk(0.999, { conLai: 10 * GIO });
  const r = e.gift(g(6862)); assert.equal(e.conLai, 0);
  e.hoanTac(r.id); e.hoanTac(r.id); assert.equal(e.conLai, 10 * GIO);
});
test('follow một người một lần', () => {
  const e = mk(); const f = () => ({ user: { id: '7' }, common: { msgId: String(++m) } });
  e.follow(f()); e.follow(f()); assert.equal(e.conLai, 5001 * GIO);
});
test('tim: không tính tim có trước, dồn đủ 1000, bù khi rớt mạng cùng phòng', () => {
  const e = mk(); const l = (count, total) => ({ count, total: String(total), common: { msgId: String(++m) } });
  e.like(l(10, 50010), 'r'); assert.equal(e.timDu, 10);
  e.like(l(15, 50999), 'r'); assert.equal(e.conLai, 5000 * GIO);
  e.like(l(15, 52005), 'r'); assert.equal(e.conLai, 4998 * GIO); assert.equal(e.timDu, 5);
  e.like(l(5, 300), 'phong-moi'); assert.equal(e.timDu, 10);
});
test('đồng hồ chạy, dừng, lưu và mở lại ở trạng thái dừng', () => {
  let t = 0; const e = mk(0.9, { conLai: 10_000 }, () => t);
  e.batDau(); t = 4000; e.tamDung(); t = 9000; assert.equal(e.toJSON().conLai, 6000);
  const e2 = mk(0.9, JSON.parse(JSON.stringify(e)), () => t); t = 99999; e2.tick();
  assert.equal(e2.conLai, 6000); e2.batDau(); t += 99999; e2.tick(); assert.equal(e2.conLai, 0);
});
test('đọc giờ', () => { assert.equal(parseGio('2001:22:41'), 7204961000); assert.throws(() => parseGio('abc')); });
test('combo thiếu mã nhóm chỉ tính ở tin chốt', () => {
  const e = mk();
  for (const [n, end] of [[1, 0], [2, 0], [2, 1]]) e.gift(g(9340, n, { groupId: '0', repeatEnd: end }));
  assert.equal(e.conLai, 5002 * GIO);
});
