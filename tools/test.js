// Kiểm tra quiz: chạy bằng `node tools/test.js`.
// - Mỗi đường đi đủ 20 câu, không lặp câu.
// - Dữ liệu sách hợp lệ (đủ trường, đủ 10 ô nhãn, chỉ dùng đáp án có thật).
// - Mọi lần chơi ngẫu nhiên đều ra gợi ý, và gợi ý tôn trọng các câu loại trừ.
// - Cuốn nào cũng có thể được gợi ý làm cuốn chính.
var fs = require("fs"), path = require("path"), vm = require("vm");
var root = path.join(__dirname, "..");
var ctx = {};
vm.createContext(ctx);
["data/questions.js", "data/books.js", "data/outside.js", "data/en.js"].forEach(function (f) { vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx); });
// `var` ở cấp cao nhất của script không gắn vào context, nên đọc qua runInContext.
var QUESTIONS = vm.runInContext("QUESTIONS", ctx), BOOKS = vm.runInContext("BOOKS", ctx);
var EN = vm.runInContext("EN", ctx), OUTSIDE = vm.runInContext("OUTSIDE", ctx);
var RQ = require(path.join(root, "engine.js"));
RQ.init(QUESTIONS, BOOKS, OUTSIDE);

var fails = 0;
function check(ok, msg) { if (!ok) { fails++; console.log("FAIL: " + msg); } }

// Dữ liệu sách.
var ids = {};
BOOKS.forEach(function (b) {
  check(!ids[b.id], "trùng id " + b.id); ids[b.id] = 1;
  ["title", "author", "year", "g", "br", "pages", "d", "blurb"].forEach(function (k) { check(b[k] != null && b[k] !== "", b.id + " thiếu " + k); });
  check("ABCDE".indexOf(b.br) >= 0, b.id + " nhánh sai");
  if (b.br === "A") check(/^[abcde]$/.test(b.sub || ""), b.id + " thiếu sub");
  if (b.br === "E") check(/^[abcd]$/.test(b.sub || ""), b.id + " thiếu sub");
  var tags = (b.t || "").split("|");
  check(tags.length === 10, b.id + " có " + tags.length + " ô nhãn, cần 10");
  tags.forEach(function (tg, i) {
    var qid = b.br + (i + 1), keys = QUESTIONS[qid].options.map(function (o) { return o.key; }).join("");
    for (var c of tg) check(keys.indexOf(c) >= 0, b.id + " " + qid + " dùng đáp án không có: " + c);
  });
  check(!(b.h >= 2) || b.warn, b.id + " có nội dung nặng nhưng thiếu warn");
  check(Array.isArray(b.more) && b.more.length >= 2 && b.more.length <= 4, b.id + " cần 2–4 cuốn đọc tiếp");
  (b.more || []).forEach(function (x) {
    if (x.charAt(0) === "@") check(BOOKS.some(function (k) { return k.id === x.slice(1); }) && x.slice(1) !== b.id, b.id + " đọc tiếp sai: " + x);
    else {
      var p = x.split("|"), o = OUTSIDE[p[0]];
      check(p.length === 2 && p[1], b.id + " đọc tiếp cần đúng dạng Tên|Tác giả: " + x);
      check(o, "sách ngoài danh sách chưa có trong data/outside.js: " + p[0]);
      if (o) {
        check([0, 1, 2, 3].indexOf(o.h) >= 0, p[0] + " cần mức nặng h từ 0 đến 3");
        check(o.blurb, p[0] + " thiếu nội dung sơ bộ");
        check(!(o.h >= 2) || o.warn, p[0] + " có nội dung nặng nhưng thiếu warn");
      }
    }
  });
});

