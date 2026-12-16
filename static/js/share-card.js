(function () {
  "use strict";

  var MIN_SELECTION_CHARS = 6;
  var CARD_WIDTH = 540;
  var CARD_OUTER_PAD = 32;
  var CARD_INNER_PAD_X = 34;
  var CARD_INNER_WIDTH = CARD_WIDTH - CARD_OUTER_PAD * 2 - CARD_INNER_PAD_X * 2;
  var SINGLE_CARD_MAX_BODY_H = 620;
  var PAGE_BODY_BUDGET = 530;
  var PAGED_CARD_MIN_H = 720;
  var MAX_CARD_LOGICAL_HEIGHT = 4200;
  var DPR = 2;

  var THEMES = {
    paper: {
      bgTop: "#f2ece1",
      bgBottom: "#e7dece",
      cardBg: "#fcfaf5",
      cardBorder: "rgba(128, 108, 82, 0.18)",
      shadow: "0 14px 30px rgba(44, 34, 22, 0.11)",
      accent: "#aa4f43",
      ink: "#243442",
      heading: "#1c2c3a",
      muted: "#65727d",
      subtle: "#8a949d",
      divider: "rgba(36, 52, 66, 0.11)",
      quoteGlyph: "rgba(170, 79, 67, 0.22)",
      quoteBg: "#f5efe5",
      codeBg: "#f6f8fa",
      codeHeaderBg: "#edf1f4",
      codeBorder: "#dde3e9",
      codeHeaderText: "#738290",
      codeInk: "#34495a",
      inlineCodeBg: "#f1ede4",
      inlineCodeInk: "#9d4438",
      inlineCodeBorder: "#e2dacd",
      tableHeadBg: "#f1ece2",
      tableBorder: "#e0d8cb",
      isDark: false
    },
    dark: {
      bgTop: "#0e131a",
      bgBottom: "#171f2b",
      cardBg: "#1b2330",
      cardBorder: "rgba(255, 255, 255, 0.10)",
      shadow: "0 16px 34px rgba(0, 0, 0, 0.42)",
      accent: "#df7a6c",
      ink: "#e4ecf3",
      heading: "#f4f7fa",
      muted: "#9aa8b8",
      subtle: "#788898",
      divider: "rgba(255, 255, 255, 0.11)",
      quoteGlyph: "rgba(223, 122, 108, 0.28)",
      quoteBg: "#212b3a",
      codeBg: "#131922",
      codeHeaderBg: "#19222e",
      codeBorder: "#2a3545",
      codeHeaderText: "#8f9eae",
      codeInk: "#d5e0ea",
      inlineCodeBg: "#252f3e",
      inlineCodeInk: "#f09a8e",
      inlineCodeBorder: "#384658",
      tableHeadBg: "#222c3b",
      tableBorder: "#303c4d",
      isDark: true
    },
    clean: {
      bgTop: "#eef1f5",
      bgBottom: "#e4e9f0",
      cardBg: "#ffffff",
      cardBorder: "rgba(29, 43, 54, 0.10)",
      shadow: "0 14px 30px rgba(20, 32, 44, 0.09)",
      accent: "#aa4f43",
      ink: "#1d2b36",
      heading: "#15222d",
      muted: "#5f6e7c",
      subtle: "#8794a0",
      divider: "rgba(29, 43, 54, 0.10)",
      quoteGlyph: "rgba(170, 79, 67, 0.20)",
      quoteBg: "#f7f8fa",
      codeBg: "#f6f8fa",
      codeHeaderBg: "#edf1f4",
      codeBorder: "#dfe5ea",
      codeHeaderText: "#758391",
      codeInk: "#34495a",
      inlineCodeBg: "#f2f4f7",
      inlineCodeInk: "#9d4438",
      inlineCodeBorder: "#e1e6eb",
      tableHeadBg: "#f4f6f8",
      tableBorder: "#e2e6eb",
      isDark: false
    }
  };

  function isChinesePage() {
    var lang = (document.documentElement.lang || "").toLowerCase();
    return lang.indexOf("zh") === 0;
  }

  function labels() {
    if (isChinesePage()) {
      return {
        copyText: "复制",
        copiedText: "已复制",
        copyLink: "原文定位链接",
        linkCopied: "已复制链接",
        makeCard: "生成卡片",
        fullPostBtn: "生成全文卡片",
        modalTitle: "分享卡片",
        close: "关闭",
        prevPage: "上一页",
        nextPage: "下一页",
        themePaper: "暖纸",
        themeDark: "暗夜",
        themeClean: "纯白",
        copyImage: "复制图片",
        copyCurrentPage: "复制当前页",
        imageCopied: "已复制图片",
        copyUnsupported: "请使用保存图片或长按保存",
        saveImage: "保存图片",
        saveCurrentPage: "保存当前页",
        downloadAllZip: function (n) { return "打包下载全部 (" + n + ")"; },
        packingProgress: function (i, n) { return "正在打包 " + i + " / " + n + "…"; },
        packedDone: function (n) { return "已打包下载 " + n + " 张卡片"; },
        packFailed: "打包失败，请尝试保存单页",
        rendering: "正在渲染卡片…",
        paginating: "正在排版分页…",
        renderError: "卡片渲染失败，请重试",
        mobileHint: "手机端也可长按图片直接保存",
        toolbarAria: "选中文本操作"
      };
    }
    return {
      copyText: "Copy",
      copiedText: "Copied",
      copyLink: "Copy link",
      linkCopied: "Link copied",
      makeCard: "Share card",
      fullPostBtn: "Full-post cards",
      modalTitle: "Share Card",
      close: "Close",
      prevPage: "Previous page",
      nextPage: "Next page",
      themePaper: "Paper",
      themeDark: "Dark",
      themeClean: "Clean",
      copyImage: "Copy image",
      copyCurrentPage: "Copy page",
      imageCopied: "Image copied",
      copyUnsupported: "Use Save PNG or long-press image",
      saveImage: "Save PNG",
      saveCurrentPage: "Save page",
      downloadAllZip: function (n) { return "Download ZIP (" + n + ")"; },
      packingProgress: function (i, n) { return "Packing " + i + " / " + n + "…"; },
      packedDone: function (n) { return "Downloaded " + n + " cards (ZIP)"; },
      packFailed: "ZIP export failed, try saving individual pages",
      rendering: "Rendering card…",
      paginating: "Paginating cards…",
      renderError: "Could not render card, please try again",
      mobileHint: "On mobile, you can also long-press the image to save",
      toolbarAria: "Selected text actions"
    };
  }

  function isMobileViewport() {
    return window.innerWidth <= 767 ||
      (window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
  }

  function fontStack() {
    return '-apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", "Source Han Sans SC", "Microsoft YaHei", "Segoe UI", Arial, sans-serif';
  }

  function monoFontStack() {
    return 'ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, "Liberation Mono", monospace';
  }

  function clampRangeToElement(range, rootEl) {
    if (!range || range.collapsed) return null;
    if (range.intersectsNode && !range.intersectsNode(rootEl)) {
      return null;
    }
    var rootRange = document.createRange();
    rootRange.selectNodeContents(rootEl);

    var clamped = range.cloneRange();
    try {
      if (clamped.compareBoundaryPoints(Range.START_TO_START, rootRange) < 0) {
        clamped.setStart(rootRange.startContainer, rootRange.startOffset);
      }
      if (clamped.compareBoundaryPoints(Range.END_TO_END, rootRange) > 0) {
        clamped.setEnd(rootRange.endContainer, rootRange.endOffset);
      }
    } catch (err) {
      return null;
    }
    if (clamped.collapsed) return null;
    return clamped;
  }

  function closestWithin(node, selector, boundary) {
    var el = node && node.nodeType === 1 ? node : (node ? node.parentElement : null);
    while (el && el !== boundary) {
      if (el.matches && el.matches(selector)) return el;
      el = el.parentElement;
    }
    return null;
  }

  function extractPlainText(range, options) {
    var excludeMath = options && options.excludeMath;
    var frag = range.cloneContents();
    var wrapper = document.createElement("div");
    wrapper.appendChild(frag);

    var mjxContainers = wrapper.querySelectorAll("mjx-container");
    for (var i = 0; i < mjxContainers.length; i++) {
      var container = mjxContainers[i];
      if (excludeMath) {
        if (container.parentNode) {
          var br = document.createElement("br");
          container.parentNode.replaceChild(br, container);
        }
        continue;
      }
      var visualMath = container.querySelector("mjx-math");
      var assistive = container.querySelector("mjx-assistive-mml, .mjx-assistive-mml");
      var visualText = visualMath ? (visualMath.textContent || "").trim() : "";
      if (visualText && assistive) {
        assistive.parentNode.removeChild(assistive);
      } else if (!visualText && assistive) {
        var span = document.createElement("span");
        span.textContent = (assistive.textContent || "").replace(/\s+/g, " ").trim();
        container.parentNode.replaceChild(span, container);
      }
    }

    var junkSelector = excludeMath
      ? "mjx-assistive-mml, .mjx-assistive-mml, .math-display, script, style, .lntd:first-child"
      : "mjx-assistive-mml, .mjx-assistive-mml, script, style, .lntd:first-child";
    var junk = wrapper.querySelectorAll(junkSelector);
    for (var j = 0; j < junk.length; j++) {
      if (junk[j].parentNode) junk[j].parentNode.removeChild(junk[j]);
    }

    var BLOCK_TAGS = {
      P: 1, DIV: 1, SECTION: 1, ARTICLE: 1, BLOCKQUOTE: 1,
      H1: 1, H2: 1, H3: 1, H4: 1, H5: 1, H6: 1,
      PRE: 1, UL: 1, OL: 1, TABLE: 1
    };
    var LINE_TAGS = { LI: 1, TR: 1 };

    var chunks = [];
    function walk(node, inPre) {
      if (node.nodeType === 3) {
        chunks.push(inPre ? node.nodeValue : node.nodeValue.replace(/[ \t\r\n]+/g, " "));
        return;
      }
      if (node.nodeType !== 1) return;
      var tag = node.tagName;
      if (tag === "BR") {
        chunks.push("\n");
        return;
      }
      var nextPre = inPre || tag === "PRE";
      if ((BLOCK_TAGS[tag] || LINE_TAGS[tag]) && chunks.length > 0) {
        chunks.push(BLOCK_TAGS[tag] ? "\n\n" : "\n");
      }
      for (var c = node.firstChild; c; c = c.nextSibling) {
        walk(c, nextPre);
      }
      if (tag === "TD" || tag === "TH") {
        chunks.push("  ");
      }
      if (BLOCK_TAGS[tag] || LINE_TAGS[tag]) {
        chunks.push(BLOCK_TAGS[tag] ? "\n\n" : "\n");
      }
    }
    walk(wrapper, false);

    var lines = chunks.join("").split("\n");
    var cleaned = [];
    for (var k = 0; k < lines.length; k++) {
      var line = lines[k].replace(/[ \t]+/g, " ").trim();
      if (line) {
        cleaned.push(line);
      } else if (cleaned.length > 0 && cleaned[cleaned.length - 1] !== "") {
        cleaned.push("");
      }
    }
    return cleaned.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  }

  function hasVisualContent(range) {
    var frag = range.cloneContents();
    if (frag.querySelector && frag.querySelector("img, mjx-container, pre, table, blockquote, svg")) {
      return true;
    }
    return false;
  }

  function detectCodeLang(el) {
    if (!el) return "CODE";
    var codeEl = el.matches && el.matches("code") ? el : el.querySelector("code[data-lang], code");
    var raw = "";
    if (codeEl) {
      raw = codeEl.getAttribute("data-lang") || "";
      if (!raw && codeEl.className) {
        var m = String(codeEl.className).match(/language-([a-zA-Z0-9_+-]+)/);
        if (m) raw = m[1];
      }
    }
    raw = raw.trim().toLowerCase();
    if (!raw || raw === "text" || raw === "plaintext" || raw === "txt" || raw === "fallback") {
      return "CODE";
    }
    return raw.toUpperCase();
  }

  function buildCodeBlockNode(sourceEl, fallbackLang) {
    var lang = detectCodeLang(sourceEl);
    if (lang === "CODE" && fallbackLang) lang = fallbackLang;

    var lntds = sourceEl.querySelectorAll ? sourceEl.querySelectorAll("table.lntable .lntd") : [];
    var codeSource = null;
    if (lntds.length >= 2) {
      codeSource = lntds[lntds.length - 1].querySelector("pre, code") || lntds[lntds.length - 1];
    } else if (sourceEl.querySelector) {
      codeSource = sourceEl.querySelector("pre > code") || sourceEl.querySelector("pre") || sourceEl;
    } else {
      codeSource = sourceEl;
    }

    var clonedCode = codeSource.cloneNode(true);
    var lineSpans = clonedCode.querySelectorAll ? clonedCode.querySelectorAll(".lnt") : [];
    for (var i = 0; i < lineSpans.length; i++) {
      if (lineSpans[i].parentNode) lineSpans[i].parentNode.removeChild(lineSpans[i]);
    }

    var block = document.createElement("div");
    block.className = "sc-code-block";

    var header = document.createElement("div");
    header.className = "sc-code-header";
    header.textContent = lang;

    var pre = document.createElement("pre");
    pre.className = "sc-code-pre";
    var code = document.createElement("code");
    if (clonedCode.tagName === "CODE") {
      while (clonedCode.firstChild) code.appendChild(clonedCode.firstChild);
    } else if (clonedCode.tagName === "PRE") {
      var innerCode = clonedCode.querySelector("code");
      var src = innerCode || clonedCode;
      while (src.firstChild) code.appendChild(src.firstChild);
    } else {
      while (clonedCode.firstChild) code.appendChild(clonedCode.firstChild);
    }

    if (code.firstChild && code.firstChild.nodeType === 3) {
      code.firstChild.nodeValue = code.firstChild.nodeValue.replace(/^\n+/, "");
    }
    if (code.lastChild && code.lastChild.nodeType === 3) {
      code.lastChild.nodeValue = code.lastChild.nodeValue.replace(/\n+$/, "");
    }

    pre.appendChild(code);
    block.appendChild(header);
    block.appendChild(pre);
    return block;
  }

  function normalizeRichWork(work) {
    var removeNodes = work.querySelectorAll("script, style, mjx-assistive-mml, .mjx-assistive-mml, math, .header-link, .anchor");
    for (var r = 0; r < removeNodes.length; r++) {
      if (removeNodes[r].closest && removeNodes[r].closest("svg")) continue;
      if (removeNodes[r].parentNode) removeNodes[r].parentNode.removeChild(removeNodes[r]);
    }

    var codeContainers = work.querySelectorAll(".highlight, figure.highlight");
    for (var c = 0; c < codeContainers.length; c++) {
      var cc = codeContainers[c];
      if (!cc.parentNode) continue;
      cc.parentNode.replaceChild(buildCodeBlockNode(cc, null), cc);
    }

    var standalonePres = work.querySelectorAll("pre");
    for (var sp = 0; sp < standalonePres.length; sp++) {
      var preEl = standalonePres[sp];
      if (!preEl.parentNode || closestWithin(preEl, ".sc-code-block", work)) continue;
      var parentTable = closestWithin(preEl, "table.lntable", work);
      if (parentTable && parentTable.parentNode) {
        parentTable.parentNode.replaceChild(buildCodeBlockNode(parentTable, null), parentTable);
      } else {
        preEl.parentNode.replaceChild(buildCodeBlockNode(preEl, null), preEl);
      }
    }

    var leftTables = work.querySelectorAll("table.lntable");
    for (var lt = 0; lt < leftTables.length; lt++) {
      var tbl = leftTables[lt];
      if (tbl.parentNode) tbl.parentNode.replaceChild(buildCodeBlockNode(tbl, null), tbl);
    }

    var imgs = work.querySelectorAll("img");
    for (var im = 0; im < imgs.length; im++) {
      var img = imgs[im];
      var parentLink = img.parentElement;
      if (parentLink && parentLink.tagName === "A" && parentLink.parentNode) {
        parentLink.parentNode.replaceChild(img, parentLink);
      }
      img.removeAttribute("width");
      img.removeAttribute("height");
      img.removeAttribute("loading");
      img.removeAttribute("srcset");
    }

    var dataTables = work.querySelectorAll("table");
    for (var dt = 0; dt < dataTables.length; dt++) {
      var tEl = dataTables[dt];
      if (closestWithin(tEl, ".sc-code-block", work) || closestWithin(tEl, ".sc-table-wrap", work)) continue;
      var tWrap = document.createElement("div");
      tWrap.className = "sc-table-wrap";
      tEl.parentNode.replaceChild(tWrap, tEl);
      tWrap.appendChild(tEl);
    }

    // Wrap stray top-level text or inline nodes in <p> so pagination handles every child uniformly
    var child = work.firstChild;
    while (child) {
      var next = child.nextSibling;
      var isStrayText = child.nodeType === 3 && child.nodeValue.trim();
      var isInlineEl = child.nodeType === 1 && /^(SPAN|A|STRONG|EM|CODE|MJX-CONTAINER|IMG)$/.test(child.tagName);
      if (isStrayText || isInlineEl) {
        var p = document.createElement("p");
        work.insertBefore(p, child);
        p.appendChild(child);
        while (p.nextSibling && (
          (p.nextSibling.nodeType === 3 && p.nextSibling.nodeValue.trim()) ||
          (p.nextSibling.nodeType === 1 && /^(SPAN|A|STRONG|EM|CODE|MJX-CONTAINER)$/.test(p.nextSibling.tagName))
        )) {
          p.appendChild(p.nextSibling);
        }
        next = p.nextSibling;
      } else if (child.nodeType !== 1) {
        work.removeChild(child);
      }
      child = next;
    }

    var empties = work.querySelectorAll("p, div, h1, h2, h3, h4, h5, h6, li");
    for (var em = empties.length - 1; em >= 0; em--) {
      var node = empties[em];
      if (node.classList.contains("sc-code-block") || node.classList.contains("sc-code-header") || node.classList.contains("sc-table-wrap")) continue;
      if (!node.textContent.trim() && !node.querySelector("img, svg, mjx-container")) {
        if (node.parentNode) node.parentNode.removeChild(node);
      }
    }

    return work;
  }

  function buildRichSelectionFragment(range, contentRoot) {
    var frag = range.cloneContents();
    var work = document.createElement("div");
    work.appendChild(frag);

    var ancestor = range.commonAncestorContainer;
    var ancHighlight = closestWithin(ancestor, ".highlight, figure.highlight", contentRoot);
    var ancPre = closestWithin(ancestor, "pre", contentRoot);
    var ancLntable = closestWithin(ancestor, "table.lntable", contentRoot);

    if ((ancHighlight || ancPre || ancLntable) && !work.querySelector(".highlight, figure.highlight, pre, table.lntable")) {
      var langHint = detectCodeLang(ancHighlight || ancPre || ancLntable);
      var codeBlock = buildCodeBlockNode(work, langHint);
      work.innerHTML = "";
      work.appendChild(codeBlock);
    } else {
      var ancQuote = closestWithin(ancestor, "blockquote", contentRoot);
      if (ancQuote && !work.querySelector("blockquote")) {
        var bq = document.createElement("blockquote");
        while (work.firstChild) bq.appendChild(work.firstChild);
        work.appendChild(bq);
      } else {
        var ancHeading = closestWithin(ancestor, "h1, h2, h3, h4, h5, h6", contentRoot);
        if (ancHeading && !work.querySelector("h1, h2, h3, h4, h5, h6")) {
          var hd = document.createElement(ancHeading.tagName.toLowerCase());
          while (work.firstChild) hd.appendChild(work.firstChild);
          work.appendChild(hd);
        } else {
          var ancMathDisplay = closestWithin(ancestor, ".math-display", contentRoot);
          if (ancMathDisplay && !work.querySelector(".math-display")) {
            var md = document.createElement("div");
            md.className = "math-display";
            while (work.firstChild) md.appendChild(work.firstChild);
            work.appendChild(md);
          } else {
            var ancList = closestWithin(ancestor, "ul, ol", contentRoot);
            if (ancList && !work.querySelector("ul, ol") && work.querySelector("li")) {
              var lst = document.createElement(ancList.tagName.toLowerCase());
              while (work.firstChild) lst.appendChild(work.firstChild);
              work.appendChild(lst);
            }
          }
        }
      }
    }

    return normalizeRichWork(work);
  }

  function buildFullPostFragment(contentEl) {
    var work = document.createElement("div");
    for (var i = 0; i < contentEl.childNodes.length; i++) {
      var clone = contentEl.childNodes[i].cloneNode(true);
      if (clone.nodeType === 8) continue;
      work.appendChild(clone);
    }
    return normalizeRichWork(work);
  }

  function svgTextToDataUrl(svgText) {
    var encoded = btoa(unescape(encodeURIComponent(svgText)));
    return "data:image/svg+xml;base64," + encoded;
  }

  function rasterizeImageToDataUrl(absUrl) {
    return new Promise(function (resolve) {
      var img = new Image();
      if (absUrl.indexOf(window.location.origin) !== 0) {
        img.crossOrigin = "anonymous";
      }
      img.onload = function () {
        try {
          var nw = img.naturalWidth || img.width || 600;
          var nh = img.naturalHeight || img.height || 400;
          var scale = nw > 1200 ? 1200 / nw : 1;
          var w = Math.max(1, Math.round(nw * scale));
          var h = Math.max(1, Math.round(nh * scale));
          var c = document.createElement("canvas");
          c.width = w;
          c.height = h;
          var cx = c.getContext("2d");
          cx.drawImage(img, 0, 0, w, h);
          resolve(c.toDataURL("image/png"));
        } catch (err) {
          resolve(null);
        }
      };
      img.onerror = function () { resolve(null); };
      img.src = absUrl;
    });
  }

  function inlineAllImages(rootEl) {
    var imgs = rootEl.querySelectorAll("img");
    if (!imgs.length) return Promise.resolve();

    var tasks = [];
    for (var i = 0; i < imgs.length; i++) {
      (function (imgEl) {
        var rawSrc = imgEl.getAttribute("src") || "";
        if (!rawSrc || rawSrc.indexOf("data:") === 0) return;
        var absUrl;
        try {
          absUrl = new URL(rawSrc, window.location.href).href;
        } catch (e) {
          absUrl = rawSrc;
        }

        var isSvg = /\.svg(\?.*)?$/i.test(absUrl);
        if (isSvg && absUrl.indexOf(window.location.origin) === 0) {
          tasks.push(
            fetch(absUrl)
              .then(function (res) { return res.ok ? res.text() : Promise.reject(new Error("svg fetch")); })
              .then(function (svgText) { imgEl.setAttribute("src", svgTextToDataUrl(svgText)); })
              .catch(function () {
                return rasterizeImageToDataUrl(absUrl).then(function (dataUrl) {
                  if (dataUrl) imgEl.setAttribute("src", dataUrl);
                });
              })
          );
        } else {
          tasks.push(
            rasterizeImageToDataUrl(absUrl).then(function (dataUrl) {
              if (dataUrl) {
                imgEl.setAttribute("src", dataUrl);
              } else {
                var alt = imgEl.getAttribute("alt") || "Image";
                var ph = document.createElement("div");
                ph.className = "sc-img-fallback";
                ph.textContent = "[ " + alt + " ]";
                if (imgEl.parentNode) imgEl.parentNode.replaceChild(ph, imgEl);
              }
            })
          );
        }
      }(imgs[i]));
    }
    return Promise.all(tasks);
  }

  function buildCardStyles(t) {
    var dark = t.isDark;
    return [
      "* { box-sizing: border-box; }",
      ".sc-root { width: " + CARD_WIDTH + "px; padding: " + CARD_OUTER_PAD + "px; background: linear-gradient(180deg, " + t.bgTop + " 0%, " + t.bgBottom + " 100%); font-family: " + fontStack() + "; color: " + t.ink + "; -webkit-font-smoothing: antialiased; }",
      ".sc-root.sc-root-paged { min-height: " + PAGED_CARD_MIN_H + "px; display: flex; flex-direction: column; }",
      ".sc-card { width: 100%; background: " + t.cardBg + "; border: 1px solid " + t.cardBorder + "; border-radius: 20px; box-shadow: " + t.shadow + "; padding: 32px " + CARD_INNER_PAD_X + "px 28px; }",
      ".sc-root-paged .sc-card { flex: 1 1 auto; display: flex; flex-direction: column; }",
      ".sc-body { font-size: 16.5px; line-height: 1.78; color: " + t.ink + "; word-break: break-word; overflow-wrap: break-word; }",
      ".sc-body p { margin: 0 0 12px; }",
      ".sc-body h1, .sc-body h2, .sc-body h3, .sc-body h4, .sc-body h5, .sc-body h6 { color: " + t.heading + "; font-weight: 650; line-height: 1.38; margin: 16px 0 8px; }",
      ".sc-body h1, .sc-body h2 { font-size: 19px; }",
      ".sc-body h3 { font-size: 17px; }",
      ".sc-body h4, .sc-body h5, .sc-body h6 { font-size: 15.5px; }",
      ".sc-body strong { font-weight: 650; color: " + t.heading + "; }",
      ".sc-body em { font-style: italic; }",
      ".sc-body a { color: " + t.accent + "; text-decoration: none; border-bottom: 1px solid " + t.quoteGlyph + "; }",
      ".sc-body ul, .sc-body ol { margin: 8px 0 12px; padding-left: 20px; }",
      ".sc-body li { margin: 4px 0; }",
      ".sc-body blockquote { margin: 12px 0; padding: 10px 14px; background: " + t.quoteBg + "; border-left: 3.5px solid " + t.accent + "; border-radius: 0 8px 8px 0; color: " + t.ink + "; }",
      ".sc-body blockquote p:last-child { margin-bottom: 0; }",
      ".sc-body code { font-family: " + monoFontStack() + "; font-size: 13.5px; background: " + t.inlineCodeBg + "; color: " + t.inlineCodeInk + "; border: 1px solid " + t.inlineCodeBorder + "; border-radius: 4px; padding: 1px 5px; }",
      ".sc-code-block { margin: 12px 0 14px; background: " + t.codeBg + "; border: 1px solid " + t.codeBorder + "; border-radius: 10px; overflow: hidden; }",
      ".sc-code-header { padding: 6px 12px; background: " + t.codeHeaderBg + "; border-bottom: 1px solid " + t.codeBorder + "; font-family: " + fontStack() + "; font-size: 10.5px; font-weight: 700; letter-spacing: 0.08em; color: " + t.codeHeaderText + "; }",
      ".sc-code-pre { margin: 0; padding: 12px 14px; overflow: visible; white-space: pre-wrap; word-break: break-word; font-family: " + monoFontStack() + "; font-size: 12.5px; line-height: 1.62; color: " + t.codeInk + "; tab-size: 2; }",
      ".sc-code-pre code { background: transparent; border: 0; padding: 0; font-size: inherit; color: inherit; border-radius: 0; white-space: pre-wrap; }",
      ".sc-code-pre .k, .sc-code-pre .kc, .sc-code-pre .kd, .sc-code-pre .kp, .sc-code-pre .kr, .sc-code-pre .kt, .sc-code-pre .ow { color: " + (dark ? "#a6e22e" : "#859900") + "; }",
      ".sc-code-pre .kn { color: " + (dark ? "#f97583" : "#dc322f") + "; font-weight: 600; }",
      ".sc-code-pre .nt, .sc-code-pre .na, .sc-code-pre .n, .sc-code-pre .nf, .sc-code-pre .nn, .sc-code-pre .nx, .sc-code-pre .nv { color: " + (dark ? "#79b8ff" : "#268bd2") + "; }",
      ".sc-code-pre .nt { font-weight: 600; }",
      ".sc-code-pre .nb, .sc-code-pre .nc { color: " + (dark ? "#ffab70" : "#cb4b16") + "; }",
      ".sc-code-pre .s, .sc-code-pre .s1, .sc-code-pre .s2, .sc-code-pre .sa, .sc-code-pre .sb, .sc-code-pre .sc, .sc-code-pre .sd, .sc-code-pre .se, .sc-code-pre .sh, .sc-code-pre .si, .sc-code-pre .sx, .sc-code-pre .sr, .sc-code-pre .ss, .sc-code-pre .m, .sc-code-pre .mi, .sc-code-pre .mf, .sc-code-pre .mh, .sc-code-pre .mo { color: " + (dark ? "#56d4c4" : "#2aa198") + "; }",
      ".sc-code-pre .c, .sc-code-pre .c1, .sc-code-pre .cm, .sc-code-pre .cp, .sc-code-pre .cs { color: " + (dark ? "#7b8a99" : "#8b9898") + "; font-style: italic; }",
      ".sc-body img { display: block; max-width: 100%; max-height: 360px; width: auto; height: auto; margin: 12px auto; border-radius: 10px; border: 1px solid " + t.divider + "; background: #ffffff; object-fit: contain; }",
      ".sc-img-fallback { margin: 10px 0; padding: 10px 12px; border: 1px dashed " + t.tableBorder + "; border-radius: 8px; font-size: 13px; color: " + t.muted + "; text-align: center; }",
      ".sc-table-wrap { margin: 12px 0; border: 1px solid " + t.tableBorder + "; border-radius: 8px; overflow: hidden; }",
      ".sc-table-wrap table { width: 100%; border-collapse: collapse; font-size: 12.5px; line-height: 1.5; }",
      ".sc-table-wrap th, .sc-table-wrap td { padding: 7px 10px; border-bottom: 1px solid " + t.tableBorder + "; border-right: 1px solid " + t.tableBorder + "; text-align: left; vertical-align: top; }",
      ".sc-table-wrap th { background: " + t.tableHeadBg + "; color: " + t.heading + "; font-weight: 600; }",
      ".sc-table-wrap tr:last-child td { border-bottom: 0; }",
      ".sc-table-wrap th:last-child, .sc-table-wrap td:last-child { border-right: 0; }",
      ".sc-body .math-display { margin: 12px 0; text-align: center; overflow: visible; }",
      ".sc-body mjx-container { display: inline-block; line-height: 0; color: " + t.ink + "; max-width: 100%; }",
      ".sc-body mjx-container[display=\"true\"] { display: block; text-align: center; margin: 12px 0; }",
      ".sc-body mjx-container svg { max-width: 100%; height: auto; overflow: visible; }",
      ".sc-body mjx-assistive-mml, .sc-body .mjx-assistive-mml { display: none !important; }",
      ".sc-body hr { border: 0; border-top: 1px solid " + t.divider + "; margin: 16px 0; }",
      ".sc-body > *:first-child { margin-top: 0; }",
      ".sc-body > *:last-child { margin-bottom: 0; }",
      ".sc-footer { margin-top: 24px; }",
      ".sc-root-paged .sc-footer { margin-top: auto; padding-top: 20px; }",
      ".sc-divider { height: 1px; background: " + t.divider + "; margin: 0 0 14px; }",
      ".sc-footer-title { font-size: 13.5px; font-weight: 600; line-height: 1.42; color: " + t.muted + "; margin-bottom: 7px; }",
      ".sc-footer-meta { display: flex; align-items: center; justify-content: space-between; font-size: 12px; gap: 10px; }",
      ".sc-footer-domain { font-family: " + monoFontStack() + "; color: " + t.subtle + "; }",
      ".sc-footer-right { font-family: Georgia, serif; font-style: italic; color: " + t.subtle + "; white-space: nowrap; }",
      ".sc-footer-page { font-family: " + monoFontStack() + "; font-style: normal; font-size: 11.5px; color: " + t.accent + "; margin-right: 6px; }"
    ].join("\n");
  }

  function getPostMetadata() {
    var titleEl = document.querySelector("article.post .post-title");
    var dateEl = document.querySelector("article.post .post-time");
    var title = titleEl ? titleEl.textContent.trim() : document.title;
    var date = dateEl ? dateEl.textContent.trim() : "";
    return { title: title, date: date };
  }

  function getCardFilenameSlug() {
    var path = window.location.pathname.replace(/\/+$/, "");
    var parts = path.split("/");
    var slug = parts[parts.length - 1] || "share-card";
    return slug.replace(/[^a-zA-Z0-9_-]+/g, "-");
  }

  function scaleWideMathInBody(body) {
    var mathSvgs = body.querySelectorAll("mjx-container svg");
    for (var ms = 0; ms < mathSvgs.length; ms++) {
      var msvg = mathSvgs[ms];
      var rect = msvg.getBoundingClientRect();
      if (rect.width > CARD_INNER_WIDTH) {
        var ratio = CARD_INNER_WIDTH / rect.width;
        var curW = rect.width;
        var curH = rect.height || 24;
        msvg.style.width = Math.floor(curW * ratio) + "px";
        msvg.style.height = Math.ceil(curH * ratio) + "px";
      }
    }
  }

  function measureBlocksInStage(blocks, theme) {
    var root = document.createElement("div");
    root.className = "sc-root";
    var styleEl = document.createElement("style");
    styleEl.textContent = buildCardStyles(theme);
    root.appendChild(styleEl);

    var card = document.createElement("div");
    card.className = "sc-card";
    var body = document.createElement("div");
    body.className = "sc-body";
    for (var i = 0; i < blocks.length; i++) {
      body.appendChild(blocks[i]);
    }
    card.appendChild(body);
    root.appendChild(card);

    var stage = document.createElement("div");
    stage.style.position = "fixed";
    stage.style.left = "-99999px";
    stage.style.top = "0";
    stage.style.width = CARD_WIDTH + "px";
    stage.style.pointerEvents = "none";
    stage.style.visibility = "hidden";
    stage.appendChild(root);
    document.body.appendChild(stage);

    try {
      scaleWideMathInBody(body);
      var measurements = [];
      for (var b = 0; b < blocks.length; b++) {
        var el = blocks[b];
        var rect = el.getBoundingClientRect();
        var cs = window.getComputedStyle(el);
        measurements.push({
          height: Math.ceil(rect.height),
          mt: parseFloat(cs.marginTop) || 0,
          mb: parseFloat(cs.marginBottom) || 0
        });
      }
      var bodyHeight = Math.ceil(body.getBoundingClientRect().height);
      return { measurements: measurements, bodyHeight: bodyHeight };
    } finally {
      if (stage.parentNode) document.body.removeChild(stage);
    }
  }

  function splitOversizedListsAndTables(rawBlocks, theme) {
    var firstPass = measureBlocksInStage(rawBlocks, theme);
    var out = [];

    for (var i = 0; i < rawBlocks.length; i++) {
      var el = rawBlocks[i];
      var m = firstPass.measurements[i];
      if ((el.tagName === "UL" || el.tagName === "OL") && m.height > PAGE_BODY_BUDGET && el.children.length > 1) {
        var startNum = el.tagName === "OL" ? (parseInt(el.getAttribute("start") || "1", 10) || 1) : 1;
        var liPerChunk = Math.max(1, Math.floor((el.children.length * PAGE_BODY_BUDGET) / m.height));
        var idx = 0;
        while (idx < el.children.length) {
          var subList = document.createElement(el.tagName.toLowerCase());
          if (el.tagName === "OL" && (startNum + idx) !== 1) {
            subList.setAttribute("start", String(startNum + idx));
          }
          for (var c = 0; c < liPerChunk && idx < el.children.length; c++, idx++) {
            subList.appendChild(el.children[idx].cloneNode(true));
          }
          out.push(subList);
        }
      } else if (el.classList && el.classList.contains("sc-table-wrap") && m.height > PAGE_BODY_BUDGET + 60) {
        var table = el.querySelector("table");
        var tbody = table ? table.querySelector("tbody") : null;
        var thead = table ? table.querySelector("thead") : null;
        var rows = tbody ? tbody.querySelectorAll("tr") : [];
        if (rows.length > 1) {
          var rowsPerChunk = Math.max(1, Math.floor((rows.length * PAGE_BODY_BUDGET) / m.height));
          var rIdx = 0;
          while (rIdx < rows.length) {
            var wrap = document.createElement("div");
            wrap.className = "sc-table-wrap";
            var subTbl = document.createElement("table");
            if (thead) subTbl.appendChild(thead.cloneNode(true));
            var subBody = document.createElement("tbody");
            for (var rc = 0; rc < rowsPerChunk && rIdx < rows.length; rc++, rIdx++) {
              subBody.appendChild(rows[rIdx].cloneNode(true));
            }
            subTbl.appendChild(subBody);
            wrap.appendChild(subTbl);
            out.push(wrap);
          }
        } else {
          out.push(el);
        }
      } else {
        out.push(el);
      }
    }
    return out;
  }

  function paginateRichNodes(richRoot, themeKey) {
    var theme = THEMES[themeKey] || THEMES.paper;
    var rawBlocks = [];
    for (var i = 0; i < richRoot.children.length; i++) {
      rawBlocks.push(richRoot.children[i].cloneNode(true));
    }
    if (!rawBlocks.length) {
      return { isMultiPage: false, pages: [[]] };
    }

    var blocks = splitOversizedListsAndTables(rawBlocks, theme);
    var measured = measureBlocksInStage(blocks, theme);

    if (measured.bodyHeight <= SINGLE_CARD_MAX_BODY_H) {
      return { isMultiPage: false, pages: [blocks] };
    }

    var ms = measured.measurements;
    var pages = [];
    var curPage = [];
    var curH = 0;
    var prevMb = 0;

    for (var b = 0; b < blocks.length; b++) {
      var el = blocks[b];
      var info = ms[b];
      var gap = curPage.length === 0 ? 0 : Math.max(prevMb, info.mt);
      var isHeading = /^H[1-6]$/.test(el.tagName);

      if (curPage.length > 0) {
        if (isHeading && b + 1 < blocks.length) {
          var nextInfo = ms[b + 1];
          var nextGap = Math.max(info.mb, nextInfo.mt);
          if (curH + gap + info.height + nextGap + nextInfo.height > PAGE_BODY_BUDGET) {
            pages.push(curPage);
            curPage = [];
            curH = 0;
            prevMb = 0;
            gap = 0;
          }
        } else if (curH + gap + info.height > PAGE_BODY_BUDGET) {
          pages.push(curPage);
          curPage = [];
          curH = 0;
          prevMb = 0;
          gap = 0;
        }
      }

      curPage.push(el);
      curH += gap + info.height;
      prevMb = info.mb;
    }

    if (curPage.length > 0) {
      pages.push(curPage);
    }

    return {
      isMultiPage: pages.length > 1,
      pages: pages
    };
  }

  function renderSlideCanvas(blocks, themeKey, pageIndex, totalPages, isMultiPage) {
    var theme = THEMES[themeKey] || THEMES.paper;
    var meta = getPostMetadata();

    var root = document.createElement("div");
    root.setAttribute("xmlns", "http://www.w3.org/1999/xhtml");
    root.className = isMultiPage ? "sc-root sc-root-paged" : "sc-root";

    var styleEl = document.createElement("style");
    styleEl.textContent = buildCardStyles(theme);
    root.appendChild(styleEl);

    var card = document.createElement("div");
    card.className = "sc-card";

    var body = document.createElement("div");
    body.className = "sc-body";
    for (var i = 0; i < blocks.length; i++) {
      body.appendChild(blocks[i].cloneNode(true));
    }
    card.appendChild(body);

    var footer = document.createElement("div");
    footer.className = "sc-footer";

    var divider = document.createElement("div");
    divider.className = "sc-divider";
    footer.appendChild(divider);

    var footerTitle = document.createElement("div");
    footerTitle.className = "sc-footer-title";
    footerTitle.textContent = meta.title;
    footer.appendChild(footerTitle);

    var footerMeta = document.createElement("div");
    footerMeta.className = "sc-footer-meta";
    var domain = document.createElement("span");
    domain.className = "sc-footer-domain";
    domain.textContent = "alexzheng13.github.io";

    var rightMeta = document.createElement("span");
    rightMeta.className = "sc-footer-right";
    if (isMultiPage) {
      var pageBadge = document.createElement("span");
      pageBadge.className = "sc-footer-page";
      pageBadge.textContent = (pageIndex + 1) + " / " + totalPages;
      rightMeta.appendChild(pageBadge);
    }
    rightMeta.appendChild(document.createTextNode("Blowing in the wind"));

    footerMeta.appendChild(domain);
    footerMeta.appendChild(rightMeta);
    footer.appendChild(footerMeta);
    card.appendChild(footer);
    root.appendChild(card);

    var stage = document.createElement("div");
    stage.style.position = "fixed";
    stage.style.left = "-99999px";
    stage.style.top = "0";
    stage.style.width = CARD_WIDTH + "px";
    stage.style.pointerEvents = "none";
    stage.style.visibility = "hidden";
    stage.appendChild(root);
    document.body.appendChild(stage);

    try {
      scaleWideMathInBody(body);
      var measuredH = Math.ceil(root.getBoundingClientRect().height);
      var minH = isMultiPage ? PAGED_CARD_MIN_H : 260;
      var logicalH = Math.min(MAX_CARD_LOGICAL_HEIGHT, Math.max(minH, measuredH));

      var xhtmlString = new XMLSerializer().serializeToString(root);
      var svgDoc =
        '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" ' +
        'width="' + CARD_WIDTH + '" height="' + logicalH + '" viewBox="0 0 ' + CARD_WIDTH + ' ' + logicalH + '">' +
        '<foreignObject x="0" y="0" width="' + CARD_WIDTH + '" height="' + logicalH + '">' +
        xhtmlString +
        "</foreignObject></svg>";

      var svgUrl = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgDoc);
      return new Promise(function (resolve, reject) {
        var outImg = new Image();
        outImg.onload = function () {
          try {
            var canvas = document.createElement("canvas");
            canvas.width = CARD_WIDTH * DPR;
            canvas.height = logicalH * DPR;
            var ctx = canvas.getContext("2d");
            ctx.scale(DPR, DPR);
            ctx.drawImage(outImg, 0, 0, CARD_WIDTH, logicalH);
            resolve({ canvas: canvas, dataUrl: canvas.toDataURL("image/png") });
          } catch (err) {
            reject(err);
          }
        };
        outImg.onerror = function (err) {
          reject(err || new Error("SVG image load failed"));
        };
        outImg.src = svgUrl;
      });
    } finally {
      if (stage.parentNode) document.body.removeChild(stage);
    }
  }

  // Zero-dependency Store-mode ZIP builder (ideal for pre-compressed PNGs)
  var CRC_TABLE = (function () {
    var table = new Uint32Array(256);
    for (var n = 0; n < 256; n++) {
      var c = n;
      for (var k = 0; k < 8; k++) {
        c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      }
      table[n] = c >>> 0;
    }
    return table;
  }());

  function crc32(bytes) {
    var c = 0xffffffff;
    for (var i = 0; i < bytes.length; i++) {
      c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    }
    return (c ^ 0xffffffff) >>> 0;
  }

  function encodeUtf8(str) {
    if (window.TextEncoder) return new window.TextEncoder().encode(str);
    var out = [];
    for (var i = 0; i < str.length; i++) {
      var code = str.charCodeAt(i);
      if (code < 0x80) out.push(code);
    }
    return new Uint8Array(out);
  }

  function buildZipBlob(entries) {
    var localParts = [];
    var centralParts = [];
    var offset = 0;

    for (var i = 0; i < entries.length; i++) {
      var entry = entries[i];
      var nameBytes = encodeUtf8(entry.name);
      var data = entry.bytes;
      var crc = crc32(data);

      var lfh = new ArrayBuffer(30 + nameBytes.length);
      var lv = new DataView(lfh);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0x0800, true);
      lv.setUint16(8, 0, true);
      lv.setUint16(10, 0, true);
      lv.setUint16(12, 0x5421, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, data.length, true);
      lv.setUint32(22, data.length, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);
      new Uint8Array(lfh, 30).set(nameBytes);

      localParts.push(new Uint8Array(lfh), data);

      var cdh = new ArrayBuffer(46 + nameBytes.length);
      var cv = new DataView(cdh);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, 0, true);
      cv.setUint16(14, 0x5421, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, data.length, true);
      cv.setUint32(24, data.length, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      new Uint8Array(cdh, 46).set(nameBytes);

      centralParts.push(new Uint8Array(cdh));
      offset += 30 + nameBytes.length + data.length;
    }

    var cdSize = 0;
    for (var c = 0; c < centralParts.length; c++) cdSize += centralParts[c].length;

    var eocd = new ArrayBuffer(22);
    var ev = new DataView(eocd);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, entries.length, true);
    ev.setUint16(10, entries.length, true);
    ev.setUint32(12, cdSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    var parts = localParts.concat(centralParts, [new Uint8Array(eocd)]);
    return new Blob(parts, { type: "application/zip" });
  }

  function canvasToPngBytes(canvas) {
    return new Promise(function (resolve, reject) {
      canvas.toBlob(function (blob) {
        if (!blob) {
          reject(new Error("toBlob failed"));
          return;
        }
        blob.arrayBuffer().then(function (buf) {
          resolve(new Uint8Array(buf));
        }).catch(reject);
      }, "image/png");
    });
  }

  function padTwo(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function getCanonicalPostUrl() {
    var canonical = document.querySelector('link[rel="canonical"]');
    var raw = canonical && canonical.href ? canonical.href : (window.location.origin + window.location.pathname);
    return raw.split("#")[0];
  }

  function encodeTextFragmentPart(str) {
    return encodeURIComponent(str).replace(/-/g, "%2D");
  }

  function tokenizeBoundary(line) {
    var tokens = [];
    var i = 0;
    while (i < line.length) {
      var ch = line.charAt(i);
      if (/\s/.test(ch)) {
        if (tokens.length > 0 && tokens[tokens.length - 1] !== " ") {
          tokens.push(" ");
        }
        i++;
      } else if (/[A-Za-z0-9_'-]/.test(ch)) {
        var j = i;
        while (j < line.length && /[A-Za-z0-9_'-]/.test(line.charAt(j))) j++;
        tokens.push(line.slice(i, j));
        i = j;
      } else {
        tokens.push(ch);
        i++;
      }
    }
    return tokens;
  }

  function pickBoundaryPrefix(line) {
    var tokens = tokenizeBoundary(line.trim());
    var out = "";
    var wordCount = 0;
    for (var i = 0; i < tokens.length; i++) {
      var tok = tokens[i];
      if (!out && tok === " ") continue;
      if (out.length >= 14 && (tok === " " || !/[A-Za-z0-9]/.test(tok))) break;
      if (wordCount >= 5 && out.length >= 18) break;
      out += tok;
      if (/[A-Za-z0-9]/.test(tok)) wordCount++;
      if (out.length >= 30) break;
    }
    return out.trim();
  }

  function pickBoundarySuffix(line) {
    var tokens = tokenizeBoundary(line.trim());
    var out = "";
    var wordCount = 0;
    for (var i = tokens.length - 1; i >= 0; i--) {
      var tok = tokens[i];
      if (!out && tok === " ") continue;
      if (out.length >= 14 && (tok === " " || !/[A-Za-z0-9]/.test(tok))) break;
      if (wordCount >= 5 && out.length >= 18) break;
      out = tok + out;
      if (/[A-Za-z0-9]/.test(tok)) wordCount++;
      if (out.length >= 30) break;
    }
    return out.trim();
  }

  function normalizeMatchText(str) {
    return (str || "").replace(/\s+/g, " ").trim().toLowerCase();
  }

  function isCleanBoundary(beforeStr, afterStr) {
    if (!beforeStr || !afterStr) return true;
    var leftChar = beforeStr.slice(-1);
    var rightChar = afterStr.charAt(0);
    return !(/[A-Za-z0-9]/.test(leftChar) && /[A-Za-z0-9]/.test(rightChar));
  }

  function getSameBlockContext(range, contentEl) {
    var blockSelector = "p, li, blockquote, h1, h2, h3, h4, h5, h6, td, th, dd, dt, pre";
    var startBlock = closestWithin(range.startContainer, blockSelector, contentEl) || contentEl;
    var endBlock = closestWithin(range.endContainer, blockSelector, contentEl) || contentEl;

    var beforeLine = "";
    try {
      var beforeRange = document.createRange();
      beforeRange.setStart(startBlock, 0);
      beforeRange.setEnd(range.startContainer, range.startOffset);
      var beforeRaw = extractPlainText(beforeRange, { excludeMath: true });
      if (beforeRaw) {
        var beforeLines = beforeRaw.split(/\n+/);
        for (var i = beforeLines.length - 1; i >= 0; i--) {
          var bl = beforeLines[i].replace(/\s+/g, " ").trim();
          if (bl && /[A-Za-z0-9\u4e00-\u9fff]/.test(bl)) {
            beforeLine = bl;
            break;
          }
        }
      }
    } catch (e) {}

    var afterLine = "";
    try {
      var afterRange = document.createRange();
      afterRange.setStart(range.endContainer, range.endOffset);
      afterRange.setEnd(endBlock, endBlock.childNodes.length);
      var afterRaw = extractPlainText(afterRange, { excludeMath: true });
      if (afterRaw) {
        var afterLines = afterRaw.split(/\n+/);
        for (var j = 0; j < afterLines.length; j++) {
          var al = afterLines[j].replace(/\s+/g, " ").trim();
          if (al && /[A-Za-z0-9\u4e00-\u9fff]/.test(al)) {
            afterLine = al;
            break;
          }
        }
      }
    } catch (e) {}

    return { beforeLine: beforeLine, afterLine: afterLine };
  }

  function occursEarlierInArticle(needle, range, contentEl) {
    var normNeedle = normalizeMatchText(needle);
    if (!normNeedle) return false;

    var headerEl = document.querySelector("article.post > .post-header");
    if (headerEl && normalizeMatchText(headerEl.textContent).indexOf(normNeedle) !== -1) {
      return true;
    }

    try {
      var preRange = document.createRange();
      preRange.setStart(contentEl, 0);
      preRange.setEnd(range.startContainer, range.startOffset);
      var preText = normalizeMatchText(extractPlainText(preRange, { excludeMath: true }));
      if (preText.indexOf(normNeedle) !== -1) {
        return true;
      }
    } catch (e) {}

    return false;
  }

  function buildTextFragmentUrl(fragmentText, isFullPost, range, contentEl) {
    var baseUrl = getCanonicalPostUrl();
    if (isFullPost || !fragmentText) return baseUrl;

    var rawLines = fragmentText.split(/\n+/);
    var lines = [];
    for (var i = 0; i < rawLines.length; i++) {
      var s = rawLines[i].replace(/\s+/g, " ").trim();
      if (s && /[A-Za-z0-9\u4e00-\u9fff]/.test(s)) {
        lines.push(s);
      }
    }
    if (!lines.length) return baseUrl;

    var startPart = "";
    var endPart = "";
    if (lines.length === 1 && lines[0].length <= 32) {
      startPart = lines[0];
    } else {
      startPart = pickBoundaryPrefix(lines[0]);
      endPart = pickBoundarySuffix(lines[lines.length - 1]);
      if (!startPart && !endPart) return baseUrl;
      if (!(startPart && endPart && startPart !== endPart && lines[0].length + (lines.length > 1 ? lines[lines.length - 1].length : 0) > startPart.length + endPart.length)) {
        startPart = startPart || endPart;
        endPart = "";
      }
    }

    var prefixPart = "";
    var suffixPart = "";
    if (range && contentEl && startPart && occursEarlierInArticle(startPart, range, contentEl)) {
      var ctx = getSameBlockContext(range, contentEl);
      if (ctx.beforeLine && isCleanBoundary(ctx.beforeLine, startPart)) {
        prefixPart = pickBoundarySuffix(ctx.beforeLine);
      } else if (!endPart && ctx.afterLine && isCleanBoundary(startPart, ctx.afterLine)) {
        suffixPart = pickBoundaryPrefix(ctx.afterLine);
      }
    }

    var parts = [];
    if (prefixPart) parts.push(encodeTextFragmentPart(prefixPart) + "-");
    parts.push(encodeTextFragmentPart(startPart));
    if (endPart) parts.push(encodeTextFragmentPart(endPart));
    if (suffixPart) parts.push("-" + encodeTextFragmentPart(suffixPart));
    return baseUrl + "#:~:text=" + parts.join(",");
  }

  function initShareCard() {
    var contentEl = document.querySelector("article.post > .post-content");
    if (!contentEl) return;

    var t = labels();
    var currentPlainText = "";
    var currentFragmentText = "";
    var currentRange = null;
    var currentIsFullPost = false;
    var currentRichNode = null;
    var currentPreparedTheme = null;
    var currentPagination = null;
    var currentPageIndex = 0;
    var slideCache = {};
    var currentTheme = document.documentElement.dataset.theme === "dark" ? "dark" : "paper";
    var currentCanvas = null;
    var renderSeq = 0;
    var hideTimer = null;
    var copyLabelTimer = null;
    var copyLinkTimer = null;
    var isPackingZip = false;

    // Inject "生成全文卡片" / "Full-post cards" trigger button into .post-header .post-meta
    var postMeta = document.querySelector("article.post > .post-header .post-meta") ||
      document.querySelector("article.post > .post-header");
    if (postMeta && !postMeta.querySelector(".share-full-post-btn")) {
      var fullBtn = document.createElement("button");
      fullBtn.type = "button";
      fullBtn.className = "share-full-post-btn";
      fullBtn.innerHTML =
        '<svg aria-hidden="true" viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.4">' +
        '<rect x="2.2" y="2.2" width="11.6" height="11.6" rx="2.2"></rect>' +
        '<path d="M5 5.6h6M5 8.2h6M5 10.8h3.8" stroke-linecap="round"></path>' +
        "</svg><span></span>";
      fullBtn.querySelector("span").textContent = t.fullPostBtn;
      fullBtn.addEventListener("click", function () {
        var richFull = buildFullPostFragment(contentEl);
        openModalWithRichNode(richFull, true);
      });
      postMeta.appendChild(fullBtn);
    }

    // Floating selection toolbar
    var popover = document.createElement("div");
    popover.className = "share-selection-popover";
    popover.setAttribute("role", "toolbar");
    popover.setAttribute("aria-label", t.toolbarAria);
    popover.hidden = true;

    var copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "share-selection-btn";
    copyBtn.textContent = t.copyText;

    var sep1 = document.createElement("span");
    sep1.className = "share-selection-sep";
    sep1.setAttribute("aria-hidden", "true");

    var copyLinkBtn = document.createElement("button");
    copyLinkBtn.type = "button";
    copyLinkBtn.className = "share-selection-btn";
    copyLinkBtn.textContent = t.copyLink;

    var sep2 = document.createElement("span");
    sep2.className = "share-selection-sep";
    sep2.setAttribute("aria-hidden", "true");

    var cardBtn = document.createElement("button");
    cardBtn.type = "button";
    cardBtn.className = "share-selection-btn share-selection-btn-primary";
    cardBtn.textContent = t.makeCard;

    popover.appendChild(copyBtn);
    popover.appendChild(sep1);
    popover.appendChild(copyLinkBtn);
    popover.appendChild(sep2);
    popover.appendChild(cardBtn);
    document.body.appendChild(popover);

    // Preview modal with carousel & batch ZIP download
    var modal = document.createElement("div");
    modal.className = "share-card-modal";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-labelledby", "share-card-modal-title");
    modal.hidden = true;

    modal.innerHTML =
      '<div class="share-card-backdrop" data-share-close></div>' +
      '<div class="share-card-dialog">' +
      '  <div class="share-card-dialog-header">' +
      '    <span id="share-card-modal-title" class="share-card-dialog-title"></span>' +
      '    <div class="share-card-themes" role="group">' +
      '      <button type="button" class="share-card-theme-btn" data-card-theme="paper"></button>' +
      '      <button type="button" class="share-card-theme-btn" data-card-theme="dark"></button>' +
      '      <button type="button" class="share-card-theme-btn" data-card-theme="clean"></button>' +
      '    </div>' +
      '    <button type="button" class="share-card-close" data-share-close aria-label="' + t.close + '">×</button>' +
      '  </div>' +
      '  <div class="share-card-pager" hidden>' +
      '    <button type="button" class="share-card-page-btn" data-share-prev aria-label="' + t.prevPage + '">‹</button>' +
      '    <span class="share-card-page-indicator">1 / 1</span>' +
      '    <button type="button" class="share-card-page-btn" data-share-next aria-label="' + t.nextPage + '">›</button>' +
      '  </div>' +
      '  <div class="share-card-preview-wrap">' +
      '    <img class="share-card-preview-img" alt="Share card preview" />' +
      '  </div>' +
      '  <p class="share-card-mobile-hint"></p>' +
      '  <div class="share-card-dialog-actions">' +
      '    <span class="share-card-status" aria-live="polite"></span>' +
      '    <div class="share-card-action-group">' +
      '      <button type="button" class="share-card-action-btn" data-share-copy-img></button>' +
      '      <button type="button" class="share-card-action-btn" data-share-download></button>' +
      '      <button type="button" class="share-card-action-btn share-card-action-primary" data-share-download-all hidden></button>' +
      '    </div>' +
      '  </div>' +
      '</div>';

    document.body.appendChild(modal);

    var modalTitleEl = modal.querySelector("#share-card-modal-title");
    var previewImg = modal.querySelector(".share-card-preview-img");
    var statusEl = modal.querySelector(".share-card-status");
    var pagerEl = modal.querySelector(".share-card-pager");
    var prevBtn = modal.querySelector("[data-share-prev]");
    var nextBtn = modal.querySelector("[data-share-next]");
    var pageIndicator = modal.querySelector(".share-card-page-indicator");
    var copyImgBtn = modal.querySelector("[data-share-copy-img]");
    var downloadBtn = modal.querySelector("[data-share-download]");
    var downloadAllBtn = modal.querySelector("[data-share-download-all]");
    var mobileHintEl = modal.querySelector(".share-card-mobile-hint");
    var themeBtns = modal.querySelectorAll("[data-card-theme]");

    modalTitleEl.textContent = t.modalTitle;
    copyImgBtn.textContent = t.copyImage;
    downloadBtn.textContent = t.saveImage;
    mobileHintEl.textContent = t.mobileHint;
    modal.querySelector('[data-card-theme="paper"]').textContent = t.themePaper;
    modal.querySelector('[data-card-theme="dark"]').textContent = t.themeDark;
    modal.querySelector('[data-card-theme="clean"]').textContent = t.themeClean;

    function hidePopover() {
      popover.hidden = true;
    }

    function positionPopover(range) {
      var mobile = isMobileViewport();
      popover.classList.toggle("is-mobile", mobile);
      popover.hidden = false;

      if (mobile) {
        popover.style.left = "";
        popover.style.top = "";
        return;
      }

      var rect = range.getBoundingClientRect();
      if (!rect || (rect.width === 0 && rect.height === 0)) {
        hidePopover();
        return;
      }

      var popW = popover.offsetWidth;
      var popH = popover.offsetHeight;
      var left = rect.left + rect.width / 2 - popW / 2;
      var margin = 12;
      left = Math.max(margin, Math.min(window.innerWidth - popW - margin, left));

      var top = rect.top - popH - 12;
      if (top < 12) {
        if (rect.bottom + 12 + popH <= window.innerHeight - 12) {
          top = rect.bottom + 12;
        } else {
          // Tall / Cmd+A selection: keep bar cleanly accessible near top of viewport
          top = 74;
        }
      }
      if (top + popH > window.innerHeight - 12) {
        top = Math.max(12, window.innerHeight - popH - 12);
      }

      popover.style.left = Math.round(left) + "px";
      popover.style.top = Math.round(top) + "px";
    }

    function evaluateSelection() {
      if (!modal.hidden) return;
      var sel = window.getSelection();
      if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
        hidePopover();
        return;
      }
      var rawRange = sel.getRangeAt(0);
      var range = clampRangeToElement(rawRange, contentEl);
      if (!range) {
        hidePopover();
        return;
      }
      var extracted = extractPlainText(range);
      if (extracted.length < MIN_SELECTION_CHARS && !hasVisualContent(range)) {
        hidePopover();
        return;
      }
      currentPlainText = extracted;
      currentFragmentText = extractPlainText(range, { excludeMath: true });
      currentRange = range.cloneRange();
      currentIsFullPost = false;
      currentRichNode = buildRichSelectionFragment(range, contentEl);
      positionPopover(range);
    }

    function scheduleEvaluate(delay) {
      clearTimeout(hideTimer);
      hideTimer = setTimeout(evaluateSelection, delay);
    }

    document.addEventListener("mouseup", function () { scheduleEvaluate(15); });
    document.addEventListener("keyup", function () { scheduleEvaluate(40); });
    document.addEventListener("touchend", function () { scheduleEvaluate(120); });
    document.addEventListener("selectionchange", function () {
      var sel = window.getSelection();
      if (!sel || sel.isCollapsed) {
        hidePopover();
      } else if (isMobileViewport()) {
        scheduleEvaluate(150);
      }
    });

    window.addEventListener("scroll", function () {
      if (!popover.hidden && !isMobileViewport()) {
        evaluateSelection();
      }
    }, { passive: true });

    window.addEventListener("resize", function () {
      if (!popover.hidden) {
        evaluateSelection();
      }
    }, { passive: true });

    popover.addEventListener("mousedown", function (event) {
      event.preventDefault();
    });

    function fallbackCopyText(text) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(ta);
    }

    function writeTextToClipboard(text, onDone) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(onDone).catch(function () {
          fallbackCopyText(text);
          onDone();
        });
      } else {
        fallbackCopyText(text);
        onDone();
      }
    }

    copyBtn.addEventListener("click", function () {
      if (!currentPlainText) return;
      writeTextToClipboard(currentPlainText, function () {
        copyBtn.textContent = t.copiedText;
        clearTimeout(copyLabelTimer);
        copyLabelTimer = setTimeout(function () {
          copyBtn.textContent = t.copyText;
        }, 1400);
      });
    });

    copyLinkBtn.addEventListener("click", function () {
      var targetUrl = buildTextFragmentUrl(currentFragmentText, false, currentRange, contentEl);
      writeTextToClipboard(targetUrl, function () {
        copyLinkBtn.textContent = t.linkCopied;
        clearTimeout(copyLinkTimer);
        copyLinkTimer = setTimeout(function () {
          copyLinkBtn.textContent = t.copyLink;
        }, 1400);
      });
    });

    function updatePagerAndActions() {
      var total = currentPagination ? currentPagination.pages.length : 1;
      var multi = total > 1;
      pagerEl.hidden = !multi;
      downloadAllBtn.hidden = !multi;

      if (multi) {
        pageIndicator.textContent = (currentPageIndex + 1) + " / " + total;
        prevBtn.disabled = currentPageIndex <= 0;
        nextBtn.disabled = currentPageIndex >= total - 1;
        copyImgBtn.textContent = t.copyCurrentPage;
        downloadBtn.textContent = t.saveCurrentPage;
        downloadBtn.classList.remove("share-card-action-primary");
        downloadAllBtn.textContent = t.downloadAllZip(total);
      } else {
        copyImgBtn.textContent = t.copyImage;
        downloadBtn.textContent = t.saveImage;
        downloadBtn.classList.add("share-card-action-primary");
      }
    }

    function getOrRenderSlide(pageIdx, themeKey) {
      var cacheKey = themeKey + ":" + pageIdx;
      if (slideCache[cacheKey]) {
        return Promise.resolve(slideCache[cacheKey]);
      }
      var pages = currentPagination.pages;
      return renderSlideCanvas(
        pages[pageIdx],
        themeKey,
        pageIdx,
        pages.length,
        currentPagination.isMultiPage
      ).then(function (res) {
        slideCache[cacheKey] = res;
        return res;
      });
    }

    function renderActiveModalState() {
      for (var i = 0; i < themeBtns.length; i++) {
        var active = themeBtns[i].getAttribute("data-card-theme") === currentTheme;
        themeBtns[i].classList.toggle("is-active", active);
        themeBtns[i].setAttribute("aria-pressed", String(active));
      }
      if (!currentRichNode) return;

      var seq = ++renderSeq;
      statusEl.textContent = currentPagination ? t.rendering : t.paginating;

      var prepPromise = currentPreparedTheme
        ? Promise.resolve()
        : inlineAllImages(currentRichNode).then(function () {
            currentPreparedTheme = true;
          });

      prepPromise
        .then(function () {
          if (seq !== renderSeq) return null;
          if (!currentPagination) {
            currentPagination = paginateRichNodes(currentRichNode, currentTheme);
            currentPageIndex = 0;
          }
          updatePagerAndActions();
          return getOrRenderSlide(currentPageIndex, currentTheme);
        })
        .then(function (result) {
          if (!result || seq !== renderSeq) return;
          currentCanvas = result.canvas;
          previewImg.src = result.dataUrl;
          statusEl.textContent = "";
          var previewWrap = modal.querySelector(".share-card-preview-wrap");
          if (previewWrap) previewWrap.scrollTop = 0;
        })
        .catch(function () {
          if (seq !== renderSeq) return;
          statusEl.textContent = t.renderError;
        });
    }

    function openModalWithRichNode(richNode, isFullPost) {
      if (!richNode) return;
      currentIsFullPost = Boolean(isFullPost);
      currentRichNode = richNode;
      currentPreparedTheme = false;
      currentPagination = null;
      currentPageIndex = 0;
      slideCache = {};
      currentTheme = document.documentElement.dataset.theme === "dark" ? "dark" : "paper";
      currentCanvas = null;
      previewImg.removeAttribute("src");
      pagerEl.hidden = true;
      downloadAllBtn.hidden = true;
      modal.hidden = false;
      document.body.classList.add("share-card-modal-open");
      hidePopover();
      renderActiveModalState();
      modal.querySelector(".share-card-close").focus();
    }

    function closeModal() {
      renderSeq++;
      isPackingZip = false;
      modal.hidden = true;
      document.body.classList.remove("share-card-modal-open");
    }

    cardBtn.addEventListener("click", function () {
      openModalWithRichNode(currentRichNode, false);
    });

    for (var tb = 0; tb < themeBtns.length; tb++) {
      themeBtns[tb].addEventListener("click", function () {
        var nextTheme = this.getAttribute("data-card-theme");
        if (nextTheme === currentTheme) return;
        currentTheme = nextTheme;
        // Clear slide cache for new theme (keep pagination consistent unless needed)
        renderActiveModalState();
      });
    }

    prevBtn.addEventListener("click", function () {
      if (!currentPagination || currentPageIndex <= 0) return;
      currentPageIndex--;
      renderActiveModalState();
    });

    nextBtn.addEventListener("click", function () {
      if (!currentPagination || currentPageIndex >= currentPagination.pages.length - 1) return;
      currentPageIndex++;
      renderActiveModalState();
    });

    modal.addEventListener("click", function (event) {
      if (event.target.closest("[data-share-close]")) {
        closeModal();
      }
    });

    document.addEventListener("keydown", function (event) {
      if (modal.hidden) return;
      if (event.key === "Escape") {
        closeModal();
      } else if (event.key === "ArrowLeft" && currentPagination && currentPageIndex > 0) {
        currentPageIndex--;
        renderActiveModalState();
      } else if (event.key === "ArrowRight" && currentPagination && currentPageIndex < currentPagination.pages.length - 1) {
        currentPageIndex++;
        renderActiveModalState();
      }
    });

    copyImgBtn.addEventListener("click", function () {
      if (!currentCanvas) return;
      if (!navigator.clipboard || !navigator.clipboard.write || typeof window.ClipboardItem === "undefined") {
        statusEl.textContent = t.copyUnsupported;
        return;
      }
      currentCanvas.toBlob(function (blob) {
        if (!blob) {
          statusEl.textContent = t.copyUnsupported;
          return;
        }
        try {
          var item = new window.ClipboardItem({ "image/png": blob });
          navigator.clipboard.write([item]).then(function () {
            statusEl.textContent = t.imageCopied;
          }).catch(function () {
            statusEl.textContent = t.copyUnsupported;
          });
        } catch (err) {
          statusEl.textContent = t.copyUnsupported;
        }
      }, "image/png");
    });

    downloadBtn.addEventListener("click", function () {
      if (!currentCanvas) return;
      var slug = getCardFilenameSlug();
      var total = currentPagination ? currentPagination.pages.length : 1;
      var filename = total > 1
        ? (slug + "-" + padTwo(currentPageIndex + 1) + ".png")
        : (slug + "-quote.png");
      var link = document.createElement("a");
      link.download = filename;
      link.href = currentCanvas.toDataURL("image/png");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    });

    downloadAllBtn.addEventListener("click", function () {
      if (!currentPagination || currentPagination.pages.length <= 1 || isPackingZip) return;
      isPackingZip = true;
      downloadAllBtn.disabled = true;

      var total = currentPagination.pages.length;
      var slug = getCardFilenameSlug();
      var themeAtStart = currentTheme;
      var entries = [];
      var seq = renderSeq;

      function processNext(idx) {
        if (seq !== renderSeq || !isPackingZip) {
          isPackingZip = false;
          downloadAllBtn.disabled = false;
          return;
        }
        if (idx >= total) {
          try {
            var zipBlob = buildZipBlob(entries);
            var url = URL.createObjectURL(zipBlob);
            var link = document.createElement("a");
            link.download = slug + "-cards.zip";
            link.href = url;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            setTimeout(function () { URL.revokeObjectURL(url); }, 10000);
            statusEl.textContent = t.packedDone(total);
          } catch (err) {
            statusEl.textContent = t.packFailed;
          }
          isPackingZip = false;
          downloadAllBtn.disabled = false;
          return;
        }

        statusEl.textContent = t.packingProgress(idx + 1, total);
        getOrRenderSlide(idx, themeAtStart)
          .then(function (slide) {
            return canvasToPngBytes(slide.canvas);
          })
          .then(function (bytes) {
            entries.push({
              name: slug + "-" + padTwo(idx + 1) + ".png",
              bytes: bytes
            });
            processNext(idx + 1);
          })
          .catch(function () {
            statusEl.textContent = t.packFailed;
            isPackingZip = false;
            downloadAllBtn.disabled = false;
          });
      }

      processNext(0);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initShareCard);
  } else {
    initShareCard();
  }
}());
