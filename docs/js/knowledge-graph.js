(function () {
  "use strict";

  function initKnowledgeGraph() {
    var dataEl = document.getElementById("knowledge-graph-data");
    var canvas = document.querySelector("[data-kg-canvas]");
    if (!dataEl || !canvas) return;

    var raw;
    try {
      raw = JSON.parse(dataEl.textContent || "{}");
    } catch (err) {
      return;
    }

    var posts = Array.isArray(raw.posts) ? raw.posts : [];
    var categories = Array.isArray(raw.categories) ? raw.categories : [];
    if (!posts.length || !categories.length) return;

    var isZh = (document.documentElement.lang || raw.lang || "").toLowerCase().indexOf("zh") === 0;
    var t = isZh
      ? {
          catBadge: "分类节点",
          catPostsSummary: function (n) { return "共收录 " + n + " 篇文章"; },
          openCatPage: "查看该分类全部文章 ↗",
          readPost: "阅读原文 ↗",
          relatedLabel: function (n) { return "关联文章 (" + n + ")"; },
          relRef: "互链",
          relTag: "同标签",
          noRelations: "暂无关联文章，双击节点可直接阅读原文。"
        }
      : {
          catBadge: "Category",
          catPostsSummary: function (n) { return n + " posts"; },
          openCatPage: "View all in category ↗",
          readPost: "Read post ↗",
          relatedLabel: function (n) { return "Connected posts (" + n + ")"; },
          relRef: "Linked",
          relTag: "Shared tag",
          noRelations: "No linked posts yet. Double-click a node to read the post."
        };

    var ctx = canvas.getContext("2d");
    var tooltipEl = document.querySelector("[data-kg-tooltip]");
    var inspectorEl = document.querySelector("[data-kg-inspector]");

    function decodeSafe(str) {
      try {
        return decodeURIComponent(str);
      } catch (e) {
        return str;
      }
    }

    function normKey(str) {
      return String(str || "")
        .toLowerCase()
        .trim()
        .replace(/\/+$/, "")
        .replace(/\s+/g, "-");
    }

    function stripPostKey(urlStr) {
      var clean = String(urlStr || "").split("#")[0].split("?")[0].trim();
      clean = clean.replace(/^https?:\/\/[^/]+/, "");
      clean = clean.replace(/^\/+/, "/").replace(/\/+$/, "");
      return decodeSafe(clean).toLowerCase();
    }

    function domainIndex(catName) {
      var k = normKey(catName);
      if (k.indexOf("agent") !== -1) return 0;
      if (k.indexOf("reinforcement") !== -1 || k.indexOf("artificial") !== -1 || k.indexOf("人工智能") !== -1) return 1;
      if (k === "go" || k.indexOf("network") !== -1 || k.indexOf("architecture") !== -1 || k.indexOf("algorithm") !== -1 || k.indexOf("operating") !== -1 || k.indexOf("翻译") !== -1 || k.indexOf("translation") !== -1) return 2;
      if (k.indexOf("生活") !== -1 || k.indexOf("life") !== -1 || k.indexOf("职业") !== -1 || k.indexOf("career") !== -1) return 3;
      return 4;
    }

    var clusterAnchors = [
      { cx: -165, cy: -60 },
      { cx: 195, cy: -75 },
      { cx: -135, cy: 175 },
      { cx: 195, cy: 155 },
      { cx: 10, cy: 10 }
    ];

    function shortPostLabel(post) {
      var title = String(post.title || "");
      var mSeries = title.match(/Anthropic Agent 演进（([一二三四])）：(.+)$/);
      if (mSeries) {
        var sub = mSeries[2].replace(/Context Reset 与 Structured Handoff/, "Context Reset").replace(/Planner–Generator–Evaluator 质量闭环/, "Evaluator 闭环");
        return "演进(" + mSeries[1] + ") " + (sub.length > 14 ? sub.slice(0, 14) + "…" : sub);
      }
      var mEnSeries = title.match(/Anthropic Agent Evolution, Part (\d+):\s*(.+)$/i);
      if (mEnSeries) {
        var enSub = mEnSeries[2];
        return "Evolution " + mEnSeries[1] + ": " + (enSub.length > 14 ? enSub.slice(0, 14) + "…" : enSub);
      }
      var mRl = title.match(/强化学习（([一二三四])）：(.+)$/);
      if (mRl) {
        var rlSub = mRl[2].replace(/^从\s*/, "");
        return "RL(" + mRl[1] + ") " + (rlSub.length > 13 ? rlSub.slice(0, 13) + "…" : rlSub);
      }
      var mEnRl = title.match(/Reinforcement Learning (\d+):\s*(.+)$/i);
      if (mEnRl) {
        var enRlSub = mEnRl[2].replace(/^From\s+/i, "");
        return "RL " + mEnRl[1] + ": " + (enRlSub.length > 14 ? enRlSub.slice(0, 14) + "…" : enRlSub);
      }
      var limit = isZh ? 18 : 24;
      return title.length > limit ? title.slice(0, limit - 1) + "…" : title;
    }

    var nodes = [];
    var nodeById = {};
    var catLookup = {};

    for (var ci = 0; ci < categories.length; ci++) {
      var cat = categories[ci];
      var dIdx = domainIndex(cat.label || cat.id);
      var anchor = clusterAnchors[dIdx];
      var cAngle = (ci / Math.max(1, categories.length)) * Math.PI * 2;
      var cNode = {
        id: "cat:" + cat.id,
        kind: "category",
        catId: cat.id,
        label: cat.label || cat.id,
        count: cat.count || 0,
        url: cat.url,
        domain: dIdx,
        x: anchor.cx + Math.cos(cAngle) * 75,
        y: anchor.cy + Math.sin(cAngle) * 75,
        vx: 0,
        vy: 0,
        radius: 10 + Math.min(9, Math.sqrt(cat.count || 1) * 2.3)
      };
      nodes.push(cNode);
      nodeById[cNode.id] = cNode;
      catLookup[normKey(cat.id)] = cNode;
      catLookup[normKey(cat.label)] = cNode;
      catLookup[String(cat.id || "").toLowerCase().trim()] = cNode;
      catLookup[String(cat.label || "").toLowerCase().trim()] = cNode;
    }

    var postNodeByPath = {};
    var postNodes = [];
    for (var pi = 0; pi < posts.length; pi++) {
      var p = posts[pi];
      var pCats = Array.isArray(p.categories) ? p.categories : [];
      var primaryCatName = pCats[0] || "";
      var primaryCatNode = catLookup[normKey(primaryCatName)] || catLookup[primaryCatName.toLowerCase().trim()] || null;
      var pdIdx = primaryCatNode ? primaryCatNode.domain : domainIndex(primaryCatName);
      var pAnchor = clusterAnchors[pdIdx];
      var pAngle = pi * 2.39996;
      var pSpread = 55 + (pi % 5) * 24;
      var pNode = {
        id: "post:" + p.id,
        kind: "post",
        post: p,
        label: shortPostLabel(p),
        primaryCat: primaryCatNode ? primaryCatNode.label : primaryCatName,
        catIds: [],
        domain: pdIdx,
        x: pAnchor.cx + Math.cos(pAngle) * pSpread,
        y: pAnchor.cy + Math.sin(pAngle) * pSpread,
        vx: 0,
        vy: 0,
        radius: 5.5
      };

      for (var pci = 0; pci < pCats.length; pci++) {
        var rawC = pCats[pci];
        var matchedCat = catLookup[normKey(rawC)] || catLookup[String(rawC || "").toLowerCase().trim()];
        if (matchedCat && pNode.catIds.indexOf(matchedCat.catId) === -1) {
          pNode.catIds.push(matchedCat.catId);
        }
      }

      nodes.push(pNode);
      postNodes.push(pNode);
      nodeById[pNode.id] = pNode;

      var fullKey = stripPostKey(p.id);
      postNodeByPath[fullKey] = pNode;
      var slugPart = fullKey.split("/").pop();
      if (slugPart) {
        postNodeByPath["/post/" + slugPart] = pNode;
        postNodeByPath["/en/post/" + slugPart] = pNode;
      }
    }

    var edges = [];
    var seenEdge = {};
    function addEdge(aNode, bNode, type) {
      if (!aNode || !bNode || aNode.id === bNode.id) return;
      var key = aNode.id < bNode.id ? (type + ":" + aNode.id + "|" + bNode.id) : (type + ":" + bNode.id + "|" + aNode.id);
      if (seenEdge[key]) return;
      seenEdge[key] = true;
      edges.push({ source: aNode, target: bNode, type: type });
    }

    for (var ei = 0; ei < postNodes.length; ei++) {
      var pn = postNodes[ei];
      for (var k = 0; k < pn.catIds.length; k++) {
        addEdge(pn, nodeById["cat:" + pn.catIds[k]], "cat");
      }
      var links = Array.isArray(pn.post.links) ? pn.post.links : [];
      for (var li = 0; li < links.length; li++) {
        var lk = stripPostKey(links[li]);
        var targetNode = postNodeByPath[lk];
        if (!targetNode) {
          var lSlug = lk.split("/").pop();
          targetNode = postNodeByPath[(isZh ? "/post/" : "/en/post/") + lSlug] || postNodeByPath["/post/" + lSlug];
        }
        if (targetNode) addEdge(pn, targetNode, "ref");
      }
    }

    var tagDf = {};
    for (var ti = 0; ti < postNodes.length; ti++) {
      var seenTagOnPost = {};
      var pTags = Array.isArray(postNodes[ti].post.tags) ? postNodes[ti].post.tags : [];
      for (var tj = 0; tj < pTags.length; tj++) {
        var tk = String(pTags[tj] || "").toLowerCase().trim();
        if (!tk || seenTagOnPost[tk]) continue;
        seenTagOnPost[tk] = true;
        tagDf[tk] = (tagDf[tk] || 0) + 1;
      }
    }

    for (var i = 0; i < postNodes.length; i++) {
      for (var j = i + 1; j < postNodes.length; j++) {
        var aNode = postNodes[i];
        var bNode = postNodes[j];
        var aTags = Array.isArray(aNode.post.tags) ? aNode.post.tags : [];
        var bTagsLower = {};
        var bTags = Array.isArray(bNode.post.tags) ? bNode.post.tags : [];
        for (var bt = 0; bt < bTags.length; bt++) {
          bTagsLower[String(bTags[bt] || "").toLowerCase().trim()] = true;
        }
        var sharedCount = 0;
        for (var at = 0; at < aTags.length; at++) {
          var ak = String(aTags[at] || "").toLowerCase().trim();
          var df = tagDf[ak] || 0;
          if (df >= 2 && df <= 12 && bTagsLower[ak]) {
            sharedCount++;
          }
        }
        var crossCategory = aNode.primaryCat !== bNode.primaryCat;
        if (sharedCount >= 2 || (crossCategory && sharedCount >= 1)) {
          addEdge(aNode, bNode, "tag");
        }
      }
    }

    var degMap = {};
    for (var ei2 = 0; ei2 < edges.length; ei2++) {
      var ed = edges[ei2];
      if (ed.type !== "cat") {
        degMap[ed.source.id] = (degMap[ed.source.id] || 0) + 1;
        degMap[ed.target.id] = (degMap[ed.target.id] || 0) + 1;
      }
    }
    for (var pi2 = 0; pi2 < postNodes.length; pi2++) {
      var pNode2 = postNodes[pi2];
      pNode2.radius = 5.2 + Math.min(4.8, (degMap[pNode2.id] || 0) * 0.75);
    }

    var neighborMap = {};
    for (var ni = 0; ni < nodes.length; ni++) neighborMap[nodes[ni].id] = {};
    for (var ei3 = 0; ei3 < edges.length; ei3++) {
      var e = edges[ei3];
      neighborMap[e.source.id][e.target.id] = e.type;
      neighborMap[e.target.id][e.source.id] = e.type;
    }

    var defaultZoom = canvas.clientWidth < 520 ? 0.68 : 0.90;
    var state = {
      selectedNodeId: "cat:" + categories[0].id,
      focusedCatId: null,
      hoveredNodeId: null,
      camX: 0,
      camY: 15,
      zoom: defaultZoom,
      defaultZoom: defaultZoom,
      targetCamX: null,
      targetCamY: null,
      targetZoom: null,
      dragNode: null,
      isPanning: false,
      panStartX: 0,
      panStartY: 0,
      camStartX: 0,
      camStartY: 0,
      didMove: false,
      rafId: 0,
      ticksLeft: 280
    };

    var sectionEl = document.querySelector(".kg-section");
    var termLinks = document.querySelectorAll("[data-kg-cat]");

    function syncTermsActive() {
      for (var i2 = 0; i2 < termLinks.length; i2++) {
        var el = termLinks[i2];
        var catKey = el.getAttribute("data-kg-cat");
        var isActive = Boolean(state.focusedCatId && (catKey === state.focusedCatId || normKey(catKey) === normKey(state.focusedCatId)));
        el.classList.toggle("is-active", isActive);
        if (isActive) {
          el.setAttribute("aria-current", "true");
        } else {
          el.removeAttribute("aria-current");
        }
      }
    }

    function focusCategory(catId, scrollIntoView) {
      if (!catId || state.focusedCatId === catId) {
        state.focusedCatId = null;
        state.targetCamX = 0;
        state.targetCamY = 15;
        state.targetZoom = state.defaultZoom;
        syncTermsActive();
        wake(90);
        return;
      }

      var catNode = nodeById["cat:" + catId];
      if (!catNode) {
        for (var ci2 = 0; ci2 < categories.length; ci2++) {
          if (normKey(categories[ci2].id) === normKey(catId)) {
            catId = categories[ci2].id;
            catNode = nodeById["cat:" + catId];
            break;
          }
        }
      }
      if (!catNode) return;

      state.focusedCatId = catId;
      state.selectedNodeId = catNode.id;

      var cluster = [catNode];
      for (var pi3 = 0; pi3 < postNodes.length; pi3++) {
        if (postNodes[pi3].catIds.indexOf(catId) !== -1) {
          cluster.push(postNodes[pi3]);
        }
      }

      var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      var sumX = 0, sumY = 0;
      for (var k2 = 0; k2 < cluster.length; k2++) {
        var nd = cluster[k2];
        sumX += nd.x;
        sumY += nd.y;
        if (nd.x < minX) minX = nd.x;
        if (nd.x > maxX) maxX = nd.x;
        if (nd.y < minY) minY = nd.y;
        if (nd.y > maxY) maxY = nd.y;
      }

      var cx = sumX / cluster.length;
      var cy = sumY / cluster.length;
      var span = Math.max(maxX - minX, maxY - minY, 120);
      var rect = canvas.getBoundingClientRect();
      var minDim = Math.max(260, Math.min(rect.width || 680, rect.height || 520));
      var idealZoom = (minDim * 0.56) / span;
      state.targetCamX = cx;
      state.targetCamY = cy;
      state.targetZoom = Math.max(1.05, Math.min(1.32, idealZoom));

      renderInspector();
      syncTermsActive();
      wake(120);

      if (scrollIntoView && sectionEl && sectionEl.scrollIntoView) {
        var sRect = sectionEl.getBoundingClientRect();
        if (sRect.top < 12 || sRect.bottom > window.innerHeight) {
          sectionEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
      }
    }

    function palette() {
      var dark = document.documentElement.dataset.theme === "dark";
      if (dark) {
        return {
          bg: "#131b23",
          card: "#19232c",
          border: "#32404d",
          fg: "#e8eff5",
          muted: "#8ea0b0",
          primary: "#df7a6c",
          domains: ["#df7a6c", "#5bb3a8", "#76a1cc", "#d9a45b", "#a98cb8"]
        };
      }
      return {
        bg: "#faf8f4",
        card: "#ffffff",
        border: "#d8dee4",
        fg: "#1e2d3b",
        muted: "#657482",
        primary: "#aa4f43",
        domains: ["#aa4f43", "#3c7a74", "#4b6c8c", "#b37b3c", "#7d6487"]
      };
    }

    function worldToScreen(wx, wy, w, h) {
      return {
        x: w / 2 + (wx - state.camX) * state.zoom,
        y: h / 2 + (wy - state.camY) * state.zoom
      };
    }

    function screenToWorld(sx, sy, w, h) {
      return {
        x: state.camX + (sx - w / 2) / state.zoom,
        y: state.camY + (sy - h / 2) / state.zoom
      };
    }

    function stepPhysics() {
      var len = nodes.length;
      if (!len) return 0;

      for (var aIdx = 0; aIdx < len; aIdx++) {
        var a = nodes[aIdx];
        for (var bIdx = aIdx + 1; bIdx < len; bIdx++) {
          var b = nodes[bIdx];
          var dx = b.x - a.x;
          var dy = b.y - a.y;
          var d2 = dx * dx + dy * dy;
          if (d2 < 4) { dx = 2; dy = 2; d2 = 8; }
          if (d2 > 95000) continue;
          var dist = Math.sqrt(d2);
          var rep = (a.kind === "category" && b.kind === "category")
            ? 2800
            : ((a.kind === "category" || b.kind === "category") ? 1900 : 1250);
          var f = rep / d2;
          var fx = (dx / dist) * f;
          var fy = (dy / dist) * f;
          if (state.dragNode !== a) { a.vx -= fx; a.vy -= fy; }
          if (state.dragNode !== b) { b.vx += fx; b.vy += fy; }
        }
      }

      for (var eIdx = 0; eIdx < edges.length; eIdx++) {
        var edg = edges[eIdx];
        var s = edg.source;
        var trg = edg.target;
        var edx = trg.x - s.x;
        var edy = trg.y - s.y;
        var edist = Math.sqrt(edx * edx + edy * edy) || 1;
        var targetLen = edg.type === "ref" ? 68 : (edg.type === "cat" ? 96 : 116);
        var k = edg.type === "ref" ? 0.045 : (edg.type === "cat" ? 0.025 : 0.01);
        var ef = (edist - targetLen) * k;
        var efx = (edx / edist) * ef;
        var efy = (edy / edist) * ef;
        if (state.dragNode !== s) { s.vx += efx; s.vy += efy; }
        if (state.dragNode !== trg) { trg.vx -= efx; trg.vy -= efy; }
      }

      var maxSpeed = 0;
      for (var nIdx = 0; nIdx < len; nIdx++) {
        var n = nodes[nIdx];
        if (state.dragNode === n) continue;
        var pull = n.kind === "category" ? 0.012 : 0.008;
        n.vx += (0 - n.x) * pull;
        n.vy += (0 - n.y) * pull;
        n.vx *= 0.84;
        n.vy *= 0.84;
        n.x += Math.max(-12, Math.min(12, n.vx));
        n.y += Math.max(-12, Math.min(12, n.vy));
        var sp = Math.hypot(n.vx, n.vy);
        if (sp > maxSpeed) maxSpeed = sp;
      }
      return maxSpeed;
    }

    function draw() {
      var rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var targetW = Math.round(rect.width * dpr);
      var targetH = Math.round(rect.height * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      var w = rect.width;
      var h = rect.height;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      var pal = palette();
      ctx.clearRect(0, 0, w, h);

      var focusId = state.hoveredNodeId;
      var focusMap = focusId ? neighborMap[focusId] : null;
      var catFocusSet = null;
      if (!focusId && state.focusedCatId) {
        catFocusSet = {};
        catFocusSet["cat:" + state.focusedCatId] = true;
        for (var fi = 0; fi < postNodes.length; fi++) {
          if (postNodes[fi].catIds.indexOf(state.focusedCatId) !== -1) {
            catFocusSet[postNodes[fi].id] = true;
          }
        }
      }

      for (var eIdx = 0; eIdx < edges.length; eIdx++) {
        var edg = edges[eIdx];
        var a = worldToScreen(edg.source.x, edg.source.y, w, h);
        var b = worldToScreen(edg.target.x, edg.target.y, w, h);
        var onFocus = focusId
          ? (edg.source.id === focusId || edg.target.id === focusId)
          : (catFocusSet ? (Boolean(catFocusSet[edg.source.id]) && Boolean(catFocusSet[edg.target.id])) : false);

        ctx.save();
        ctx.globalAlpha = (focusId || catFocusSet)
          ? (onFocus ? 0.92 : 0.08)
          : (edg.type === "ref" ? 0.72 : (edg.type === "cat" ? 0.24 : 0.28));
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        if (edg.type === "ref") {
          ctx.strokeStyle = pal.primary;
          ctx.lineWidth = onFocus ? 2.1 : 1.4;
        } else if (edg.type === "tag") {
          ctx.strokeStyle = onFocus ? pal.domains[1] : pal.muted;
          ctx.lineWidth = onFocus ? 1.4 : 1;
          ctx.setLineDash([4, 3]);
        } else {
          ctx.strokeStyle = pal.border;
          ctx.lineWidth = onFocus ? 1.4 : 0.9;
        }
        ctx.stroke();
        ctx.restore();
      }

      for (var nIdx = 0; nIdx < nodes.length; nIdx++) {
        var n = nodes[nIdx];
        var pt = worldToScreen(n.x, n.y, w, h);
        var isSelected = state.selectedNodeId === n.id;
        var isHovered = state.hoveredNodeId === n.id;
        var inFocus = focusId
          ? (n.id === focusId || Boolean(focusMap && focusMap[n.id]))
          : (catFocusSet ? Boolean(catFocusSet[n.id]) : true);
        var color = pal.domains[n.domain] || pal.domains[0];
        var r = n.radius * Math.max(0.85, Math.min(1.3, state.zoom));

        ctx.save();
        ctx.globalAlpha = inFocus ? 1 : (catFocusSet ? 0.18 : 0.16);

        if (isSelected || isHovered) {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, r + 4.5, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.globalAlpha = inFocus ? 0.22 : 0.08;
          ctx.fill();
          ctx.globalAlpha = inFocus ? 1 : (catFocusSet ? 0.18 : 0.16);
        }

        ctx.beginPath();
        ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
        if (n.kind === "category") {
          ctx.fillStyle = pal.card;
          ctx.fill();
          ctx.lineWidth = isSelected ? 2.8 : 2.1;
          ctx.strokeStyle = color;
          ctx.stroke();
        } else {
          ctx.fillStyle = color;
          ctx.fill();
          if (isSelected) {
            ctx.lineWidth = 2.2;
            ctx.strokeStyle = pal.fg;
            ctx.stroke();
          }
        }

        var showLabel =
          n.kind === "category" ||
          isSelected ||
          isHovered ||
          (focusId && focusMap && focusMap[n.id]) ||
          (catFocusSet && catFocusSet[n.id]) ||
          state.zoom >= 1.35;

        if (showLabel) {
          ctx.font = (n.kind === "category" ? "600 " : "500 ") + "12px -apple-system, BlinkMacSystemFont, sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "top";
          var ly = pt.y + r + 4;
          ctx.lineWidth = 3;
          ctx.strokeStyle = pal.bg;
          ctx.strokeText(n.label, pt.x, ly);
          ctx.fillStyle = n.kind === "category" ? pal.fg : (inFocus ? pal.fg : pal.muted);
          ctx.fillText(n.label, pt.x, ly);
        }

        ctx.restore();
      }
    }

    function wake(ticks) {
      state.ticksLeft = Math.max(state.ticksLeft, ticks || 140);
      if (!state.rafId) {
        state.rafId = requestAnimationFrame(loop);
      }
    }

    function loop() {
      state.rafId = 0;
      var maxSpeed = stepPhysics();
      var camAnimating = false;
      if (state.targetCamX !== null) {
        var dx = state.targetCamX - state.camX;
        var dy = state.targetCamY - state.camY;
        var dz = state.targetZoom - state.zoom;
        if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5 && Math.abs(dz) < 0.005) {
          state.camX = state.targetCamX;
          state.camY = state.targetCamY;
          state.zoom = state.targetZoom;
          state.targetCamX = null;
          state.targetCamY = null;
          state.targetZoom = null;
        } else {
          state.camX += dx * 0.16;
          state.camY += dy * 0.16;
          state.zoom += dz * 0.16;
          camAnimating = true;
        }
      }
      draw();
      state.ticksLeft--;
      if (state.dragNode || state.isPanning || camAnimating || (state.ticksLeft > 0 && maxSpeed > 0.04)) {
        state.rafId = requestAnimationFrame(loop);
      }
    }

    function escapeHtml(s) {
      return String(s || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }

    function renderInspector() {
      if (!inspectorEl) return;
      var node = nodeById[state.selectedNodeId] || nodes[0];
      if (!node) return;

      if (node.kind === "category") {
        var catPosts = [];
        for (var i2 = 0; i2 < postNodes.length; i2++) {
          if (postNodes[i2].catIds.indexOf(node.catId) !== -1) catPosts.push(postNodes[i2]);
        }
        catPosts.sort(function (a, b) {
          return String(b.post.date || "").localeCompare(String(a.post.date || ""));
        });
        var itemsHtml = catPosts.map(function (pn) {
          return (
            '<a class="kg-rel-item" href="' + escapeHtml(pn.post.url) + '" data-kg-node="' + escapeHtml(pn.id) + '">' +
              '<span class="kg-rel-title">' + escapeHtml(pn.post.title) + "</span>" +
              '<span class="kg-rel-meta">' + escapeHtml(pn.post.date) + "</span>" +
            "</a>"
          );
        }).join("");

        inspectorEl.innerHTML =
          '<div class="kg-ins-top">' +
            '<span class="kg-badge">' + escapeHtml(t.catBadge) + "</span>" +
            '<h2 class="kg-ins-title">' + escapeHtml(node.label) + "</h2>" +
            '<p class="kg-ins-muted">' + escapeHtml(t.catPostsSummary(catPosts.length)) + "</p>" +
            (node.url ? '<a class="kg-ins-link" href="' + escapeHtml(node.url) + '">' + escapeHtml(t.openCatPage) + "</a>" : "") +
          "</div>" +
          '<div class="kg-rel-list">' + itemsHtml + "</div>";
      } else {
        var p = node.post;
        var allNeighbors = neighborMap[node.id] || {};
        var relIds = Object.keys(allNeighbors).filter(function (id) { return id.indexOf("post:") === 0; });
        relIds.sort(function (a, b) {
          return (allNeighbors[a] === "ref" ? 0 : 1) - (allNeighbors[b] === "ref" ? 0 : 1);
        });

        var catsHtml = (p.categories || []).map(function (c) {
          return '<span class="kg-badge">' + escapeHtml(c) + "</span>";
        }).join("");

        var relHtml = relIds.length
          ? ('<div class="kg-ins-label">' + escapeHtml(t.relatedLabel(relIds.length)) + '</div><div class="kg-rel-list">' +
              relIds.map(function (rid) {
                var rn = nodeById[rid];
                var isRef = allNeighbors[rid] === "ref";
                return (
                  '<a class="kg-rel-item" href="' + escapeHtml(rn.post.url) + '" data-kg-node="' + escapeHtml(rid) + '">' +
                    '<span class="kg-rel-title">' + escapeHtml(rn.post.title) + "</span>" +
                    '<span class="kg-rel-type ' + (isRef ? "is-ref" : "is-tag") + '">' + escapeHtml(isRef ? t.relRef : t.relTag) + "</span>" +
                  "</a>"
                );
              }).join("") +
            "</div>")
          : ('<p class="kg-ins-muted">' + escapeHtml(t.noRelations) + "</p>");

        inspectorEl.innerHTML =
          '<div class="kg-ins-top">' +
            '<div class="kg-ins-badges">' + catsHtml + '<span class="kg-ins-date">' + escapeHtml(p.date) + "</span></div>" +
            '<h2 class="kg-ins-title">' + escapeHtml(p.title) + "</h2>" +
            '<a class="kg-ins-link" href="' + escapeHtml(p.url) + '">' + escapeHtml(t.readPost) + "</a>" +
          "</div>" +
          '<div class="kg-ins-block">' + relHtml + "</div>";
      }

      var itemLinks = inspectorEl.querySelectorAll("[data-kg-node]");
      for (var j2 = 0; j2 < itemLinks.length; j2++) {
        itemLinks[j2].addEventListener("mouseenter", function () {
          state.hoveredNodeId = this.getAttribute("data-kg-node");
          draw();
        });
        itemLinks[j2].addEventListener("mouseleave", function () {
          state.hoveredNodeId = null;
          draw();
        });
      }
    }

    function findNodeAt(sx, sy) {
      var rect = canvas.getBoundingClientRect();
      var best = null;
      var bestDist = Infinity;
      for (var i2 = 0; i2 < nodes.length; i2++) {
        var n = nodes[i2];
        var pt = worldToScreen(n.x, n.y, rect.width, rect.height);
        var r = n.radius * Math.max(0.85, Math.min(1.3, state.zoom)) + 7;
        var d = Math.hypot(sx - pt.x, sy - pt.y);
        if (d <= r && d < bestDist) {
          best = n;
          bestDist = d;
        }
      }
      return best;
    }

    canvas.addEventListener("pointerdown", function (e) {
      var rect = canvas.getBoundingClientRect();
      var sx = e.clientX - rect.left;
      var sy = e.clientY - rect.top;
      var hit = findNodeAt(sx, sy);
      state.didMove = false;
      if (hit) {
        state.dragNode = hit;
      } else {
        state.isPanning = true;
        state.panStartX = sx;
        state.panStartY = sy;
        state.camStartX = state.camX;
        state.camStartY = state.camY;
      }
      try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
      wake(60);
    });

    canvas.addEventListener("pointermove", function (e) {
      var rect = canvas.getBoundingClientRect();
      var sx = e.clientX - rect.left;
      var sy = e.clientY - rect.top;

      if (state.dragNode) {
        var wp = screenToWorld(sx, sy, rect.width, rect.height);
        if (Math.hypot(wp.x - state.dragNode.x, wp.y - state.dragNode.y) > 2) state.didMove = true;
        state.dragNode.x = wp.x;
        state.dragNode.y = wp.y;
        state.dragNode.vx = 0;
        state.dragNode.vy = 0;
        wake(40);
        return;
      }

      if (state.isPanning) {
        state.targetCamX = null;
        state.targetCamY = null;
        state.targetZoom = null;
        if (Math.hypot(sx - state.panStartX, sy - state.panStartY) > 3) state.didMove = true;
        state.camX = state.camStartX - (sx - state.panStartX) / state.zoom;
        state.camY = state.camStartY - (sy - state.panStartY) / state.zoom;
        draw();
        return;
      }

      var hit = findNodeAt(sx, sy);
      var nextHover = hit ? hit.id : null;
      if (nextHover !== state.hoveredNodeId) {
        state.hoveredNodeId = nextHover;
        draw();
      }
      canvas.style.cursor = hit ? "pointer" : "grab";
      if (tooltipEl) {
        if (hit) {
          tooltipEl.hidden = false;
          tooltipEl.style.left = Math.max(8, Math.min(rect.width - 230, sx + 14)) + "px";
          tooltipEl.style.top = Math.max(8, Math.min(rect.height - 76, sy + 14)) + "px";
          tooltipEl.innerHTML = hit.kind === "category"
            ? '<div class="kg-tip-title">' + escapeHtml(hit.label) + '</div><div class="kg-tip-sub">' + escapeHtml(t.catPostsSummary(hit.count)) + "</div>"
            : '<div class="kg-tip-title">' + escapeHtml(hit.post.title) + '</div><div class="kg-tip-sub">' + escapeHtml(hit.primaryCat + " · " + hit.post.date) + "</div>";
        } else {
          tooltipEl.hidden = true;
        }
      }
    });

    canvas.addEventListener("pointerup", function (e) {
      var rect = canvas.getBoundingClientRect();
      var sx = e.clientX - rect.left;
      var sy = e.clientY - rect.top;
      if (!state.didMove) {
        var hit = findNodeAt(sx, sy);
        if (hit) {
          if (hit.kind === "category") {
            focusCategory(hit.catId, false);
          } else {
            state.selectedNodeId = hit.id;
            if (state.focusedCatId && hit.catIds.indexOf(state.focusedCatId) === -1) {
              state.focusedCatId = null;
              syncTermsActive();
            }
            renderInspector();
            draw();
          }
        } else if (state.focusedCatId) {
          focusCategory(null, false);
        }
      }
      state.dragNode = null;
      state.isPanning = false;
      try { canvas.releasePointerCapture(e.pointerId); } catch (err) {}
    });

    canvas.addEventListener("dblclick", function (e) {
      var rect = canvas.getBoundingClientRect();
      var hit = findNodeAt(e.clientX - rect.left, e.clientY - rect.top);
      if (hit && hit.kind === "post" && hit.post && hit.post.url) {
        window.location.href = hit.post.url;
      } else if (hit && hit.kind === "category" && hit.url) {
        window.location.href = hit.url;
      }
    });

    canvas.addEventListener("wheel", function (e) {
      e.preventDefault();
      state.targetCamX = null;
      state.targetCamY = null;
      state.targetZoom = null;
      var factor = e.deltaY < 0 ? 1.1 : 0.9;
      state.zoom = Math.max(0.45, Math.min(2.6, state.zoom * factor));
      draw();
    }, { passive: false });

    for (var ti2 = 0; ti2 < termLinks.length; ti2++) {
      termLinks[ti2].addEventListener("click", function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        focusCategory(this.getAttribute("data-kg-cat"), true);
      });
    }

    if (typeof MutationObserver !== "undefined") {
      new MutationObserver(function () {
        draw();
      }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    }
    window.addEventListener("resize", draw);

    renderInspector();
    wake(240);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initKnowledgeGraph);
  } else {
    initKnowledgeGraph();
  }
}());
