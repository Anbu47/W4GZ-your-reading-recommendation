// =====================================================================
// W4GZ line-breaking for Vietnamese and English text.
//
// Browsers break Vietnamese between any two syllables, which splits words
// ("nhà / văn", "thay / thế"), names ("Hy / Vọng") and numbers from their
// units ("77 / nhà văn"). This file keeps those together by turning the
// spaces inside them into no-break spaces (U+00A0), on every text node of
// the page, including text the games render later (MutationObserver).
//
// What is kept on one line, strongest first:
//   4  Vietnamese compound words (shared/vi-words.js): never split
//   3  proper names
//   2  a number and the word after it; a word and a following ·, —, –, /
//   1  short function words and the word after them (và, của, the, of…);
//      the last two words of a paragraph (no one-word last line)
// No glued run may grow past MAX_RUN characters: weaker glue is released
// first, so narrow screens still wrap instead of overflowing. Compound words
// are only released in a run longer than MAX_HARD (never in practice).
//
// Opt out on an element with data-typo="off". Layout comes first: this only
// polishes where lines break, it does not fix a column that is too narrow.
// =====================================================================
(function () {
  "use strict";

  var NB = " ";
  var MAX_RUN = 26, MAX_HARD = 40;
  var WORDS = new Set((window.W4GZ_VI_WORDS || []).filter(function (w) { return w.length <= 24; }));
  var FUNC = new Set(("và của là có cho với các những một mỗi để từ khi mà thì đã sẽ đang không chưa rất bị được ở trong " +
    "ra vào lên xuống tới đến bằng như nếu vì do theo về hay hoặc nhưng nên cũng vẫn đều chỉ " +
    "a an the of to in on at by for with and or but if as is are was be my your our I").split(" "));
  var LETTER = /[A-Za-zÀ-ỹĐđ0-9]/;
  var UPPER = /^[A-ZÀÁẠẢÃÂẦẤẬẨẪĂẰẮẶẲẴÈÉẸẺẼÊỀẾỆỂỄÌÍỊỈĨÒÓỌỎÕÔỒỐỘỔỖƠỜỚỢỞỠÙÚỤỦŨƯỪỨỰỬỮỲÝỴỶỸĐ]/;
  var SKIP = /^(SCRIPT|STYLE|TEXTAREA|INPUT|SELECT|OPTION|CODE|PRE|KBD|SAMP|SVG|TITLE)$/;
  var BLOCK = /^(P|LI|H1|H2|H3|H4|H5|DD|DT|FIGCAPTION|BLOCKQUOTE|LABEL|TD|TH|SUMMARY|DIV|BUTTON)$/;

  function core(tok) { return tok.replace(/^[^A-Za-zÀ-ỹĐđ0-9]+|[^A-Za-zÀ-ỹĐđ0-9%]+$/g, ""); }
  function isUpperWord(tok) { var c = core(tok); return c.length > 0 && UPPER.test(c) && c !== c.toUpperCase(); }
  function endsSentence(tok) { return /[.!?:;…]["”’)]*$/.test(tok); }

  // Returns the string with chosen spaces replaced by no-break spaces.
  // `widow` = glue the last two words (text node ends its block).
  function fix(text, widow) {
    if (text.indexOf(" ") < 0 || !LETTER.test(text)) return text;
    var parts = text.split(/( +)/);            // words at even indexes, spaces at odd
    var n = parts.length;
    if (n < 3) return text;
    var glue = new Array(n).fill(0);            // strength for each space index
    var allCaps = text.replace(/[^A-Za-zÀ-ỹĐđ]/g, "").length > 3 && text === text.toUpperCase();
    var lower = parts.map(function (p, i) { return i % 2 ? "" : core(p).toLowerCase(); });

    function setRange(from, to, s) { for (var k = from + 1; k < to; k += 2) if (parts[k] === " ") glue[k] = Math.max(glue[k], s); }

    for (var i = 0; i < n; i += 2) {
      var w = parts[i];
      if (!w) continue;
      // compound words: longest first (4..2 syllables)
      for (var len = 4; len >= 2; len--) {
        var j = i + 2 * (len - 1);
        if (j >= n) continue;
        var seq = [], ok = true;
        for (var k = i; k <= j; k += 2) { if (parts[k + 1] && k < j && parts[k + 1] !== " ") { ok = false; break; } if (k < j && endsSentence(parts[k])) { ok = false; break; } seq.push(lower[k]); }
        if (ok && WORDS.has(seq.join(" "))) { setRange(i, j, 4); break; }
      }
      var next = parts[i + 2];
      if (next === undefined) continue;
      // proper names: Capitalised Word Sequences (2–3 words), not in ALL-CAPS text
      if (!allCaps && isUpperWord(w) && isUpperWord(next) && !endsSentence(w)) glue[i + 1] = Math.max(glue[i + 1], 3);
      // number + unit
      if (/^[\d][\d.,]*%?$/.test(core(w)) && core(w) === w && core(next).length <= 12) glue[i + 1] = Math.max(glue[i + 1], 2);
      // word + separator (·, —, –, /, :) so a line never starts with one
      if (/^[·—–\/]$/.test(next)) glue[i + 1] = Math.max(glue[i + 1], 2);
      // short function word + next word
      // (not into another function word: chains like "này được phát triển" made lines end far too early)
      if (FUNC.has(lower[i]) && !FUNC.has(lower[i + 2]) && w === core(w) && !endsSentence(w) && core(next).length <= 14) glue[i + 1] = Math.max(glue[i + 1], 1);
    }
    // no one-word last line in a paragraph
    if (widow) {
      for (var t = n - 2; t > 0; t -= 2) {
        if (parts[t] === " " && parts[t + 1] && parts[t - 1]) { if (core(parts[t + 1]).length <= 12) glue[t] = Math.max(glue[t], 1); break; }
      }
    }
    // keep runs short enough to wrap: release weak glue first, then medium
    for (var strength = 1; strength <= 4; strength++) {
      var runStart = 0, runLen = 0, cap = strength < 4 ? MAX_RUN : MAX_HARD;
      for (var q = 0; q < n; q++) {
        if (q % 2 === 0) { runLen += parts[q].length; continue; }
        if (!glue[q]) { runStart = q; runLen = 0; continue; }
        runLen += 1;
        if (runLen > cap) {
          // release the weakest glue in this run (at or below `strength`)
          for (var r = q; r > runStart; r -= 2) if (glue[r] && glue[r] <= strength) { glue[r] = 0; break; }
          // recount from the released point
          runLen = 0; for (var s2 = q; s2 > runStart && glue[s2]; s2 -= 1) runLen += parts[s2].length;
        }
      }
    }
    var out = "";
    for (var z = 0; z < n; z++) out += (z % 2 && glue[z]) ? NB : parts[z];
    return out;
  }

  function skipped(el) {
    for (var e = el; e && e !== document.body; e = e.parentElement) {
      if (SKIP.test(e.tagName) || e.isContentEditable || (e.dataset && e.dataset.typo === "off")) return true;
    }
    return false;
  }

  function blockOf(el) { for (var e = el; e && e !== document.body; e = e.parentElement) if (BLOCK.test(e.tagName)) return e; return null; }
  function lastTextIn(block) {
    var w = document.createTreeWalker(block, NodeFilter.SHOW_TEXT), last = null, node;
    while ((node = w.nextNode())) if (node.nodeValue.trim()) last = node;
    return last;
  }

  var done = new WeakMap();                     // text node -> value we produced
  function processNode(node) {
    var v = node.nodeValue;
    if (!v || done.get(node) === v || !node.parentElement || skipped(node.parentElement)) return;
    var block = blockOf(node.parentElement);
    var widow = !!block && block.textContent.trim().length > 30 && lastTextIn(block) === node;
    var f = fix(v, widow);
    if (f !== v) node.nodeValue = f;
    done.set(node, f);
  }
  function processTree(root) {
    if (!root) return;
    if (root.nodeType === 3) { processNode(root); return; }
    if (root.nodeType !== 1 || skipped(root)) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), node, list = [];
    while ((node = w.nextNode())) list.push(node);
    list.forEach(processNode);
  }

  // Changes are processed on the next frame, after the games' own code
  // (e.g. Trust and Hope's translation) has updated the same text.
  var pending = new Set(), scheduled = false;
  function schedule(n) {
    pending.add(n);
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(function () {
      scheduled = false;
      var list = Array.from(pending); pending.clear();
      list.forEach(function (x) { if (x.isConnected) processTree(x); });
    });
  }


  // The motto ("Create narratives worth living.") stays on one line: where it is wider than its box
  // (phones), its font size shrinks just enough to fit, instead of wrapping. Mark an element with
  // class "w4gz-motto"; its CSS font size is the largest it may be.
  function fitMottos() {
    document.querySelectorAll(".w4gz-motto").forEach(function (el) {
      el.style.fontSize = "";
      var w = el.clientWidth;
      if (!w || el.scrollWidth <= w) return;
      var fs = parseFloat(getComputedStyle(el).fontSize);
      el.style.fontSize = Math.max(11, Math.floor(fs * w / el.scrollWidth * 10) / 10 - 0.2) + "px";
    });
  }
  var fitQueued = false;
  function queueFit() { if (fitQueued) return; fitQueued = true; requestAnimationFrame(function () { fitQueued = false; fitMottos(); }); }

  function start() {
    // first pass on the next frame, after the pages' own scripts (e.g. translation) ran
    schedule(document.body);
    queueFit();
    window.addEventListener("resize", queueFit);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(queueFit);
    new MutationObserver(function (records) {
      queueFit();
      records.forEach(function (m) {
        if (m.type === "characterData") schedule(m.target);
        else m.addedNodes.forEach(function (a) { schedule(a); });
        // a node appended at the end can change which text ends the paragraph
        if (m.type === "childList" && m.target.nodeType === 1) { var b = blockOf(m.target); if (b) { var l = lastTextIn(b); if (l) { done.delete(l); schedule(l); } } }
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  window.W4GZ_TYPO = { fix: fix, fitMottos: fitMottos };
  // iOS Safari shows :active (the pressed state of buttons) only on pages that listen for touches.
  document.addEventListener("touchstart", function () {}, { passive: true });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