// Bản tiếng Anh: đủ câu hỏi, đủ đáp án, đủ sách, đủ thể loại, cảnh báo và sách ngoài danh sách.
Object.keys(QUESTIONS).forEach(function (id) {
  var e = EN.questions[id];
  check(e && e[0] && e[1], "thiếu tiếng Anh cho câu " + id);
  if (e) check(e[2].length === QUESTIONS[id].options.length, "câu " + id + " có " + e[2].length + " đáp án tiếng Anh, cần " + QUESTIONS[id].options.length);
});
["A", "B", "C", "D", "E"].forEach(function (b) { check(EN.branches[b], "thiếu tên nhánh tiếng Anh " + b); });
BOOKS.forEach(function (b) {
  check(EN.books[b.id] && EN.books[b.id][0] && EN.books[b.id][1], "thiếu tiếng Anh cho sách " + b.id);
  check(EN.genres[b.g], "thiếu thể loại tiếng Anh: " + b.g);
  if (b.warn) check(EN.warnings[b.warn], "thiếu cảnh báo tiếng Anh: " + b.warn);
  if (!/^\d/.test(b.year)) check(EN.years[b.year], "thiếu năm tiếng Anh: " + b.year);
  (b.more || []).forEach(function (x) {
    if (x.charAt(0) === "@") return;
    var p = x.split("|");
    check(EN.outside[p[0]] || /^[A-Za-z0-9 ,:'*.-]+$/.test(p[0]), "thiếu tên tiếng Anh cho sách ngoài danh sách: " + p[0]);
    var o = OUTSIDE[p[0]] || {};
    if (o.warn) check(EN.warnings[o.warn], "thiếu cảnh báo tiếng Anh: " + o.warn);
    check(EN.outsideBlurbs[p[0]], "thiếu nội dung sơ bộ tiếng Anh: " + p[0]);
  });
});

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function play() {
  var ans = {}, n = 0, q;
  while ((q = RQ.nextQuestion(ans)) && n < 40) { ans[q] = pick(QUESTIONS[q].options).key; n++; }
  return { ans: ans, n: n };
}

var mains = {}, slots = { fresh: {}, twist: {} }, harder = 0, runs = 20000, cap = { c: [0, 0], d: [0, 0] };
for (var i = 0; i < runs; i++) {
  var g = play(), ans = g.ans;
  var p = RQ.path(ans);
  check(g.n === 20 && p.length === 20, "đường đi có " + g.n + " câu: " + p.join(","));
  check(new Set(p).size === p.length, "đường đi lặp câu: " + p.join(","));
  var r = RQ.recommend(ans);
  if (!r.main) { check(false, "không có gợi ý: " + JSON.stringify(ans)); continue; }
  mains[r.main.book.id] = (mains[r.main.book.id] || 0) + 1;
  if (cap[ans.q18]) { cap[ans.q18][0]++; if (r.main.book.pages <= 350) cap[ans.q18][1]++; }
  check(r.main.book.br === r.branch, "gợi ý chính sai nhánh");
  // Ba cuốn: cuốn 1 là sách gốc, cuốn 2 là sách mới, cuốn 3 khác loại người chơi chọn, không trùng nhau.
  check(!r.main.book.n || !BOOKS.some(function (b) { return !b.n && b.br === r.branch && !RQ.excluded(b, ans); }), "cuốn 1 là sách mới dù còn sách gốc");
  check(r.fresh && r.fresh.book.n, "thiếu cuốn 2 hoặc cuốn 2 không phải sách mới");
  check(r.twist && r.twist.book.br !== r.branch, "thiếu cuốn 3 hoặc cuốn 3 cùng loại");
  if (r.fresh && r.twist) check(new Set([r.main.book.id, r.fresh.book.id, r.twist.book.id]).size === 3, "ba cuốn trùng nhau");
  if (r.twist && ans.q16 && r.twist.feel) check(r.twist.book.f.indexOf(ans.q16) >= 0, "cuốn 3 không giữ cảm giác câu 16");
  if (r.fresh) slots.fresh[r.fresh.book.id] = 1;
  if (r.twist) { slots.twist[r.twist.book.id] = 1; if (r.twist.harder) harder++; }
  r.next.forEach(function (e) { if (e.book) check([r.fresh, r.twist].every(function (x) { return !x || x.book.id !== e.book.id; }), "đọc tiếp trùng cuốn 2 hoặc 3"); });
  var shown = [r.main, r.fresh, r.twist].filter(Boolean).concat(r.next.filter(function (e) { return e.book; }));
  shown.forEach(function (e) {
    var b = e.book;
    if (ans.q17 === "a") check(!(b.h >= 2), "câu 17A nhưng gợi ý " + b.id);
    if (ans.q17 === "b") check(!(b.h >= 3), "câu 17B nhưng gợi ý " + b.id);
    if (ans.q19 === "a") check(b.vi !== false, "câu 19A nhưng gợi ý " + b.id);
    if (ans.q20 === "b" && !r.relaxed) check(b.pages <= 450, "câu 20B nhưng gợi ý " + b.id);
  });
  r.next.forEach(function (e) {
    if (e.outside && ans.q17 === "a") check(!(e.h >= 2), "câu 17A nhưng gợi ý sách ngoài danh sách " + e.title);
    if (e.outside && ans.q17 === "b") check(!(e.h >= 3), "câu 17B nhưng gợi ý sách ngoài danh sách " + e.title);
    if (e.book) check(e.book.id !== r.main.book.id, "đọc tiếp trùng gợi ý chính");
  });
}

var never = BOOKS.filter(function (b) { return !b.n && !mains[b.id]; }).map(function (b) { return b.id; });
var byBr = {};
BOOKS.forEach(function (b) { byBr[b.br] = (byBr[b.br] || 0) + 1; });
console.log("Sách theo nhánh:", JSON.stringify(byBr), "· tổng", BOOKS.length);
console.log(runs + " lần chơi ngẫu nhiên, " + Object.keys(mains).length + "/" + BOOKS.length + " cuốn từng là cuốn 1 (cuốn 1 chỉ lấy " + BOOKS.filter(function (b) { return !b.n; }).length + " sách gốc).");
var top = Object.keys(mains).sort(function (a, b) { return mains[b] - mains[a]; }).slice(0, 8);
console.log("Hay được gợi ý nhất:", top.map(function (k) { return k + " " + (mains[k] / runs * 100).toFixed(1) + "%"; }).join(", "));
if (never.length) console.log("Sách gốc chưa từng là cuốn 1:", never.join(", "));
var nNew = BOOKS.filter(function (b) { return b.n; }).length;
console.log("Cuốn 2: " + Object.keys(slots.fresh).length + "/" + nNew + " sách mới từng xuất hiện. Cuốn 3: " + Object.keys(slots.twist).length + " cuốn khác nhau, " + (harder / runs * 100).toFixed(0) + "% khó hơn một nấc.");
check(nNew === 80 && BOOKS.length === 200, "cần 80 sách mới trên 200 cuốn");
["c", "d"].forEach(function (k) {
  var pct = cap[k][1] / cap[k][0] * 100;
  console.log("Câu 18 " + k.toUpperCase() + ": " + pct.toFixed(0) + "% gợi ý chính dưới 350 trang");
  check(pct >= (k === "d" ? 85 : 70), "câu 18 " + k + " chưa đủ ưu tiên sách mỏng");
});
console.log(fails ? fails + " lỗi" : "Tất cả kiểm tra đều đạt.");
process.exit(fails ? 1 : 0);
