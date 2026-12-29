/* 글과 짝인 유튜브 영상을 글 안에 보여 준다. 목록은 같은 폴더의 videos.json (auto-content/scripts/registry.py 가 만든다).
   누르기 전에는 작은 그림만 받으므로 화면이 느려지지 않는다. 화면에 이미 보이는 곳에는 끼워 넣지 않아 글이 밀리지 않는다. */
(function () {
  var CDN = "https://cdn.jsdelivr.net/gh/wodud1903-beep/blog-assets@main/";
  var host = location.host.replace(/^www\./, ""), path = location.pathname.replace(/\/+$/, "").toLowerCase();
  var body = document.querySelector(".post-body, .entry-content");
  if (!path || !body || !window.fetch) return;
  var warm = host === "2jy.kr" ? ["#e6f7f1,#fff4e3", "#0b5c4c", "#e2620c"] : ["#ede9fe,#fce7f3", "#4c1d95", "#7c3aed"];

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function length(s) { return s >= 60 ? Math.floor(s / 60) + "분" + (s % 60 ? " " + (s % 60) + "초" : "") : s + "초"; }

  function card(v) {
    var long = v.k === "long", box = el("div", "ytc" + (long ? " long" : "")), face = el("button"), im = new Image(), txt = el("div", "ytt");
    var page = long ? "https://www.youtube.com/watch?v=" + v.id : "https://www.youtube.com/shorts/" + v.id;
    face.type = "button"; face.setAttribute("aria-label", "영상 보기: " + v.t);
    im.alt = ""; im.loading = "lazy"; im.decoding = "async"; im.src = v.img ? CDN + v.img : "https://i.ytimg.com/vi/" + v.id + "/hqdefault.jpg";
    face.appendChild(im); face.appendChild(el("i"));
    txt.appendChild(el("span", "ytg", (long ? "자세한 영상 " : "짧은 영상 ") + length(v.s || 0)));
    txt.appendChild(el("b", "", v.t));
    var a = el("a", "", "유튜브에서 보기"); a.href = page; a.target = "_blank"; a.rel = "noopener"; txt.appendChild(a);
    face.onclick = function () {
      var f = document.createElement("iframe"), w = el("div", "ytf");
      f.src = "https://www.youtube.com/embed/" + v.id + "?autoplay=1&playsinline=1&rel=0"; f.title = v.t;
      f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true;
      w.appendChild(f); box.replaceChild(w, face); box.classList.add("on");
    };
    box.appendChild(face); box.appendChild(txt);
    return box;
  }

  function data(v) {
    var s = document.createElement("script"); s.type = "application/ld+json";
    s.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "VideoObject", name: v.t, description: v.d || v.t,
      thumbnailUrl: [v.img ? CDN + v.img : "https://i.ytimg.com/vi/" + v.id + "/hqdefault.jpg"], uploadDate: v.at, duration: "PT" + (v.s || 0) + "S",
      embedUrl: "https://www.youtube.com/embed/" + v.id });
    document.head.appendChild(s);
  }

  var css = ".ytc{display:flex;gap:16px;align-items:center;margin:28px 0;padding:14px;border-radius:18px;background:linear-gradient(100deg," + warm[0] + ");word-break:keep-all}" +
    ".ytc button{flex:none;position:relative;width:112px;aspect-ratio:9/16;padding:0;border:0;border-radius:14px;overflow:hidden;background:#111;cursor:pointer}" +
    ".ytc.long button{width:46%;max-width:320px;aspect-ratio:16/9}" +
    ".ytc button img{display:block!important;width:100%!important;height:100%!important;max-width:none!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;box-shadow:none!important;object-fit:cover}" +
    ".ytc button i{position:absolute;left:50%;top:50%;width:48px;height:48px;margin:-24px 0 0 -24px;border-radius:50%;background:rgba(0,0,0,.62);transition:background .15s}" +
    ".ytc button i:after{content:'';position:absolute;left:19px;top:14px;border:10px solid transparent;border-left:16px solid #fff;border-right:0}" +
    ".ytc button:hover i,.ytc button:focus-visible i{background:#e11d48}.ytc button:focus-visible{outline:3px solid " + warm[2] + ";outline-offset:3px}" +
    ".ytt{flex:1;min-width:0}.ytt .ytg{display:inline-block;padding:3px 11px;border-radius:99px;background:" + warm[2] + ";color:#fff;font-size:14px;font-weight:700;line-height:1.5}" +
    ".ytt b{display:block;margin:9px 0 8px;color:" + warm[1] + ";font-size:19px;line-height:1.45}.ytt a{display:inline-block;padding:8px 0;color:" + warm[1] + ";font-size:16px;font-weight:600;text-decoration:underline;text-underline-offset:3px}" +
    ".ytf{width:min(100%,300px);aspect-ratio:9/16;border-radius:14px;overflow:hidden;background:#111}.ytc.long .ytf{width:100%;aspect-ratio:16/9}.ytf iframe{display:block;width:100%;height:100%;border:0}" +
    ".ytc.on{flex-direction:column}.ytc.on .ytt{text-align:center}" +
    "@media(max-width:520px){.ytc.long:not(.on){flex-direction:column;align-items:stretch}.ytc.long button{width:100%;max-width:none}.ytt b{font-size:17px}}";

  fetch(CDN + "site/videos.json", { cache: "no-cache" }).then(function (r) { return r.json(); }).then(function (d) {
    var rows = ((d.posts || {})[host + path] || []).filter(function (v) { return new Date(v.at) <= new Date(); }).slice(0, 2);
    if (!rows.length) return;
    var heads = Array.prototype.slice.call(body.querySelectorAll("h2")), below = heads.filter(function (h) { return h.getBoundingClientRect().top > window.innerHeight; });
    var spot = below[0] || heads[1] || heads[0];
    if (!spot) return;
    var st = el("style"); st.textContent = css; document.head.appendChild(st);
    rows.forEach(function (v) { spot.parentNode.insertBefore(card(v), spot); data(v); });
  }).catch(function () {});
})();

/* '사건 이야기' 메뉴: 그 주제의 글이 하나라도 올라온 뒤에만 위쪽 메뉴에 보인다(퇴근 전 AI) */
(function () {
  var nav = document.querySelector(".gt-nav"), L = "사건 이야기", K = "gt-late-2"; if (!nav || !window.fetch) return;
  function add() {
    if ([].some.call(nav.querySelectorAll("a"), function (x) { return x.textContent === L; })) return;
    var a = document.createElement("a"); a.href = "/search/label/" + encodeURIComponent(L); a.textContent = L;
    if (decodeURIComponent(location.pathname) === "/search/label/" + L) { a.className = "on"; a.setAttribute("aria-current", "page"); }
    nav.insertBefore(a, nav.lastElementChild);
  }
  var s = null; try { s = localStorage.getItem(K); } catch (e) {}
  if (s) return add();
  fetch("/feeds/posts/summary/-/" + encodeURIComponent(L) + "?alt=json&max-results=1").then(function (r) { return r.json(); }).then(function (d) {
    if (+d.feed.openSearch$totalResults.$t > 0) { try { localStorage.setItem(K, "1"); } catch (e) {} add(); }
  }).catch(function () {});
})();
