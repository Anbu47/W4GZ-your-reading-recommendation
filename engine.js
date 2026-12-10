// Engine của quiz: chọn câu hỏi tiếp theo theo các câu đã trả lời, rồi chấm điểm sách.
// Dùng được cả trong trình duyệt (gắn vào window.ReadingQuiz) lẫn Node (module.exports) để test.
(function (root) {
  var Q, BOOKS, OUT = {}, LM = [], TW = [];
  // landmarks: 100 sách chuyên môn (data/landmarks.js); twists: ô "Phá lệ" của nhánh đó (data/twists.js).
  function init(questions, books, outside, landmarks, twists) {
    Q = questions; BOOKS = books; OUT = outside || {}; LM = landmarks || []; TW = twists || [];
    LM.forEach(function (b) { b.br = "L"; });
    TW.forEach(function (b) { b.br = "T"; });
  }
  var LM_QS = ["L1", "L2", "L3", "L4", "L5", "L6", "L7", "L8", "L9", "L10"];
  // Người chọn đọc sâu (câu 1 "Làm mình nghĩ" và câu 3 "Thử thách") đi nhánh Sách chuyên môn.
  function landmarkMode(ans) { return LM.length > 0 && ans.q1 === "b" && ans.q3 === "c"; }

  var BRANCH_QS = {};
  ["A", "B", "C", "D", "E"].forEach(function (b) {
    BRANCH_QS[b] = [];
    for (var i = 1; i <= 10; i++) BRANCH_QS[b].push(b + i);
  });
  var ENDING = ["q16", "q17", "q18", "q19", "q20"];

  // Nhánh mà người chơi đã chọn (hoặc null nếu chưa tới bước chọn nhánh).
  function branchOf(ans) {
    if (ans.q4 === "a") return "A";
    if (ans.q4 === "c") return "E";
    if (ans.q4 === "b" && ans.q5b) return { a: "B", b: "C", c: "D" }[ans.q5b];
    if (ans.q4 === "d" && ans.q5c) return { a: "B", b: "C", c: "D", d: "A", e: "E" }[ans.q5c];
    return null;
  }

  // Danh sách câu hỏi của người chơi, tính từ các câu đã trả lời. Đủ 20 câu khi đi hết.
  // Người vào nhánh Sách chuyên môn: 5 câu đầu (câu 1–4 và một câu 5), rồi 10 câu L1–L10 thay cho
  // 10 câu của nhánh thường, rồi 5 câu kết: vẫn đủ 20 câu.
  function path(ans) {
    if (!landmarkMode(ans)) return mainPath(ans);
    var p = ["q1", "q2", "q3", "q4"];
    if (!ans.q4) return p;
    var q5 = { a: "q5a", b: "q5b", c: "q5e", d: "q5c" }[ans.q4];
    p.push(q5);
    if (!ans[q5]) return p;
    return p.concat(LM_QS, ENDING);
  }
  // Tổng số câu sẽ hỏi, biết được từ câu 3.
  function total() { return 20; }
  function mainPath(ans) {
    var p = ["q1", "q2", "q3", "q4"];
    if (!ans.q4) return p;
    var br;
    if (ans.q4 === "a") { p.push("q5a"); br = "A"; }
    else if (ans.q4 === "c") { p.push("q5e"); br = "E"; }
    else if (ans.q4 === "b") { p.push("q5b"); if (!ans.q5b) return p; br = branchOf(ans); }
    else {
      p.push("q5c"); if (!ans.q5c) return p; br = branchOf(ans);
      // Vào nhánh A hoặc E từ câu 5c: hỏi lĩnh vực (5a hoặc 5e) rồi 9 câu đầu của nhánh.
      if (br === "A" || br === "E") {
        p.push(br === "A" ? "q5a" : "q5e");
        return p.concat(BRANCH_QS[br].slice(0, 9), ENDING);
      }
    }
    return p.concat(BRANCH_QS[br], ENDING);
  }

  function nextQuestion(ans) {
    var p = path(ans);
    for (var i = 0; i < p.length; i++) if (!ans[p[i]]) return p[i];
    return null;
  }

  // Có phải đáp án "không quan trọng" không.
  function isNeutral(qid, key) {
    var o = Q[qid].options.filter(function (x) { return x.key === key; })[0];
    return !!(o && o.neutral);
  }
  function optText(qid, key) {
    var o = Q[qid].options.filter(function (x) { return x.key === key; })[0];
    return o ? o.text : "";
  }

  // Thời đại của một cuốn: a trước 1950, b 1950–1999, c từ 2000. Năm không rõ (cổ xưa) tính là a.
  function era(book) {
    var m = String(book.year).match(/\d+/), y = m ? parseInt(m[0], 10) : 0;
    if (/TCN/.test(book.year) || /thế kỷ \d+$/.test(book.year)) y = 0;
    return y >= 2000 ? "c" : y >= 1950 ? "b" : "a";
  }

  // Những cuốn bị loại hẳn vì câu 17, 19, 20.
  function excluded(book, ans) {
    var h = book.h || 0;
    if (ans.q17 === "a" && h >= 2) return true;
    if (ans.q17 === "b" && h >= 3) return true;
    if (ans.q19 === "a" && book.vi === false) return true;
    if (ans.q20 === "a" && book.rom) return true;
    if (ans.q20 === "b" && book.pages > 450) return true;
    if (ans.q20 === "c" && book.old) return true;
    return false;
  }

  // Điểm của một cuốn. reasons: các lý do để hiện "Vì sao hợp với bạn".
  // onlyCommon: chỉ chấm theo các câu chung (dùng cho gợi ý ở nhánh khác).
  function score(book, ans, onlyCommon) {
    var s = 0, reasons = [];
    function hit(qid, pts) { s += pts; reasons.push({ q: qid, pts: pts }); }

    // Câu 1: mục đích đọc.
    if (ans.q1 && book.p && book.p.indexOf(ans.q1) >= 0) hit("q1", 2);
    // Câu 2: thời gian đọc so với độ dài sách.
    if (ans.q2 === "a") { if (book.pages <= 250) hit("q2", 1); else if (book.pages > 450) s -= 1.5; }
    if (ans.q2 === "b") { if (book.pages <= 400) s += 0.5; else if (book.pages > 700) s -= 1; }
    if (ans.q2 === "d" && book.pages >= 500) hit("q2", 0.5);
    // Câu 3: độ khó.
    if (ans.q3 === "a") { if (book.d === 1) hit("q3", 1.5); else if (book.d === 3) s -= 2; }
    if (ans.q3 === "b") { if (book.d === 2) hit("q3", 1); else if (book.d === 3) s -= 0.5; }
    if (ans.q3 === "c") { if (book.d === 3) hit("q3", 1.5); else if (book.d === 1) s -= 0.5; }
    // Câu 16: cảm giác mang theo.
    if (ans.q16 && book.f && book.f.indexOf(ans.q16) >= 0) hit("q16", 2);
    // Câu 18: thói quen đọc đặt giới hạn độ dài và độ khó.
    // Người lâu rồi chưa đọc hết cuốn nào mà vẫn muốn thử thách (câu 3 C) được ưu tiên sách khó mà mỏng.
    var stretch = ans.q3 === "c" && (ans.q18 === "c" || ans.q18 === "d");
    if (ans.q18 === "b" && book.pages > 500) s -= 1;
    if (ans.q18 === "c") {
      if (book.pages <= 350) hit("q18", 1); else s -= book.pages > 600 ? 3 : 1.5;
      if (book.d === 3 && book.pages > 250) s -= 1.5;
    }
    if (ans.q18 === "d") {
      if (book.pages <= 250 && book.d === 1) hit("q18", 2);
      if (book.pages > 250) s -= book.pages > 450 ? 4 : 2;
      if (book.d === 3 && book.pages > 150) s -= 2;
    }
    if (stretch && book.d >= 2 && book.pages <= 250) hit("q3", 2);
    // Câu 19: đọc được tiếng Anh thì không sao; chủ yếu tiếng Việt thì hơi ưu tiên sách có bản dịch.
    if (ans.q19 === "b" && book.vi === false) s -= 1;
    if (onlyCommon) return { score: s, reasons: reasons };

    // Câu 5a / 5e: lĩnh vực.
    if (book.br === "A" && ans.q5a && book.sub === ans.q5a) hit("q5a", 3);
    if (book.br === "E" && ans.q5e && book.sub === ans.q5e) hit("q5e", 3);

    // 10 câu của nhánh.
    var tags = (book.t || "").split("|");
    for (var i = 0; i < 10; i++) {
      var qid = book.br + (i + 1), a = ans[qid];
      if (!a || isNeutral(qid, a)) continue;
      var tag = tags[i] || "";
      if (Q[qid].avoid) { if (tag.indexOf(a) >= 0) s -= 2; continue; }
      if (!tag) { s += 0.6; continue; }
      if (tag.indexOf(a) >= 0) hit(qid, 2);
    }
    return { score: s, reasons: reasons };
  }

  function rank(list, ans, onlyCommon) {
    return list.map(function (b) { var r = score(b, ans, onlyCommon); return { book: b, score: r.score, reasons: r.reasons }; })
      .sort(function (x, y) { return y.score - x.score || (x.book.d - y.book.d) || x.book.title.localeCompare(y.book.title, "vi"); });
  }

  // Danh sách đọc tiếp của một cuốn (tuyển tay, trường "more").
  // Cuốn trong danh sách đi qua cùng bộ lọc như gợi ý chính. Cuốn ngoài danh sách (data/outside.js)
  // đi qua bộ lọc câu 17 theo mức nặng h của nó.
  function readNext(book, ans) {
    var byId = {};
    BOOKS.forEach(function (b) { byId[b.id] = b; });
    return (book.more || []).map(function (x) {
      if (x.charAt(0) === "@") {
        var b = byId[x.slice(1)];
        return b && !excluded(b, ans) ? { book: b } : null;
      }
      var p = x.split("|"), o = OUT[p[0]] || {};
      var h = o.h || 0;
      if (ans.q17 === "a" && h >= 2) return null;
      if (ans.q17 === "b" && h >= 3) return null;
      return { outside: true, title: p[0], author: p[1], h: h, warn: o.warn || "", blurb: o.blurb || "" };
    }).filter(Boolean);
  }

  // Kết quả: một gợi ý chính + danh sách đọc tiếp của chính cuốn đó.
  function recommend(ans) {
    if (landmarkMode(ans) && ans.L1) { var lr = recommendLandmark(ans); if (lr) return lr; }
    var br = branchOf(ans);
    var pool = BOOKS.filter(function (b) { return !excluded(b, ans); });
    var relaxed = false;
    var same = rank(pool.filter(function (b) { return b.br === br; }), ans);
    if (!same.length) { // Bộ lọc loại hết sách của nhánh: nới câu 20 rồi chấm lại.
      relaxed = true;
      var ans2 = Object.assign({}, ans, { q20: "d" });
      pool = BOOKS.filter(function (b) { return !excluded(b, ans2); });
      same = rank(pool.filter(function (b) { return b.br === br; }), ans);
    }
    // Cuốn 1: hợp nhất trong các cuốn gốc (nổi tiếng, kinh điển). Không còn cuốn gốc nào thì lấy cuốn hợp nhất.
    var main = same.filter(function (e) { return !e.book.n; })[0] || same[0] || null;
    // Cuốn 2: hợp nhất trong nhóm sách mới (n: true). Nhánh không còn cuốn mới nào thì tìm ở nhánh khác.
    var fresh = null;
    if (main) {
      fresh = same.filter(function (e) { return e.book.n && e.book !== main.book; })[0] || null;
      if (!fresh) {
        fresh = rank(pool.filter(function (b) { return b.n && b !== main.book; }), ans, true)[0] || null;
        if (fresh) fresh.cross = true;
      }
    }
    var tw = main ? twist(pool, ans, br, main, fresh, same) : null;
    // Muốn thử thách nhưng lâu rồi chưa đọc hết cuốn nào: giải thích vì sao chọn cuốn mỏng.
    var stretchNote = !!(main && ans.q3 === "c" && (ans.q18 === "c" || ans.q18 === "d") && main.book.d >= 2 && main.book.pages <= 300);
    var picked = {};
    [fresh, tw].forEach(function (e) { if (e) picked[e.book.id] = 1; });
    var next = main ? readNext(main.book, ans).filter(function (e) { return !(e.book && picked[e.book.id]); }) : [];
    return { branch: br, main: main, fresh: fresh, twist: tw, next: next, relaxed: relaxed, stretchNote: stretchNote,
      authorNote: authorNote(main, same, ans) };
  }

  // Cuốn 3: phá lệ. Giữ những gì người đọc chịu được và cảm giác họ muốn mang theo (câu 16–20),
  // nhưng đổi loại sách. Ưu tiên cuốn "bắc cầu": được tuyển tay làm sách đọc tiếp của những cuốn
  // hợp với họ trong loại họ chọn, hoặc tự trỏ về loại đó. Khó hơn đúng một nấc thì được cộng điểm.
  function twist(pool, ans, br, main, fresh, same) {
    var byId = {}, skip = {}, bridge = {};
    BOOKS.forEach(function (b) { byId[b.id] = b; });
    skip[main.book.id] = 1;
    if (fresh) skip[fresh.book.id] = 1;
    (main.book.more || []).forEach(function (x) { if (x.charAt(0) === "@") skip[x.slice(1)] = 1; });
    same.slice(0, 12).forEach(function (e) {
      (e.book.more || []).forEach(function (x) { if (x.charAt(0) === "@") bridge[x.slice(1)] = 1; });
    });
    var want = { a: 1, b: 2, c: 3 }[ans.q3] || main.book.d || 2;
    var lowHabit = ans.q18 === "c" || ans.q18 === "d";
    var cands = pool.filter(function (b) { return b.br !== br && !skip[b.id]; });
    var feel = ans.q16 && cands.some(function (b) { return b.f && b.f.indexOf(ans.q16) >= 0; });
    if (feel) cands = cands.filter(function (b) { return b.f && b.f.indexOf(ans.q16) >= 0; });
    var best = null;
    cands.forEach(function (b) {
      var r = score(b, ans, true), s = r.score;
      var linked = bridge[b.id] || (b.more || []).some(function (x) { return x.charAt(0) === "@" && byId[x.slice(1)] && byId[x.slice(1)].br === br; });
      if (bridge[b.id]) s += 2; else if (linked) s += 1.5;
      var step = b.d - want;
      if (step > 1) s -= 3;
      else if (!lowHabit && step === 1) s += 1.5;
      else if (step < 0) s -= 0.5;
      if (fresh && b.br === fresh.book.br) s -= 0.5;
      if (!best || s > best.score || (s === best.score && b.id < best.book.id))
        best = { book: b, score: s, reasons: r.reasons, from: br, feel: !!feel, harder: step >= 1, bridge: !!linked };
    });
    return best;
  }

  // ---------- Nhánh Sách chuyên môn ----------
  // Lĩnh vực của người đọc (câu L2) ứng với những lĩnh vực sách nào.
  var WORK = {
    a: ["Lý thuyết chính trị", "Nhân học", "Chính trị, nhân học", "Xã hội học", "Lịch sử tư tưởng", "Lịch sử", "Lịch sử văn hóa Việt Nam",
      "Triết học", "Tôn giáo học", "Đạo đức học", "Triết học tâm trí", "Triết học chính trị", "Nghiên cứu văn hóa", "Lịch sử tư tưởng Việt Nam",
      "Triết học Việt Nam", "Triết học Nhật Bản", "Ngôn ngữ học", "Ký hiệu học", "Lý luận văn học", "Văn học", "Triết học khoa học", "Tâm lý học"],
    b: ["Kinh tế học", "Lịch sử kinh tế", "Triết học pháp luật", "Triết học chính trị", "Lý thuyết chính trị"],
    c: ["Thần kinh học", "Tâm lý học", "Sinh học hành vi", "Sinh học", "Sinh thái học", "Lịch sử khoa học", "Triết học khoa học",
      "Khoa học thiết kế", "Lịch sử môi trường"],
    d: ["Lịch sử nghệ thuật", "Nghệ thuật", "Kiến trúc", "Nghiên cứu đô thị", "Lịch sử đô thị", "Văn học", "Lý luận văn học",
      "Sinh thái, văn học", "Ký hiệu học", "Ngôn ngữ học"]
  };
  // Câu L5–L10 so đáp án với nhãn của cuốn sách (data/landmarks.js).
  var TAGQ = { L5: "time", L6: "voice", L7: "stance", L8: "impact", L9: "take", L10: "scale" };

  // Điểm của một cuốn sách chuyên môn: câu L1 (câu hỏi mang theo) nặng nhất, rồi độ khó (câu 3 đã chọn "Thử thách"),
  // L2–L3 (gần hay khác ngành của người đọc), L4 (cách dẫn dắt), L5–L10 (nhãn của cuốn),
  // loại sách đã chọn ở câu 4/5 (nhóm A hoặc E) và thời gian đọc (câu 2, 18).
  function scoreLandmark(b, ans) {
    var s = 0, reasons = [];
    function hit(qid, pts) { s += pts; reasons.push({ q: qid, pts: pts }); }
    function on(qid) { return ans[qid] && !isNeutral(qid, ans[qid]); }
    if (ans.L1 && b.topic === ans.L1) hit("L1", 8);
    // Câu 3 "Thử thách": ưu tiên sách khó và rất khó, sách dễ bị trừ điểm.
    if (ans.q3 === "c") { if (b.d >= 3) hit("q3", b.d === 3 ? 1.5 : 1); else if (b.d === 1) s -= 1; }
    if (on("L2") && on("L3")) {
      var near = WORK[ans.L2].indexOf(b.g) >= 0;
      if (ans.L3 === "a") { if (near) hit("L3", 2); }
      else if (near) s -= 1.5; else hit("L3", 1);
    }
    if (on("L4") && b.form === ans.L4) hit("L4", 2);
    Object.keys(TAGQ).forEach(function (qid) {
      if (on(qid) && String(b[TAGQ[qid]] || "").indexOf(ans[qid]) >= 0) hit(qid, qid === "L6" && ans.L6 !== "w" ? 2.5 : 1.2);
    });
    var br = branchOf(ans);
    if (br && b.grp === br) s += 1;
    if (ans.q2 === "a") { if (b.pages <= 250) s += 0.5; else if (b.pages > 450) s -= 1.5; }
    if (ans.q2 === "b" && b.pages > 700) s -= 1;
    if (ans.q18 === "b" && b.pages > 500) s -= 1;
    if (ans.q18 === "c") { if (b.pages <= 350) s += 1; else s -= b.pages > 600 ? 3 : 1.5; }
    if (ans.q18 === "d") { if (b.pages > 250) s -= b.pages > 450 ? 4 : 2; }
    if (ans.q19 === "b" && b.vi === false) s -= 1;
    return { score: s, reasons: reasons };
  }
  function rankLandmarks(list, ans) {
    return list.map(function (b) { var r = scoreLandmark(b, ans); return { book: b, score: r.score, reasons: r.reasons }; })
      .sort(function (x, y) { return y.score - x.score || (x.book.d - y.book.d) || (x.book.id < y.book.id ? -1 : 1); });
  }
  function yearOf(b) { var m = String(b.year).match(/\d{4}/); return m ? parseInt(m[0], 10) : 0; }

  // Kết quả của nhánh Sách chuyên môn: cuốn chính và cuốn mới (từ năm 2000) đều lấy trong 100 sách chuyên môn,
  // "Phá lệ" là một cuốn ngoài danh sách bàn đúng câu hỏi ở L1 nhưng bằng hình thức khác.
  // Bộ lọc loại hết sách chuyên môn thì nới câu 20; vẫn hết thì trả null để dùng kết quả thường.
  function recommendLandmark(ans) {
    var relaxed = false, pool = LM.filter(function (b) { return !excluded(b, ans); });
    if (!pool.length) {
      relaxed = true;
      var ans2 = Object.assign({}, ans, { q20: "d" });
      pool = LM.filter(function (b) { return !excluded(b, ans2); });
    }
    if (!pool.length) return null;
    var ranked = rankLandmarks(pool, ans), main = ranked[0];
    // Cuốn 2: sách chuyên môn mới (từ năm 2000) cùng câu hỏi L1; không có thì một cuốn khác cùng câu hỏi;
    // vẫn không có thì cuốn mới hợp nhất.
    function pick2(f) { return ranked.filter(function (e) { return e.book !== main.book && f(e.book); })[0] || null; }
    var fresh = pick2(function (b) { return b.topic === ans.L1 && yearOf(b) >= 2000; });
    if (!fresh) { fresh = pick2(function (b) { return b.topic === ans.L1; }); if (fresh) fresh.older = true; }
    if (!fresh) fresh = pick2(function (b) { return yearOf(b) >= 2000; }) || ranked[1] || null;
    function twScore(b) {
      var s = -(b.h || 0) * 0.5;
      if (ans.q19 === "b" && b.vi === false) s -= 1;
      if ((ans.q18 === "c" || ans.q18 === "d" || ans.q2 === "a") && b.pages > 450) s -= 2;
      return s;
    }
    function byScore(x, y) { return twScore(y) - twScore(x) || x.pages - y.pages; }
    var ok = TW.filter(function (b) { return !excluded(b, ans); });
    var tw = ok.filter(function (b) { return b.topic === ans.L1; }).sort(byScore)[0] || null, other = false;
    // Không cuốn nào cùng câu hỏi qua được bộ lọc: lấy cuốn khác hình thức hợp nhất ở câu hỏi khác.
    if (!tw) { tw = ok.sort(byScore)[0] || null; other = !!tw; }
    return { branch: "L", landmark: true, main: main, fresh: fresh,
      twist: tw ? { book: tw, score: 0, reasons: [], lm: true, other: other } : null,
      next: [], relaxed: relaxed, stretchNote: false, authorNote: null };
  }

  // Câu E10 (tác giả Việt hay nước ngoài) chỉ cộng điểm, không loại sách. Khi gợi ý chính không khớp câu này,
  // nói rõ lý do và chỉ cuốn khớp nhất trong số sách đúng ý (nếu còn cuốn nào qua được bộ lọc).
  function authorNote(main, ranked, ans) {
    var pref = ans.E10;
    if (!main || main.book.br !== "E" || (pref !== "a" && pref !== "b")) return null;
    function fits(b) { return ((b.t || "").split("|")[9] || "").indexOf(pref) >= 0; }
    if (fits(main.book)) return null;
    var ok = ranked.filter(function (e) { return fits(e.book); });
    var all = BOOKS.filter(function (b) { return b.br === "E" && fits(b); }).length;
    return { pref: pref, total: all, left: ok.length, alt: ok.length ? ok[0].book : null };
  }

  // Lý do để hiện cho người chơi: các câu khớp, ưu tiên câu của nhánh và lĩnh vực.
  function explain(entry, ans, max) {
    if (!entry) return [];
    var seen = {};
    return entry.reasons
      .slice()
      // Cùng điểm thì ưu tiên câu của nhánh: chúng nói rõ hơn vì sao cuốn này hợp.
      .sort(function (x, y) { return (y.pts + (y.q[0] === "q" ? 0 : 0.1)) - (x.pts + (x.q[0] === "q" ? 0 : 0.1)); })
      .filter(function (r) { if (seen[r.q]) return false; seen[r.q] = 1; return true; })
      .slice(0, max || 3)
      .map(function (r) { return { q: r.q, key: ans[r.q], label: Q[r.q].decides, answer: optText(r.q, ans[r.q]) }; });
  }

  var api = { init: init, path: path, total: total, landmarkMode: landmarkMode, nextQuestion: nextQuestion, branchOf: branchOf, recommend: recommend,
    explain: explain, excluded: excluded, score: score, readNext: readNext, era: era, BRANCH_QS: BRANCH_QS };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.ReadingQuiz = api;
})(this);
