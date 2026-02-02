(function () {
  const user = window.BizDashAuth.currentUser();
  const state = window.BizDashStore.get();

  // sidebar
  document.getElementById("sidebar").innerHTML = window.SidebarUI.render({ user });
  window.SidebarUI.mount({ user });

  // topbar inicial
  window.TopbarUI.refresh({ user, state, routeKey: "overview" });

  // start
  window.__BIZDASH_ROUTE = "overview";
  window.BizDashRouter.render("overview");
})();
