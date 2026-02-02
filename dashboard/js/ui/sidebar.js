window.SidebarUI = {
  render({ user }) {
    const isAdmin = user.role === "admin";

    const items = [
      { key: "overview", label: "📊 Overview", show: true },
      { key: "sales", label: "🧾 Ventas", show: true },
      { key: "users", label: "👥 Usuarios", show: isAdmin },
    ].filter(i => i.show);

    return `
      <div class="sb-head">
        <div class="logo">BD</div>
        <div class="sb-title">
          <strong>BizDash</strong>
          <small>${user.role.toUpperCase()}</small>
        </div>
      </div>

      <nav class="nav" id="nav">
        ${items.map(i => `<button data-route="${i.key}">${i.label}</button>`).join("")}
      </nav>

      <div class="sb-foot">
        <button class="btn" id="themeBtn">🌓 Tema</button>
        <button class="btn danger" id="logoutBtn">Salir</button>
      </div>
    `;
  },

  mount() {
    const nav = document.getElementById("nav");
    const btns = [...nav.querySelectorAll("button")];

    function setActive(key) {
      btns.forEach(b => b.classList.toggle("active", b.dataset.route === key));
    }

    btns.forEach(b => {
      b.addEventListener("click", () => {
        setActive(b.dataset.route);
        window.BizDashRouter.render(b.dataset.route);
      });
    });

    setActive(window.__BIZDASH_ROUTE || "overview");

    document.getElementById("themeBtn").onclick = () => {
      const cur = document.documentElement.dataset.theme || "light";
      const next = cur === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      localStorage.setItem("bizdash_theme", next);
    };

    document.getElementById("logoutBtn").onclick = () => {
      window.BizDashAuth.clearSession();
      location.href = "index.html";
    };
  }
};
