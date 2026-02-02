(function () {
  const SKEY = "bizdash_session_v2";

  function setThemeFromStorage() {
    const t = localStorage.getItem("bizdash_theme") || "light";
    document.documentElement.dataset.theme = t;
  }
  setThemeFromStorage();

  function setSession(s) { localStorage.setItem(SKEY, JSON.stringify(s)); }
  function getSession() { try { return JSON.parse(localStorage.getItem(SKEY)); } catch { return null; } }
  function clearSession() { localStorage.removeItem(SKEY); }

  function login(email, password) {
    const st = window.BizDashStore.get();
    const e = (email || "").trim().toLowerCase();
    const u = st.users.find(x => x.email === e && x.password === password);
    if (!u) return { ok: false, error: "Credenciales incorrectas." };

    // Cliente: forzar negocio permitido
    if (u.role === "client") {
      const firstBiz = u.bizIds?.[0];
      if (firstBiz) window.BizDashStore.setActiveBiz(firstBiz);
    }

    setSession({ userId: u.id, role: u.role, email: u.email });
    return { ok: true };
  }

  function requireAuth() {
    const s = getSession();
    if (!s) location.href = "index.html";
    return s;
  }

  function currentUser() {
    const s = getSession();
    if (!s) return null;
    const st = window.BizDashStore.get();
    return st.users.find(u => u.id === s.userId) || null;
  }

  // bind login form
  const form = document.getElementById("loginForm");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = form.email.value;
      const pass = form.password.value;
      const res = login(email, pass);
      if (!res.ok) return alert(res.error);
      location.href = "app.html";
    });
  }

  window.BizDashAuth = { login, getSession, clearSession, requireAuth, currentUser };
})();
