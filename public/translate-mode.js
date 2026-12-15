/* โหมดแปล (เฉพาะแอดมินที่ล็อกอินจริง)
   เซิร์ฟเวอร์ตรวจคุกกี้จาก /api/admin/ping ถ้าไม่ได้ล็อกอินจะไม่มีปุ่มและใช้โหมดนี้ไม่ได้
   เปิดแล้วรูปจะเป็น <img> จริง (ประกอบชิ้นภาพกลับ + รวมชั้นตัวหนังสือ) ส่วนขยายแปลภาพใช้ได้ */
(function () {
  var ADMIN = false;
  function trOn() { try { return ADMIN && localStorage.getItem("kc-tr") === "1"; } catch (e) { return false; } }
  function setTr(v) { try { localStorage.setItem("kc-tr", v ? "1" : "0"); } catch (e) {} }

  var st = document.createElement("style");
  st.textContent = ".hc-lp img{display:block;width:100%;height:auto}";
  document.head.appendChild(st);

  var _mount = mount;
  mount = function (sp, id, n) {
    if (!trOn()) return _mount(sp, id, n);
    var tok = ++sp._t,
      p = +sp.getAttribute("data-p"),
      hasT = sp.getAttribute("data-t") === "1",
      seed = "inteliosius|" + id + "/" + n + "/" + p,
      src = pageSrc(id, n, p);
    Promise.all([loadImg(src.clean)].concat(hasT ? [loadImg(src.text)] : [])).then(function (ims) {
      if (tok !== sp._t) return;
      var a = document.createElement("canvas");
      drawIm(a, ims[0], seed);
      var out = document.createElement("canvas");
      out.width = a.width; out.height = a.height;
      var x = out.getContext("2d");
      x.fillStyle = "#fff"; x.fillRect(0, 0, out.width, out.height);
      x.drawImage(a, 0, 0);
      if (ims[1]) {
        var b = document.createElement("canvas");
        drawIm(b, ims[1], seed);
        x.drawImage(b, 0, 0);
      }
      out.toBlob(function (blob) {
        if (!blob || tok !== sp._t) return;
        if (sp._u) URL.revokeObjectURL(sp._u);
        sp._u = URL.createObjectURL(blob);
        var im = new Image();
        im.alt = "หน้า " + p;
        im.src = sp._u;
        setCvs(sp, [im]);
        sp._live = 1; sp._fb = 1;   /* _fb=1: ไม่ถูกถอดออกตอนเลื่อนผ่าน */
      }, "image/jpeg", 0.95);
    }).catch(function () {});
  };

  var _block = blockMenu;
  blockMenu = function (e) { if (trOn()) return; _block(e); };

  var _reader = reader;
  reader = function (id, n) {
    _reader(id, n);
    if (!ADMIN) return;
    var t = document.querySelector(".tools");
    if (!t) return;
    var btn = document.createElement("button");
    btn.className = "btn";
    btn.textContent = "โหมดแปล";
    btn.setAttribute("aria-pressed", trOn() ? "true" : "false");
    btn.onclick = function () {
      setTr(!trOn());
      var y = window.scrollY;
      reader(id, n);
      window.scrollTo(0, y);
    };
    t.appendChild(btn);
  };

  fetch("/api/admin/ping", { credentials: "same-origin", cache: "no-store" })
    .then(function (r) {
      ADMIN = r.ok;
      if (ADMIN && /^#r-/.test(location.hash) && typeof route === "function") route();
    })
    .catch(function () {});
})();
