window.PageOverview = {
  render({ user, state }) {
    const biz = state.businesses.find(b => b.id === state.activeBizId);
    const data = window.BizDashStore.getBizData(state.activeBizId);

    const sales = data.sales || [];

    // Helpers fechas
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth();
    const d = now.getDate();

    const isSameDay = (ts) => {
      const t = new Date(ts);
      return t.getFullYear() === y && t.getMonth() === m && t.getDate() === d;
    };

    const isSameMonth = (ts) => {
      const t = new Date(ts);
      return t.getFullYear() === y && t.getMonth() === m;
    };

    const salesDay = sales.filter(s => isSameDay(s.at));
    const salesMonth = sales.filter(s => isSameMonth(s.at));

    const sumTotal = (arr) => arr.reduce((acc, s) => acc + Number(s.total || 0), 0);

    const revenueDay = sumTotal(salesDay);
    const revenueMonth = sumTotal(salesMonth);

    const avgTicketMonth = salesMonth.length ? (revenueMonth / salesMonth.length) : 0;

    // Top producto del mes (por cantidad)
    const counts = {};
    for (const s of salesMonth) {
      const name = s.productName || "Sin nombre";
      counts[name] = (counts[name] || 0) + Number(s.qty || 0);
    }
    let topName = "—";
    let topQty = 0;
    for (const k in counts) {
      if (counts[k] > topQty) { topQty = counts[k]; topName = k; }
    }

    const fmt = (n) =>
      new Intl.NumberFormat("es-AR", {
        style: "currency",
        currency: "ARS",
        maximumFractionDigits: 0
      }).format(Number(n || 0));

    const lastSales = sales.slice().sort((a, b) => b.at - a.at).slice(0, 5);

    return `
      <section class="card">
        <h3>${biz?.name || "Negocio"}</h3>
        <p class="muted">
          Rol actual: <b>${user.role}</b> · KPIs calculados desde ventas reales ✅
        </p>
      </section>

      <section class="grid-kpis" style="margin-top:14px">
        <article class="card">
          <p class="muted">Ventas (hoy)</p>
          <h3>${salesDay.length}</h3>
          <p class="muted">${fmt(revenueDay)}</p>
        </article>

        <article class="card">
          <p class="muted">Ventas (mes)</p>
          <h3>${salesMonth.length}</h3>
          <p class="muted">${fmt(revenueMonth)}</p>
        </article>

        <article class="card">
          <p class="muted">Ticket prom. (mes)</p>
          <h3>${fmt(avgTicketMonth)}</h3>
          <p class="muted">Promedio por venta</p>
        </article>

        <article class="card">
          <p class="muted">Top producto (mes)</p>
          <h3 style="font-size:18px">${topName}</h3>
          <p class="muted">${topQty} unidades</p>
        </article>
      </section>

      <section class="card" style="margin-top:14px">
        <div class="row">
          <h3>Últimas ventas</h3>
          <span class="muted">${sales.length} total</span>
        </div>

        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Producto</th>
                <th class="num">Cant.</th>
                <th class="num">Total</th>
              </tr>
            </thead>
            <tbody>
              ${lastSales.length ? lastSales.map(s => `
                <tr>
                  <td>${new Date(s.at).toLocaleString("es-AR")}</td>
                  <td><b>${s.productName}</b></td>
                  <td class="num">${s.qty}</td>
                  <td class="num">${fmt(s.total)}</td>
                </tr>
              `).join("") : `
                <tr><td colspan="4" class="muted">Todavía no hay ventas cargadas.</td></tr>
              `}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }
};
