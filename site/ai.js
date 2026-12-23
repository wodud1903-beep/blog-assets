/* '퇴근 전 AI' 화면 도우미: 목록 그림을 선명하게, 빠진 표지 채우기, 메뉴·검색 단추 */
(function () {
  var $ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var menu = document.getElementById("gt-menu"), find = document.getElementById("gt-search"), box = document.getElementById("gt-find");
  if (menu) menu.onclick = function () { var b = document.querySelector(".hamburger-menu"); if (b) b.click(); };
  if (find) find.onclick = function () { var o = box.classList.toggle("open"); find.setAttribute("aria-expanded", o); if (o) box.querySelector("input").focus(); };
  var here = decodeURIComponent(location.pathname);
  $(".gt-nav a").forEach(function (a) { if (decodeURIComponent(a.pathname) === here) { a.className = "on"; a.setAttribute("aria-current", "page"); } });
  function sharp(im, size) {
    if (im.src.indexOf("googleusercontent.com") < 0) return;
    var src = im.src.replace(/=[ws]\d+[^/]*$/, "");
    im.removeAttribute("srcset"); im.removeAttribute("sizes"); im.src = src + size + "-p-k-no-nu"; im.alt = "";
  }
  $(".PopularPosts .item-thumbnail img").forEach(function (im) { sharp(im, "=w640-h360"); });
  var lab = document.querySelector(".label-view .search-label");
  if (lab) { var box2 = lab.parentNode; box2.textContent = ""; box2.appendChild(lab); box2.appendChild(document.createTextNode(" 글 모음")); }
  if (document.body.classList.contains("item-view")) return;
  var CDN = "https://cdn.jsdelivr.net/gh/wodud1903-beep/blog-assets@";
  function each(root) {
    var need = [];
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
  /* 첫 화면에 글을 더 채운다(블로거가 몇 개만 보내 줄 때가 있다). 세 칸이 맞게 자르고 '글 더보기' 주소도 맞춘다 */
  var list = document.querySelector("#Blog1 .blog-posts"), pager = document.querySelector("a.blog-pager-older-link");
  if (!document.querySelector(".gt-hero") || !list || !pager || !window.fetch) return;
  fetch(pager.href).then(function (r) { return r.text(); }).then(function (t) {
    var d = new DOMParser().parseFromString(t, "text/html"), next = d.querySelector("a.blog-pager-older-link"), add = document.createElement("div");
    $("#Blog1 .blog-posts > article", d).forEach(function (a) { $("script", a).forEach(function (x) { x.remove(); }); add.appendChild(document.importNode(a, true)); });
    if (!add.children.length) return;
    each(add);
    var pick = $("article", add).filter(function (a) { return a.classList.contains("post-outer-container"); });
    pick.forEach(function (a) { list.appendChild(a); });
    var all = $(":scope > article", list), cut = next || all.length > 9;
    while (cut && (all.length > 9 || all.length % 3)) list.removeChild(all.pop());
    if (cut) { var tm = all[all.length - 1].querySelector("time.published"); pager.href = "/search?updated-max=" + encodeURIComponent(tm.getAttribute("datetime")) + "&max-results=9"; }
    else pager.style.setProperty("display", "none", "important");
  }).catch(function () {});
})();
