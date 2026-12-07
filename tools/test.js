// Kiểm tra quiz: chạy bằng `node tools/test.js`.
// - Mỗi đường đi đủ 20 câu, không lặp câu.
// - Dữ liệu sách hợp lệ (đủ trường, đủ 10 ô nhãn, chỉ dùng đáp án có thật).
// - Mọi lần chơi ngẫu nhiên đều ra gợi ý, và gợi ý tôn trọng các câu loại trừ.
// - Cuốn nào cũng có thể được gợi ý làm cuốn chính.
var fs = require("fs"), path = require("path"), vm = require("vm");
var root = path.join(__dirname, "..");
var ctx = {};
vm.createContext(ctx);
["data/questions.js", "data/books.js"].forEach(function (f) { vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx); });
// `var` ở cấp cao nhất của script không gắn vào context, nên đọc qua runInContext.
var QUESTIONS = vm.runInContext("QUESTIONS", ctx), BOOKS = vm.runInContext("BOOKS", ctx);
var RQ = require(path.join(root, "engine.js"));
RQ.init(QUESTIONS, BOOKS);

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
    else check(x.split("|").length >= 2, b.id + " đọc tiếp thiếu tác giả: " + x);
  });
});

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function play() {
  var ans = {}, n = 0, q;
  while ((q = RQ.nextQuestion(ans)) && n < 40) { ans[q] = pick(QUESTIONS[q].options).key; n++; }
  return { ans: ans, n: n };
}

var mains = {}, runs = 20000, cap = { c: [0, 0], d: [0, 0] };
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
  var shown = [r.main].concat(r.next.filter(function (e) { return e.book; }));
  shown.forEach(function (e) {
    var b = e.book;
    if (ans.q17 === "a") check(!(b.h >= 2), "câu 17A nhưng gợi ý " + b.id);
    if (ans.q17 === "b") check(!(b.h >= 3), "câu 17B nhưng gợi ý " + b.id);
    if (ans.q19 === "a") check(b.vi !== false, "câu 19A nhưng gợi ý " + b.id);
    if (ans.q20 === "b" && !r.relaxed) check(b.pages <= 450, "câu 20B nhưng gợi ý " + b.id);
  });
  r.next.forEach(function (e) {
    if (e.outside && ans.q17 === "a") check(!e.warn, "câu 17A nhưng gợi ý sách ngoài danh sách có cảnh báo: " + e.title);
    if (e.book) check(e.book.id !== r.main.book.id, "đọc tiếp trùng gợi ý chính");
  });
}

var never = BOOKS.filter(function (b) { return !mains[b.id]; }).map(function (b) { return b.id; });
var byBr = {};
BOOKS.forEach(function (b) { byBr[b.br] = (byBr[b.br] || 0) + 1; });
console.log("Sách theo nhánh:", JSON.stringify(byBr), "· tổng", BOOKS.length);
console.log(runs + " lần chơi ngẫu nhiên, " + Object.keys(mains).length + "/" + BOOKS.length + " cuốn từng là gợi ý chính.");
var top = Object.keys(mains).sort(function (a, b) { return mains[b] - mains[a]; }).slice(0, 8);
console.log("Hay được gợi ý nhất:", top.map(function (k) { return k + " " + (mains[k] / runs * 100).toFixed(1) + "%"; }).join(", "));
if (never.length) console.log("Chưa từng là gợi ý chính:", never.join(", "));
["c", "d"].forEach(function (k) {
  var pct = cap[k][1] / cap[k][0] * 100;
  console.log("Câu 18 " + k.toUpperCase() + ": " + pct.toFixed(0) + "% gợi ý chính dưới 350 trang");
  check(pct >= (k === "d" ? 85 : 70), "câu 18 " + k + " chưa đủ ưu tiên sách mỏng");
});
console.log(fails ? fails + " lỗi" : "Tất cả kiểm tra đều đạt.");
process.exit(fails ? 1 : 0);
