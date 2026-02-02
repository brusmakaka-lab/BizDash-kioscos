window.PageUsers = {
  access: (user) => user.role === "admin",

  render({ state }) {
    const users = state.users || [];
    const businesses = state.businesses || [];

    const esc = (s) => String(s ?? "")
      .replaceAll("&", "&amp;").replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;").replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");

    return `
      <section class="card">
        <div class="row">
          <div>
            <h3>Usuarios</h3>
            <p class="muted">Creá clientes y asignales negocios.</p>
          </div>
          <button class="btn primary" id="newClientBtn">+ Nuevo cliente</button>
        </div>

        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>Email</th>
                <th>Rol</th>
                <th>Negocios</th>
                <th class="num">Acciones</th>
              </tr>
            </thead>
            <tbody>
              ${users.map(u => `
                <tr>
                  <td><b>${esc(u.email)}</b></td>
                  <td>${esc(u.role)}</td>
                  <td>
                    ${u.role === "admin"
                      ? `<span class="muted">Todos</span>`
                      : (u.bizIds || []).map(id => {
                          const b = businesses.find(x => x.id === id);
                          return `<span class="muted">${esc(b?.name || id)}</span>`;
                        }).join(" · ")
                    }
                  </td>
                  <td class="num">
                    ${u.role === "admin" ? "—" : `
                      <button class="btn small" data-edit="${u.id}">Editar</button>
                      <button class="btn small danger" data-del="${u.id}">Borrar</button>
                    `}
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </section>

      <div class="modal" id="clientModal">
        <div class="modal-card">
          <div class="row">
            <h3>Cliente</h3>
            <button class="btn small" id="closeClientModal" type="button">✕</button>
          </div>

          <form id="clientForm" class="form" style="margin-top:12px">
            <input id="c_id" type="hidden" />

            <label>Email
              <input id="c_email" type="email" placeholder="cliente@kiosco.com" required />
            </label>

            <label>Contraseña
              <input id="c_pass" type="text" placeholder="kiosco123" required />
            </label>

            <label>Negocios</label>
            <div id="c_bizWrap" class="checks"></div>

            <div class="row" style="margin-top:12px">
              <button class="btn" id="cancelClientBtn" type="button">Cancelar</button>
              <button class="btn primary" type="submit">Guardar</button>
            </div>
          </form>

          <p class="muted" style="margin-top:10px;font-size:13px">
            Cliente solo podrá cargar ventas.
          </p>
        </div>
      </div>
    `;
  },

  mount({ state }) {
    const $ = (s) => document.querySelector(s);

    const modal = $("#clientModal");
    const openBtn = $("#newClientBtn");
    const closeBtn = $("#closeClientModal");
    const cancelBtn = $("#cancelClientBtn");
    const form = $("#clientForm");

    const idI = $("#c_id");
    const emailI = $("#c_email");
    const passI = $("#c_pass");
    const bizWrap = $("#c_bizWrap");

    function open() { modal.classList.add("open"); setTimeout(() => emailI.focus(), 30); }
    function close() { modal.classList.remove("open"); }

    function fillBizChecks(selected = []) {
      const st = window.BizDashStore.get();
      bizWrap.innerHTML = st.businesses.map(b => {
        const checked = selected.includes(b.id) ? "checked" : "";
        return `
          <label class="check">
            <input type="checkbox" value="${b.id}" ${checked} />
            <span>${b.name}</span>
          </label>
        `;
      }).join("");
    }

    function openNew() {
      idI.value = "";
      emailI.value = "";
      passI.value = "";
      fillBizChecks([window.BizDashStore.get().activeBizId]);
      open();
    }

    function openEdit(userId) {
      const st = window.BizDashStore.get();
      const u = st.users.find(x => x.id === userId);
      if (!u) return;
      idI.value = u.id;
      emailI.value = u.email;
      passI.value = u.password;
      fillBizChecks(u.bizIds || []);
      open();
    }

    function delUser(userId) {
      const st = window.BizDashStore.get();
      const u = st.users.find(x => x.id === userId);
      if (!u) return;
      if (!confirm(`¿Borrar "${u.email}"?`)) return;
      window.BizDashStore.deleteUser(userId);
      window.BizDashRouter.render("users");
    }

    openBtn.onclick = openNew;
    closeBtn.onclick = close;
    cancelBtn.onclick = close;

    modal.onclick = (e) => { if (e.target === modal) close(); };
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal.classList.contains("open")) close();
    });

    document.querySelectorAll("[data-edit]").forEach(b => b.onclick = () => openEdit(b.dataset.edit));
    document.querySelectorAll("[data-del]").forEach(b => b.onclick = () => delUser(b.dataset.del));

    form.onsubmit = (e) => {
      e.preventDefault();

      const id = idI.value || null;
      const email = emailI.value.trim().toLowerCase();
      const password = passI.value;

      const bizIds = [...bizWrap.querySelectorAll('input[type="checkbox"]:checked')]
        .map(x => x.value);

      try {
        window.BizDashStore.upsertClient({ id, email, password, bizIds });
        close();
        window.BizDashRouter.render("users");
      } catch (err) {
        alert(err.message || "Error guardando cliente");
      }
    };
  }
};
