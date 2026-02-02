window.PageProducts = {
  access: () => true,

  render({ user, state }) {
    const data = window.BizDashStore.getBizData(state.activeBizId);
    const list = data.products || [];

    return `
      <section class="card">
        <div class="row">
          <div>
            <h3>Productos</h3>
            <p class="muted">${user.role === "client"
              ? "Modo cliente: solo lectura (productos)."
              : "Modo admin: solo lectura por ahora (después lo editamos si querés)."
            }</p>
          </div>
        </div>

        <div class="table-wrap" style="margin-top:14px">
          <table class="table">
            <thead>
              <tr>
                <th>Producto</th>
                <th>Categoría</th>
                <th class="num">Precio</th>
                <th class="num">Stock</th>
              </tr>
            </thead>
            <tbody>
              ${list.map(p => `
                <tr>
                  <td><b>${p.name}</b></td>
                  <td>${p.category}</td>
                  <td class="num">$ ${p.price}</td>
                  <td class="num">${p.stock}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </section>
    `;
  },

  mount() {}
};
