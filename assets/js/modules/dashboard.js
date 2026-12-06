// Dashboard con Axios y Promise.all
async function cargarDashboard() {
  contenido.innerHTML = "<h3>Dashboard</h3>" + mostrarCargando();

  try {
    // Las 4 peticiones salen al mismo tiempo
    // La de usuarios es solo para administrador, así que lleva el token
    const [productos, categorias, paises, usuarios] = await Promise.all([
      axios.get(`${API_URL}/products`),
      axios.get(`${API_URL}/categories`),
      axios.get(`${API_URL}/countries`),
      axios.get(`${API_URL}/users`, cabeceraAxios())
    ]);

    pintarDashboard(
      productos.data.data,
      categorias.data.data,
      paises.data.data,
      usuarios.data.data
    );

  } catch (error) {
    contenido.innerHTML = "<h3>Dashboard</h3>";
    mostrarNotificacion(textoErrorAxios(error), "danger");
  }
}

// Cuenta los productos de cada categoría y devuelve la lista ordenada
function armarItemsCategorias(productos) {
  const conteo = {};

  productos.forEach(function (p) {
    if (p.category) {
      const nombre = p.category.name;
      conteo[nombre] = (conteo[nombre] || 0) + 1;
    }
  });

  const items = [];
  Object.keys(conteo).forEach(function (nombre) {
    items.push({ texto: escaparHTML(nombre), cantidad: conteo[nombre] });
  });

  items.sort(function (a, b) {
    return b.cantidad - a.cantidad;
  });

  return items;
}

// Cuenta los productos de cada país y devuelve la lista ordenada
function armarItemsPaises(productos) {
  const conteo = {};

  productos.forEach(function (p) {
    if (p.country) {
      const nombre = p.country.name;
      if (!conteo[nombre]) {
        conteo[nombre] = { bandera: p.country.flag, cantidad: 0 };
      }
      conteo[nombre].cantidad++;
    }
  });

  const items = [];
  Object.keys(conteo).forEach(function (nombre) {
    items.push({
      texto: pintarBandera(conteo[nombre].bandera) + " " + escaparHTML(nombre),
      cantidad: conteo[nombre].cantidad
    });
  });

  items.sort(function (a, b) {
    return b.cantidad - a.cantidad;
  });

  return items;
}

// Dibuja una lista de barras de progreso
function pintarBarras(items, total) {
  if (items.length === 0) {
    return `<p class="text-muted m-0">Todavía no hay datos</p>`;
  }

  let html = "";

  items.forEach(function (item) {
    const porcentaje = Math.round((item.cantidad / total) * 100);

    html += `
      <div class="mb-3">
        <div class="d-flex justify-content-between">
          <span>${item.texto}</span>
          <span class="text-muted">${item.cantidad}</span>
        </div>
        <div class="progress">
          <div class="progress-bar" style="width: ${porcentaje}%"></div>
        </div>
      </div>
    `;
  });

  return html;
}

// Los 5 productos con mayor precio
function pintarProductosCaros(productos) {
  if (productos.length === 0) {
    return `<p class="text-muted m-0">Todavía no hay productos</p>`;
  }

  const caros = productos.slice().sort(function (a, b) {
    return b.price - a.price;
  }).slice(0, 5);

  let filas = "";

  caros.forEach(function (p) {
    const imagen = p.image
      ? `<img src="${escaparHTML(p.image)}" class="miniatura" alt="">`
      : `<i class="bi bi-image text-muted"></i>`;

    const pais = p.country ? escaparHTML(p.country.name) : "-";

    filas += `
      <tr>
        <td>${imagen}</td>
        <td>${escaparHTML(p.name)}</td>
        <td>${pais}</td>
        <td class="text-end"><strong>${formatearPrecio(p.price)}</strong></td>
      </tr>
    `;
  });

  return `
    <div class="table-responsive">
      <table class="table align-middle m-0">
        <tbody>${filas}</tbody>
      </table>
    </div>
  `;
}

// Cuenta los usuarios de cada rol
function pintarUsuariosPorRol(usuarios) {
  if (usuarios.length === 0) {
    return `<p class="text-muted m-0">Todavía no hay usuarios</p>`;
  }

  const conteo = {};

  usuarios.forEach(function (u) {
    conteo[u.role] = (conteo[u.role] || 0) + 1;
  });

  let html = "";

  Object.keys(conteo).forEach(function (rol) {
    html += `
      <div class="d-flex justify-content-between align-items-center mb-2">
        <span class="badge ${claseRol(rol)}">${escaparHTML(rol)}</span>
        <strong>${conteo[rol]}</strong>
      </div>
    `;
  });

  return html;
}

