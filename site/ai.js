/* '퇴근 전 AI' 화면 도우미: 목록 그림을 선명하게, 빠진 표지 채우기, 메뉴·검색 단추 */
(function () {
  var $ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var menu = document.getElementById("gt-menu"), find = document.getElementById("gt-search"), box = document.getElementById("gt-find");
  var side = document.querySelector(".sidebar-container"), root = document.body;
  function drawer(open) { root.classList.toggle("gt-open", open); if (menu) menu.setAttribute("aria-expanded", open); }
  function search(open) { box.classList.toggle("open", open); find.setAttribute("aria-expanded", open); if (open) box.querySelector("input").focus(); }
  if (menu && side) {
    menu.setAttribute("aria-expanded", "false");
    menu.onclick = function () { var o = !root.classList.contains("gt-open"); if (o && box) search(false); drawer(o); if (o) $("details", side).forEach(function (d) { d.open = true; }); };
    document.addEventListener("click", function (e) { if (!side.contains(e.target) && !menu.contains(e.target)) drawer(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && root.classList.contains("gt-open")) { drawer(false); menu.focus(); } });
  }
  if (find && box) find.onclick = function () { drawer(false); search(!box.classList.contains("open")); };
  var here = decodeURIComponent(location.pathname);
  $(".gt-nav a").forEach(function (a) { if (decodeURIComponent(a.pathname) === here) { a.className = "on"; a.setAttribute("aria-current", "page"); } });
  /* 늦게 생긴 메뉴('이슈 정리', '사건 이야기')는 그 주제의 글이 하나라도 올라온 뒤에만 보인다(빈 메뉴를 만들지 않는다) */
  var nav = document.querySelector(".gt-nav");
  ["이슈 정리", "사건 이야기"].forEach(function (LATE, n) {
    var KEY = "gt-late-" + (n + 1);
    function late() {
      if ($(".gt-nav a").some(function (x) { return x.textContent === LATE; })) return;
      var a = document.createElement("a"); a.href = "/search/label/" + encodeURIComponent(LATE); a.textContent = LATE;
      if (here === "/search/label/" + LATE) { a.className = "on"; a.setAttribute("aria-current", "page"); }
      nav.insertBefore(a, nav.lastElementChild);
    }
    if (!nav || !window.fetch) return;
    var seen = null; try { seen = localStorage.getItem(KEY); } catch (e) {}
    if (seen) late(); else fetch("/feeds/posts/summary/-/" + encodeURIComponent(LATE) + "?alt=json&max-results=1").then(function (r) { return r.json(); }).then(function (d) {
      if (+d.feed.openSearch$totalResults.$t > 0) { try { localStorage.setItem(KEY, "1"); } catch (e) {} late(); }
    }).catch(function () {});
  });
  function sharp(im, size) {
    if (im.src.indexOf("googleusercontent.com") < 0) return;
    var src = im.src.replace(/=[ws]\d+[^/]*$/, "");
    im.removeAttribute("srcset"); im.removeAttribute("sizes"); im.src = src + size + "-p-k-no-nu"; im.alt = "";
  }
  $(".PopularPosts .item-thumbnail img").forEach(function (im) { sharp(im, "=w640-h360"); });
  var lab = document.querySelector(".label-view .search-label");
  if (lab && lab.tagName !== "H1") { var box2 = lab.parentNode; box2.textContent = ""; box2.appendChild(lab); box2.appendChild(document.createTextNode(" 글 모음")); }
  /* 날짜를 우리말 순서로: '12월 25, 2026' → '2026년 12월 25일' */
  function kdate(r) { $("time.published", r).forEach(function (t) { var m = /^(\d{4})-(\d\d)-(\d\d)/.exec(t.getAttribute("datetime") || ""); if (m) t.textContent = m[1] + "년 " + +m[2] + "월 " + +m[3] + "일"; }); }
  kdate(document);
  if (document.body.classList.contains("item-view")) return;
  var CDN = "https://cdn.jsdelivr.net/gh/wodud1903-beep/blog-assets@";
  function each(root) {
    var need = []; kdate(root);
    $(".post", root).forEach(function (p) {
      var im = p.querySelector(".snippet-thumbnail img"), t = p.querySelector(".post-title a");
      if (im) {
        sharp(im, p.closest(".FeaturedPost") ? "=w1000-h563" : "=w640-h360");
      } else if (t) need.push([p, t.href.replace(/^http:/, "https:")]);
    });
    if (!need.length || !window.fetch) return;
    fetch("/feeds/posts/default?alt=json&max-results=25").then(function (r) { return r.json(); }).then(function (d) {
      var m = {};
      (d.feed.entry || []).forEach(function (e) {
        var u = e.link.filter(function (l) { return l.rel === "alternate"; })[0], g = (e.content ? e.content.$t : "").match(/<img[^>]+src="([^"]+)"/);
        if (u && g) m[u.href.replace(/^http:/, "https:")] = g[1];
      });
      need.forEach(function (n) {
        var s = m[n[1]]; if (!s || s.indexOf(CDN) !== 0) return;
        var v = document.createElement("div"), i = new Image(); v.className = "snippet-thumbnail"; i.alt = ""; i.src = s; v.appendChild(i); n[0].appendChild(v);
      });
    }).catch(function () {});
  }
  each(document);
  /* 글 목록을 미리 채운다. 다음 화면에 글이 없으면 '글 더보기'를 숨기고, 있으면 세 칸이 맞게 자른 뒤 주소를 맞춘다 */
  var list = document.querySelector("#Blog1 .blog-posts"), pager = document.querySelector("a.blog-pager-older-link");
  if (!list || !pager || !window.fetch) return;
  var max = document.querySelector(".gt-hero") ? 9 : 12, cards = function () { return $(":scope > article", list); };
  var hide = function () { pager.style.setProperty("display", "none", "important"); };
  (function fill(url, turn) {
    fetch(url).then(function (r) { if (!r.ok) throw r; return r.text(); }).then(function (t) {
      var d = new DOMParser().parseFromString(t, "text/html"), next = d.querySelector("a.blog-pager-older-link"), add = document.createElement("div");
      var got = $("#Blog1 .blog-posts > article", d);
      if (!got.length) return hide();
      got.forEach(function (a) { $("script", a).forEach(function (x) { x.remove(); }); add.appendChild(document.importNode(a, true)); });
      each(add);
      while (add.firstChild) list.appendChild(add.firstChild);
      var all = cards();
      if (all.length <= max) { if (!next) return hide(); if (turn < 4) return fill(next.href, turn + 1); }
      while (all.length > max || (all.length > 3 && all.length % 3)) list.removeChild(all.pop());
      var u = new URL(pager.href), tm = all[all.length - 1].querySelector("time.published");
      u.searchParams.set("updated-max", tm.getAttribute("datetime")); u.searchParams.delete("start"); pager.href = u.href;
    }).catch(function () {});
  })(pager.href, 0);
})();
