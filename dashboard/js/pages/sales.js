window.PageSales = {
  render({ user, state }) {
    const data = window.BizDashStore.getBizData(state.activeBizId);
    const products = data.products || [];
    const sales = data.sales || [];

    const canCreate = user.role === "client"; // ✅ solo cliente carga

    return `
      <section class="card">
        <div class="row">
          <div>
            <h3>Ventas</h3>
            <p class="muted">
              ${canCreate
                ? "Cargá ventas (cliente). Total automático."
                : "Modo admin: solo lectura (no carga ventas)."
              }
            </p>
          </div>

          <div class="row" style="gap:10px">
            <button class="btn" id="exportCsvBtn">⬇ Exportar CSV (mes)</button>
            ${canCreate ? `<button class="btn primary" id="newSaleBtn">+ Nueva venta</button>` : ``}
          </div>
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
              ${sales.slice().reverse().map(s => `
                <tr>
                  <td>${new Date(s.at).toLocaleString("es-AR")}</td>
                  <td><b>${s.productName}</b></td>
                  <td class="num">${s.qty}</td>
                  <td class="num">$ ${s.total}</td>
                </tr>
              `).join("") || `<tr><td colspan="4" class="muted">Todavía no hay ventas.</td></tr>`}
            </tbody>
          </table>
        </div>
      </section>

      ${canCreate ? `
        <div class="modal" id="saleModal">
          <div class="modal-card">
            <div class="row">
              <h3>Nueva venta</h3>
              <button class="btn small" id="closeSaleModal" type="button">✕</button>
            </div>

            <form id="saleForm" class="form" style="margin-top:12px">
              <label>Producto
                <select id="saleProduct">
                  ${products.map(p => `<option value="${p.id}">${p.name} ($ ${p.price})</option>`).join("")}
                </select>
              </label>

              <label>Cantidad
                <input id="saleQty" type="number" min="1" step="1" value="1" />
              </label>

              <div class="card" style="padding:12px;margin-top:10px">
                <div class="row">
                  <span class="muted">Total</span>
                  <b id="saleTotal">$ 0</b>
                </div>
              </div>

              <div class="row" style="margin-top:12px">
                <button class="btn" id="cancelSaleBtn" type="button">Cancelar</button>
                <button class="btn primary" type="submit">Guardar</button>
              </div>
            </form>
          </div>
        </div>
      ` : ``}
    `;
  },

  mount({ user, state }) {
    const $ = (s) => document.querySelector(s);

    // ✅ Export CSV (para admin y cliente)
    const exportBtn = $("#exportCsvBtn");
    exportBtn.onclick = () => {
      const st = window.BizDashStore.get();
      const biz = st.businesses.find(b => b.id === st.activeBizId);
      const data = window.BizDashStore.getBizData(st.activeBizId);
      const sales = data.sales || [];

      // Filtrar mes actual
      const now = new Date();
      const y = now.getFullYear();
      const m = now.getMonth();
      const isSameMonth = (ts) => {
        const t = new Date(ts);
        return t.getFullYear() === y && t.getMonth() === m;
      };
      const rows = sales.filter(s => isSameMonth(s.at));

      if (!rows.length) {
        alert("No hay ventas en el mes actual para exportar.");
        return;
      }

      const yyyy = y;
      const mm = String(m + 1).padStart(2, "0");
      const fileName = `ventas_${(biz?.name || "negocio").replaceAll(" ", "_")}_${yyyy}-${mm}.csv`;

      const headers = ["fecha", "producto", "cantidad", "total"];
      const lines = [
        headers.join(","),
        ...rows
          .slice()
          .sort((a, b) => a.at - b.at)
          .map(s => [
            csvCell(new Date(s.at).toLocaleString("es-AR")),
            csvCell(s.productName),
            csvCell(String(s.qty)),
            csvCell(String(s.total)),
          ].join(","))
      ];

      downloadCSV(lines.join("\n"), fileName);
    };

    function csvCell(v) {
      const s = String(v ?? "");
      // Encerrar en comillas si tiene coma, salto, comillas
      const needs = /[",\n]/.test(s);
      const escaped = s.replaceAll('"', '""');
      return needs ? `"${escaped}"` : escaped;
    }

    function downloadCSV(text, filename) {
      // BOM UTF-8 para Excel
      const blob = new Blob(["\uFEFF" + text], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    }

    // ✅ Admin: no engancha modal (solo lectura)
    if (user.role !== "client") return;

    // Modal alta venta (cliente)
    const data = window.BizDashStore.getBizData(state.activeBizId);
    const products = data.products || [];

    const newBtn = $("#newSaleBtn");
    const modal = $("#saleModal");
    const closeBtn = $("#closeSaleModal");
    const cancelBtn = $("#cancelSaleBtn");
    const form = $("#saleForm");

    const prodSel = $("#saleProduct");
    const qtyI = $("#saleQty");
    const totalEl = $("#saleTotal");

    function calc() {
      const pid = prodSel.value;
      const p = products.find(x => x.id === pid);
      const qty = Math.max(1, Number(qtyI.value || 1));
      const total = (p?.price || 0) * qty;
      totalEl.textContent = "$ " + total;
      return { p, qty, total };
    }

    function open() { modal.classList.add("open"); calc(); }
    function close() { modal.classList.remove("open"); }

    newBtn.onclick = open;
    closeBtn.onclick = close;
    cancelBtn.onclick = close;
    modal.onclick = (e) => { if (e.target === modal) close(); };
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal.classList.contains("open")) close();
    });

    prodSel.onchange = calc;
    qtyI.oninput = calc;

    form.onsubmit = (e) => {
      e.preventDefault();
      const { p, qty, total } = calc();
      if (!p) return alert("Elegí un producto.");

      const st = window.BizDashStore.get();
      const d = window.BizDashStore.getBizData(st.activeBizId);

      d.sales.push({
        id: window.BizDashStore.uid(),
        at: Date.now(),
        productId: p.id,
        productName: p.name,
        qty,
        total
      });

      window.BizDashStore.setBizData(d, st.activeBizId);

      close();
      window.BizDashRouter.render("sales");
    };

    calc();
  }
};
