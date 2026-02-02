(function () {
  const app = document.getElementById("app");

  const map = {
    overview: () => window.PageOverview,
    sales: () => window.PageSales,
    users: () => window.PageUsers,
  };

  function render(key) {
    const session = window.BizDashAuth.requireAuth();
    const user = window.BizDashAuth.currentUser();
    const st = window.BizDashStore.get();

    const page = (map[key]?.() || map.overview()) || null;
    if (!page || typeof page.render !== "function") {
      app.innerHTML = `<section class="card"><h3>Error</h3><p class="muted">No se encontró la página.</p></section>`;
      return;
    }

    // permisos
    if (page.access && !page.access(user)) {
      return render("overview");
    }

    app.classList.remove("fade-in");
    app.innerHTML = page.render({ session, user, state: st });
    void app.offsetWidth;
    app.classList.add("fade-in");

    if (typeof page.mount === "function") {
      page.mount({ session, user, state: st, routeKey: key });
    }

    window.__BIZDASH_ROUTE = key;

    // refrescar topbar si existe
    if (window.TopbarUI?.refresh) {
      window.TopbarUI.refresh({ user, state: window.BizDashStore.get(), routeKey: key });
    }
  }

  window.BizDashRouter = { render };
})();
