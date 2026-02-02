window.TopbarUI = {
  render({ user, state, routeKey }) {
    const biz = state.businesses.find(b => b.id === state.activeBizId);

    const title = routeKey === "sales" ? "Ventas"
                : routeKey === "users" ? "Usuarios"
                : "Overview";

    return `
      <div class="row" style="width:100%">
        <div>
          <h2 id="pageTitle">${title}</h2>
          <p class="muted" id="pageSubtitle">${biz?.name || ""}</p>
        </div>

        <div class="row" style="gap:10px">
          <select id="bizSelect"></select>
          ${user.role === "admin" ? `<button class="btn primary" id="newBizBtn">+ Negocio</button>` : ``}
          <input class="search" placeholder="Buscar..." disabled />
          <div class="userpill">${user.email}</div>
        </div>
      </div>
    `;
  },

  refresh({ user, state, routeKey }) {
    // Re-render topbar (simple y robusto)
    const topbar = document.getElementById("topbar");
    topbar.innerHTML = this.render({ user, state, routeKey });
    this.mount({ user, state, routeKey });
  },

  mount({ user, state }) {
    const st = state;

    // negocios visibles según rol
    let visibleBiz = st.businesses;
    if (user.role === "client") {
      visibleBiz = st.businesses.filter(b => (user.bizIds || []).includes(b.id));
      // si el activo no está permitido, setear al primero permitido
      if (visibleBiz.length && !visibleBiz.some(b => b.id === st.activeBizId)) {
        window.BizDashStore.setActiveBiz(visibleBiz[0].id);
      }
    }

    const st2 = window.BizDashStore.get();
    const bizSelect = document.getElementById("bizSelect");

    bizSelect.innerHTML = visibleBiz
      .map(b => `<option value="${b.id}" ${b.id === st2.activeBizId ? "selected" : ""}>${b.name}</option>`)
      .join("");

    bizSelect.onchange = (e) => {
      window.BizDashStore.setActiveBiz(e.target.value);
      window.BizDashRouter.render(window.__BIZDASH_ROUTE || "overview");
    };

    const newBizBtn = document.getElementById("newBizBtn");
    if (newBizBtn) {
      newBizBtn.onclick = () => {
        const name = prompt("Nombre del negocio:");
        if (!name) return;
        window.BizDashStore.addBusiness(name);
        window.BizDashRouter.render(window.__BIZDASH_ROUTE || "overview");
      };
    }
  }
};
