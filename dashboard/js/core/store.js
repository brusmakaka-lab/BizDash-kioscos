(function () {
  const KEY = "bizdash_state_v2";

  const uid = () => {
    try { return crypto.randomUUID(); }
    catch { return "id_" + Math.random().toString(16).slice(2) + Date.now().toString(16); }
  };

  function seed() {
    const b1 = { id: "b1", name: "Kiosco Don Tito" };
    const b2 = { id: "b2", name: "Kiosco La Esquina" };

    return {
      users: [
        { id: "u1", email: "admin@demo.com", password: "admin123", role: "admin", bizIds: [] },
        { id: "u2", email: "cliente@demo.com", password: "cliente123", role: "client", bizIds: ["b1"] },
      ],
      businesses: [b1, b2],
      activeBizId: "b1",
      dataByBiz: {
        b1: {
          products: [
            { id: "p1", name: "Coca-Cola 500ml", price: 1200 },
            { id: "p2", name: "Alfajor Jorgito", price: 700 },
            { id: "p3", name: "Papas Lays", price: 1500 },
          ],
          sales: []
        },
        b2: {
          products: [
            { id: "p10", name: "Agua 500ml", price: 800 },
            { id: "p11", name: "Galletitas", price: 900 },
          ],
          sales: []
        }
      }
    };
  }

  function get() {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : seed();
    } catch {
      return seed();
    }
  }

  function save(st) {
    localStorage.setItem(KEY, JSON.stringify(st));
  }

  function setActiveBiz(id) {
    const st = get();
    if (st.businesses.some(b => b.id === id)) {
      st.activeBizId = id;
      save(st);
    }
  }

  function getBizData(bizId) {
    const st = get();
    const id = bizId || st.activeBizId;
    return st.dataByBiz[id] || { products: [], sales: [] };
  }

  function setBizData(next, bizId) {
    const st = get();
    const id = bizId || st.activeBizId;
    st.dataByBiz[id] = next;
    save(st);
  }

  function addBusiness(name) {
    const st = get();
    const clean = (name || "").trim();
    const biz = { id: uid(), name: clean || "Nuevo negocio" };

    st.businesses.push(biz);
    st.dataByBiz[biz.id] = { products: [], sales: [] };
    st.activeBizId = biz.id;

    save(st);
    return biz;
  }

  function upsertClient({ id, email, password, bizIds }) {
    const st = get();
    const cleanEmail = (email || "").trim().toLowerCase();

    if (!cleanEmail) throw new Error("Email requerido");
    if (!password || password.length < 3) throw new Error("Password inválida");
    if (!Array.isArray(bizIds) || bizIds.length === 0) throw new Error("Asigná al menos 1 negocio");

    const exists = st.users.some(u => u.email === cleanEmail && u.id !== id);
    if (exists) throw new Error("Ese email ya existe");

    const payload = {
      id: id || uid(),
      email: cleanEmail,
      password,
      role: "client",
      bizIds
    };

    const found = st.users.some(u => u.id === payload.id);
    st.users = found ? st.users.map(u => u.id === payload.id ? payload : u) : [payload, ...st.users];

    save(st);
    return payload;
  }

  function deleteUser(userId) {
    const st = get();
    st.users = st.users.filter(u => u.id !== userId);
    save(st);
  }

  window.BizDashStore = {
    uid, get, save,
    setActiveBiz, getBizData, setBizData,
    addBusiness, upsertClient, deleteUser
  };
})();
