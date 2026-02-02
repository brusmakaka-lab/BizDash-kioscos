# BizDash-kioscos# BizDash — SaaS Dashboard para Kioscos

BizDash es una **Web App tipo SaaS** para la gestión de kioscos, con roles, multi-negocio,
KPIs en tiempo real y exportación de datos.

🔗 **Demo online:** https://bizdashkioscos.netlify.app/

## Credenciales demo
- **Admin:** admin@demo.com / admin123  
- **Cliente:** cliente@demo.com / cliente123  

> La app incluye un botón **“Reset demo data”** para reiniciar el estado.

## Funcionalidades
- Login con roles (Admin / Cliente)
- Multi-negocio (workspace switch)
- Cliente: carga de ventas
- Admin: visualización y gestión
- Dashboard con KPIs reales
- Exportación de ventas a CSV
- UX con empty states y CTA
- Persistencia local (LocalStorage)

## Stack
- HTML5
- CSS moderno (custom design system)
- JavaScript Vanilla (SPA)
- Netlify (deploy)

## Arquitectura
- Router simple (render / mount)
- State centralizado
- Separación UI / Pages / Core

## Roadmap
- CRUD Productos (admin)
- Filtros por rango de fechas
- Backend real (Firebase / Node.js)