function pintarDashboard(productos, categorias, paises, usuarios) {
  const sesion = obtenerUsuario();

  let fecha = new Date().toLocaleDateString("es-CO", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric"
  });
  fecha = fecha.charAt(0).toUpperCase() + fecha.slice(1);

  // Productos disponibles y su porcentaje
  const disponibles = productos.filter(function (p) {
    return p.available === true;
  }).length;
  const agotados = productos.length - disponibles;

  let porcentajeDisponibles = 0;
  if (productos.length > 0) {
    porcentajeDisponibles = Math.round((disponibles / productos.length) * 100);
  }

  contenido.innerHTML = `
    <div class="banner-bienvenida mb-4">
      <h2>Bienvenido, ${escaparHTML(sesion.name)}</h2>
      <p>${fecha}</p>
    </div>

    <div class="row g-3 mb-4">
      <div class="col-12 col-md-6 col-xl-3">
        <div class="card tarjeta-indicador p-3 d-flex flex-row justify-content-between align-items-center">
          <div>
            <p class="text-muted m-0">Productos</p>
            <p class="numero">${productos.length}</p>
            <small class="text-success">${disponibles} disponibles</small>
          </div>
          <i class="bi bi-egg-fried icono"></i>
        </div>
      </div>

      <div class="col-12 col-md-6 col-xl-3">
        <div class="card tarjeta-indicador p-3 d-flex flex-row justify-content-between align-items-center">
          <div>
            <p class="text-muted m-0">Categorías</p>
            <p class="numero">${categorias.length}</p>
          </div>
          <i class="bi bi-tags icono"></i>
        </div>
      </div>

      <div class="col-12 col-md-6 col-xl-3">
        <div class="card tarjeta-indicador p-3 d-flex flex-row justify-content-between align-items-center">
          <div>
            <p class="text-muted m-0">Países</p>
            <p class="numero">${paises.length}</p>
          </div>
          <i class="bi bi-globe-americas icono"></i>
        </div>
      </div>

      <div class="col-12 col-md-6 col-xl-3">
        <div class="card tarjeta-indicador p-3 d-flex flex-row justify-content-between align-items-center">
          <div>
            <p class="text-muted m-0">Usuarios</p>
            <p class="numero">${usuarios.length}</p>
          </div>
          <i class="bi bi-people icono"></i>
        </div>
      </div>
    </div>

    <div class="row g-3 mb-4">
      <div class="col-12 col-lg-6">
        <div class="card tarjeta-panel p-3 h-100">
          <h5 class="mb-3"><i class="bi bi-tags me-2"></i>Productos por categoría</h5>
          ${pintarBarras(armarItemsCategorias(productos), productos.length)}
        </div>
      </div>

      <div class="col-12 col-lg-6">
        <div class="card tarjeta-panel p-3 h-100">
          <h5 class="mb-3"><i class="bi bi-globe-americas me-2"></i>Productos por país</h5>
          ${pintarBarras(armarItemsPaises(productos), productos.length)}
        </div>
      </div>
    </div>

    <div class="row g-3 mb-4">
      <div class="col-12 col-lg-8">
        <div class="card tarjeta-panel p-3 h-100">
          <h5 class="mb-3"><i class="bi bi-currency-dollar me-2"></i>Los 5 productos más caros</h5>
          ${pintarProductosCaros(productos)}
        </div>
      </div>

      <div class="col-12 col-lg-4">
        <div class="card tarjeta-panel p-3 mb-3">
          <h5 class="mb-3"><i class="bi bi-check-circle me-2"></i>Disponibilidad</h5>
          <div class="progress mb-2">
            <div class="progress-bar bg-success" style="width: ${porcentajeDisponibles}%"></div>
          </div>
          <small class="text-muted">${disponibles} disponibles · ${agotados} agotados</small>
        </div>

        <div class="card tarjeta-panel p-3">
          <h5 class="mb-3"><i class="bi bi-people me-2"></i>Usuarios por rol</h5>
          ${pintarUsuariosPorRol(usuarios)}
        </div>
      </div>
    </div>

    <h5>Accesos rápidos</h5>
    <div class="d-flex flex-wrap gap-2">
      <button class="btn btn-primary acceso-rapido" data-modulo="productos"><i class="bi bi-egg-fried me-1"></i>Ver productos</button>
      <button class="btn btn-primary acceso-rapido" data-modulo="categorias"><i class="bi bi-tags me-1"></i>Ver categorías</button>
      <button class="btn btn-primary acceso-rapido" data-modulo="paises"><i class="bi bi-globe-americas me-1"></i>Ver países</button>
      <button class="btn btn-primary acceso-rapido" data-modulo="usuarios"><i class="bi bi-people me-1"></i>Ver usuarios</button>
    </div>
  `;

  // Los botones se crean dentro del HTML, así que se activan después de pintarlos
  const botones = document.querySelectorAll(".acceso-rapido");
  botones.forEach(function (boton) {
    boton.addEventListener("click", function () {
      cargarModulo(boton.dataset.modulo);
    });
  });
}
