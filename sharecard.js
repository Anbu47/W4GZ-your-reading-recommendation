// Thẻ kết quả để tải về và đăng (bài đăng 1080×1080, story 1080×1920), cùng kiểu với thẻ
// "Kết quả của tôi" của Your Future Existence trên W4GZ App: nền giấy đá, khung navy mảnh,
// logo W4GZ × Guess what we're building? ở trên, tiêu đề Cormorant Garamond, tranh màu nước
// của nhánh, "Vì sao hợp với tôi", "Thêm hai cuốn" (sách mới và cuốn phá lệ), và chân thẻ Writing4GenZ với motto.
// Hoa văn Đông Sơn như thẻ của Your Future Existence: dải hoa văn (assets/patterns/dong-son-circles.svg) ở lề trên
// và lề dưới, mặt trống đồng (dong-son-drum.svg) mờ sau tiêu đề. Truyền d.pattern = "" để vẽ thẻ không có hoa văn.
// Toạ độ tính bằng pixel của thẻ.
//
//   ReadingCard.mount(el, { lang, title, author, year, art, branch, reasons: [[nhãn, đáp án], ...],
//                           next: [tên sách, ...], file })
window.ReadingCard = (function () {
  var C = { paper: "#F4F1EA", ink: "#14202F", navy: "#2C4463", red: "#B02829", muted: "#736D61", sand: "#EAD9C2" };
  // Màu nền loang sau tranh, theo nhánh (tông màu nước của bộ tranh W4GZ).
  var TINT = { A: "#CFDDEB", B: "#EAD6C0", C: "#EBCFC6", D: "#D6DFEA", E: "#DCE4CF", L: "#E3DCCB" };
  var SERIF = "'Cormorant Garamond', 'Cormorant Garamond Fallback', Georgia, serif";
  var MONO = "'IBM Plex Mono', 'IBM Plex Mono Fallback', ui-monospace, monospace";
  var T = {
    vi: { title: ["Cuốn sách", "tiếp theo của", "tôi"], why: "VÌ SAO HỢP VỚI TÔI", next: "THÊM HAI CUỐN", tag: "GỢI Ý SÁCH" },
    en: { title: ["My", "next", "book"], why: "WHY IT FITS ME", next: "TWO MORE PICKS", tag: "BOOK QUIZ" }
  };
  var BRAND = "Writing4GenZ", MOTTO = "Create narratives worth living.";
  var LOGO = "assets/brand/logo-wordmark.svg", GWWB = "assets/brand/gwwb.webp";

  var imgs = {};
  function load(src) {
    return imgs[src] || (imgs[src] = new Promise(function (res) {
      var i = new Image(); i.onload = function () { res(i); }; i.onerror = function () { res(null); }; i.src = src;
    }));
  }
  // Hoa văn dùng currentColor: đổi sang navy rồi mới biến thành ảnh.
  var pats = {};
  function pattern(name) {
    if (pats[name]) return pats[name];
    var base = (window.ReadingCard && window.ReadingCard.patternBase) || "assets/patterns/";
    return (pats[name] = fetch(base + name + ".svg").then(function (r) { return r.ok ? r.text() : null; }).then(function (svg) {
      if (!svg) return null;
      svg = svg.replace(/currentColor/g, C.navy);
      if (!/^<svg[^>]*\sfill=/.test(svg.trim())) svg = svg.replace("<svg ", '<svg fill="' + C.navy + '" ');
      return load("data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg));
    }).catch(function () { return null; }));
  }
  // Dải hoa văn ở lề ngoài, trên và dưới khung.
  function frieze(g, img, W, H) {
    if (!img) return;
    var h = 20, w = h * img.width / img.height, x0 = 32, x1 = W - 32;
    [6, H - 26].forEach(function (y) {
      g.save(); g.beginPath(); g.rect(x0, y, x1 - x0, h); g.clip();
      for (var x = x0; x < x1; x += w) g.drawImage(img, x, y, w, h);
      g.restore();
    });
  }
  // Mặt trống đồng mờ, giữ trong vùng clip.
  function drum(g, img, cx, cy, d, clip) {
    if (!img) return;
    g.save(); g.beginPath(); g.rect(clip[0], clip[1], clip[2], clip[3]); g.clip(); g.globalAlpha = 0.11;
    g.drawImage(img, cx - d / 2, cy - d / 2, d, d); g.restore();
  }
  function ready(d) {
    var fams = ["500 100px " + SERIF, "italic 500 100px " + SERIF, "400 16px " + MONO, "500 16px " + MONO];
    var fonts = Promise.all(fams.map(function (f) { return document.fonts ? document.fonts.load(f, "Cuốn sách tiếp theo Ữ") : null; })).catch(function () {});
    var pat = d.pattern === undefined ? "frieze+drum" : d.pattern || "";
    return Promise.all([fonts, load(d.logo || LOGO), load(d.gwwb || GWWB), load(d.art),
      pat.indexOf("frieze") >= 0 ? pattern("dong-son-circles") : null, pat.indexOf("drum") >= 0 ? pattern("dong-son-drum") : null]);
  }

  // Chữ mono có giãn chữ (em), căn phải nếu cần.
  function mono(g, s, x, y, fs, col, track, right, weight) {
    g.font = (weight || 400) + " " + fs + "px " + MONO; g.fillStyle = col;
    var gap = fs * track, chars = Array.from(s);
    var w = chars.reduce(function (a, ch) { return a + g.measureText(ch).width + gap; }, 0) - gap;
    var cx = right ? x - w : x;
    chars.forEach(function (ch) { g.fillText(ch, cx, y); cx += g.measureText(ch).width + gap; });
  }
  function setSerif(g, size, italic) { g.font = (italic ? "italic " : "") + "500 " + size + "px " + SERIF; }
  // Chữ serif một dòng, thu nhỏ cho vừa maxW. Trả về bề rộng.
  function serif(g, s, x, y, size, col, italic, maxW) {
    setSerif(g, size, italic);
    var w = g.measureText(s).width;
    if (maxW && w > maxW) { setSerif(g, Math.floor(size * maxW / w), italic); w = g.measureText(s).width; }
    g.fillStyle = col; g.fillText(s, x, y);
    return w;
  }
  // Đoạn serif xuống dòng, tối đa maxLines dòng (dòng cuối có "…" nếu bị cắt). Trả về số dòng.
  function para(g, s, x, y, size, col, maxW, lh, maxLines, italic) {
    setSerif(g, size, italic); g.fillStyle = col;
    var out = [], cur = "";
    String(s).split(/\s+/).forEach(function (w) {
      var t = cur ? cur + " " + w : w;
      if (g.measureText(t).width > maxW && cur) { out.push(cur); cur = w; } else cur = t;
    });
    if (cur) out.push(cur);
    if (out.length > maxLines) {
      out = out.slice(0, maxLines);
      var last = out[maxLines - 1];
      while (last && g.measureText(last + "…").width > maxW) last = last.replace(/\s*\S+$/, "");
      out[maxLines - 1] = last + "…";
    }
    out.forEach(function (l, i) { g.fillText(l, x, y + i * lh); });
    return out.length;
  }
  // Ảnh tô một màu (logo W4GZ là SVG đen).
  function tinted(g, img, x, top, w, col) {
    if (!img) return 0;
    var h = w * img.height / img.width, o = document.createElement("canvas");
    o.width = Math.ceil(w); o.height = Math.ceil(h);
    var og = o.getContext("2d"); og.drawImage(img, 0, 0, w, h);
    og.globalCompositeOperation = "source-in"; og.fillStyle = col; og.fillRect(0, 0, w, h);
    g.drawImage(o, x, top); return h;
  }
  // Vẽ ảnh vừa trong khung, giữ tỉ lệ (như object-fit: contain), căn giữa. Thẻ dùng bản phóng 3 lần
  // có làm nét (assets/deco/hd/); không phóng thêm quá MAX_UP lần để ảnh không bị mờ.
  var MAX_UP = 1.6;
  function fit(img, x, y, w, h) {
    var r = Math.min(w / img.width, h / img.height, MAX_UP), dw = img.width * r, dh = img.height * r;
    return { x: x + (w - dw) / 2, y: y + (h - dh) / 2, w: dw, h: dh };
  }
  // Tranh đặt trên một vệt màu loang vừa với cỡ tranh.
  function artWithWash(g, img, x, y, w, h, col) {
    if (!img) { wash(g, x + w / 2, y + h / 2, w / 2, h / 2, col); return; }
    var f = fit(img, x, y, w, h);
    wash(g, f.x + f.w / 2, f.y + f.h / 2, Math.min(Math.max(f.w, f.h) * 0.72, w * 0.55), Math.min(f.h * 0.66, h * 0.55), col);
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high";
    g.drawImage(img, f.x, f.y, f.w, f.h);
  }
  // Mảng màu loang mềm (như vệt màu nước) đặt sau tranh.
  function wash(g, cx, cy, rx, ry, col) {
    g.save(); g.translate(cx, cy); g.scale(1, ry / rx);
    var gr = g.createRadialGradient(0, 0, rx * 0.15, 0, 0, rx);
    gr.addColorStop(0, col); gr.addColorStop(0.65, col); gr.addColorStop(1, "rgba(244,241,234,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, Math.PI * 2); g.fill(); g.restore();
  }
  function hline(g, x0, x1, y) { g.fillStyle = C.ink; g.fillRect(x0, y, x1 - x0, 1.2); }

  // Khung, logo W4GZ × GWWB ở trên, chân thẻ.
  function chrome(g, W, H, pad, right, logo, gwwb, t) {
    g.fillStyle = C.paper; g.fillRect(0, 0, W, H);
    g.strokeStyle = C.ink; g.lineWidth = 1.2; g.strokeRect(32, 32, W - 64, H - 64);
    var lh = tinted(g, logo, pad, 80, 150, C.navy);
    mono(g, "×", pad + 172, 80 + lh / 2 + 9, 26, C.muted, 0);
    if (gwwb) g.drawImage(gwwb, pad + 206, 44, 100, 100);
    mono(g, t.tag, right, 104, 14, C.red, 0.3, true);
    hline(g, pad, right, 156);
    // Chân thẻ: dải navy trong khung, chữ màu giấy.
    var fy = H - 97;
    g.fillStyle = C.navy; g.fillRect(33, fy, W - 66, H - 33 - fy);
    mono(g, BRAND, pad, fy + 40, 16, C.paper, 0, false, 500);
    mono(g, MOTTO, right, fy + 40, 14, C.sand, 0.1, true);
  }
  function heading(g, t, x, y1, y2, size) {
    serif(g, t.title[0], x, y1, size, C.ink);
    var w = serif(g, t.title[1] + " ", x, y2, size, C.ink);
    serif(g, t.title[2], x + w, y2, size, C.navy, true);
  }
  // "Vì sao hợp với tôi": nhãn mono nhỏ rồi đáp án serif. Đáp án dài thì thu chữ nhỏ lại (tới 85%);
  // vẫn không vừa một dòng thì xuống dòng (tối đa 2), các mục sau dời xuống. Trả về chiều cao đã dùng.
  function reasons(g, rows, x, y, maxW, gap, fs) {
    var yy = y;
    rows.forEach(function (r) {
      g.fillStyle = C.red; g.beginPath(); g.arc(x + 4, yy - 4, 4, 0, Math.PI * 2); g.fill();
      mono(g, String(r[0]).toUpperCase(), x + 16, yy, 12, C.muted, 0.12);
      var size = fs;
      setSerif(g, size);
      while (g.measureText(String(r[1])).width > maxW && size > fs * 0.85) { size -= 1; setSerif(g, size); }
      var lines = para(g, r[1], x, yy + fs + 6, size, C.ink, maxW, size * 1.1, 2);
      yy += gap + (lines - 1) * size * 1.1;
    });
    return yy - y;
  }
  // Ô vuông chỉ cao khoảng 245px cho 3 mục: càng nhiều mục phải xuống dòng thì chữ càng nhỏ. Trả về [gap, cỡ chữ].
  function rowsFit(g, rows, maxW) {
    setSerif(g, 30 * 0.85);
    var wraps = rows.filter(function (r) { return g.measureText(String(r[1])).width > maxW; }).length;
    return wraps >= 2 ? [64, 24] : wraps ? [74, 30] : [78, 30];
  }
  function nextList(g, rows, x, y, maxW, gap, fs, lines) {
    rows.forEach(function (s, i) {
      var yy = y + i * gap;
      mono(g, String(i + 1).padStart(2, "0"), x, yy - 4, 13, C.red, 0);
      para(g, s, x + 40, yy, fs, C.navy, maxW - 40, fs * 1.05, lines || 2, true);
    });
  }

  function draw(canvas, fmt, d) {
    return ready(d).then(function (res) {
      var logo = res[1], gwwb = res[2], art = res[3], fz = res[4], dr = res[5];
      var t = T[d.lang] || T.vi, sq = fmt === "1x1", W = 1080, H = sq ? 1080 : 1920, pad = 71, right = 1008;
      canvas.width = W; canvas.height = H;
      var g = canvas.getContext("2d"); g.textBaseline = "alphabetic";
      chrome(g, W, H, pad, right, logo, gwwb, t);
      frieze(g, fz, W, H);
      var reasonsRows = (d.reasons || []).slice(0, 3), nextRows = (d.next || []).slice(0, 3);
      if (sq) {
        // Trống, tranh và vệt màu vẽ trước, để chữ luôn nằm trên.
        drum(g, dr, 290, 400, 440, [33, 157, 555, 493]);
        artWithWash(g, art, 600, 186, 408, 420, TINT[d.branch] || C.sand);
        heading(g, t, pad, 246, 330, 78);
        var n = para(g, d.title, pad, 432, 60, C.navy, 500, 64, 3, true);
        mono(g, d.author + (d.year ? " · " + d.year : ""), pad + 1, 432 + (n - 1) * 64 + 52, 16, C.ink, 0.06, false, 500);
        g.fillStyle = "rgba(234,217,194,.45)"; g.fillRect(33, 651, W - 66, 983 - 651);
        hline(g, pad, right, 650);
        mono(g, t.why, pad + 1, 692, 14, C.red, 0.3, false, 500);
        var rf = rowsFit(g, reasonsRows, 470);
        reasons(g, reasonsRows, pad, 738, 470, rf[0], rf[1]);
        if (nextRows.length) {
          mono(g, t.next, 600, 692, 14, C.red, 0.3, false, 500);
          nextList(g, nextRows, 600, 750, right - 600, 76, 30);
        }
      } else {
        drum(g, dr, 260, 400, 420, [33, 157, W - 66, 916 - 157]);
        artWithWash(g, art, 300, 430, 708, 470, TINT[d.branch] || C.sand);
        heading(g, t, pad, 286, 386, 96);
        var n2 = para(g, d.title, pad, 1000, 84, C.navy, right - pad, 88, 2, true);
        var ay = 1000 + (n2 - 1) * 88 + 62;
        mono(g, d.author + (d.year ? " · " + d.year : ""), pad + 1, ay, 20, C.ink, 0.06, false, 500);
        var y1 = ay + 50;
        g.fillStyle = "rgba(234,217,194,.45)"; g.fillRect(33, y1, W - 66, H - 97 - y1);
        hline(g, pad, right, y1);
        mono(g, t.why, pad + 1, y1 + 50, 15, C.red, 0.3, false, 500);
        var usedH = reasons(g, reasonsRows, pad, y1 + 100, right - pad, 84, 36);
        if (nextRows.length) {
          var y2 = y1 + 100 + usedH + 20;
          hline(g, pad, right, y2);
          mono(g, t.next, pad + 1, y2 + 50, 15, C.red, 0.3, false, 500);
          // Dàn các dòng "Đọc tiếp" trong khoảng còn lại phía trên chân thẻ.
          var gap = Math.min(96, (H - 97 - 45 - (y2 + 110)) / Math.max(1, nextRows.length - 1));
          nextList(g, nextRows, pad, y2 + 110, right - pad, gap, 38, 1);
        }
      }
    });
  }

  // Khung thẻ: hai nút (bài đăng 1:1, story 9:16) và bản xem trước. Bấm nút là vẽ ảnh và tải về máy,
  // trên điện thoại và máy tính như nhau; người chơi tự đăng ở đâu tuỳ thích.
  var UI = {
    vi: { h: "Thẻ kết quả của bạn", sub: "Tải ảnh thẻ kết quả về máy, rồi đăng ở bất cứ đâu bạn muốn.", post: "Tải ảnh bài đăng", story: "Tải ảnh story", saved: "Đã tải ảnh", alt: "Xem trước thẻ kết quả" },
    en: { h: "Your result card", sub: "Download your result card, then post it wherever you like.", post: "Download post", story: "Download story", saved: "Image downloaded", alt: "Result card preview" }
  };
  function esc(v) { return String(v).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function mount(el, d) {
    if (!el) return;
    api.last = d;
    var u = UI[d.lang] || UI.vi;
    el.innerHTML = '<section class="sharebox"><h2>' + esc(u.h) + '</h2><p>' + esc(u.sub) + '</p>' +
      '<div class="sharebtns"><button class="sharebtn" type="button" data-fmt="1x1"><span class="ic" aria-hidden="true">↓</span>' + esc(u.post) + '<small>1:1</small></button>' +
      '<button class="sharebtn" type="button" data-fmt="9x16"><span class="ic" aria-hidden="true">↓</span>' + esc(u.story) + '<small>9:16</small></button></div>' +
      '<div class="scprevs"><canvas class="scprev sq" width="1080" height="1080" role="img" aria-label="' + esc(u.alt) + ' 1:1"></canvas>' +
      '<canvas class="scprev st" width="1080" height="1920" role="img" aria-label="' + esc(u.alt) + ' 9:16"></canvas></div>' +
      '<p class="shmsg" aria-live="polite"></p></section>';
    // Xem trước cả hai cỡ: ảnh bài đăng (vuông) và ảnh story (dọc), cao bằng nhau.
    var cvs = { "1x1": el.querySelector(".scprev.sq"), "9x16": el.querySelector(".scprev.st") }, msg = el.querySelector(".shmsg");
    var drawn = { "1x1": draw(cvs["1x1"], "1x1", d), "9x16": draw(cvs["9x16"], "9x16", d) };
    Array.prototype.forEach.call(el.querySelectorAll(".sharebtn"), function (b) {
      b.onclick = function () {
        var fmt = b.dataset.fmt, name = (d.file || "w4gz-cuon-sach-tiep-theo") + "-" + fmt + ".png";
        drawn[fmt].then(function () { cvs[fmt].toBlob(function (blob) {
          if (!blob) return;
          var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name;
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
          msg.textContent = u.saved + ": " + name;
          if (d.onSave) d.onSave(fmt);
        }, "image/png"); });
      };
    });
  }
  var api = { draw: draw, mount: mount, last: null };
  return api;
})();
