// Módulo de productos (usa el servicio hecho con Fetch)

const modalProducto = new bootstrap.Modal(document.getElementById("modal-producto"));
const modalDetalleProducto = new bootstrap.Modal(document.getElementById("modal-detalle-producto"));
const formProducto = document.getElementById("form-producto");
const errorProducto = document.getElementById("error-producto");

let listaProductos = [];
let paisesProducto = [];
let categoriasProducto = [];
let idProductoEditando = null;

// Crea las opciones de un select a partir de una lista
function opcionesSelect(lista, textoInicial) {
  let html = `<option value="">${textoInicial}</option>`;

  lista.forEach(function (item) {
    html += `<option value="${item._id}">${escaparHTML(item.name)}</option>`;
  });

  return html;
}

// Carga productos, países y categorías al mismo tiempo
async function cargarProductos() {
  contenido.innerHTML = "<h3>Productos</h3>" + mostrarCargando();

  try {
    const [productos, paises, categorias] = await Promise.all([
      listarProductos({}),
      listarPaises(),
      listarCategorias()
    ]);

    listaProductos = productos;
    paisesProducto = paises;
    categoriasProducto = categorias;

    pintarProductos();
  } catch (error) {
    contenido.innerHTML = "<h3>Productos</h3>";
    mostrarNotificacion(textoDeError(error), "danger");
  }
}

// Dibuja el marco de la pantalla: título, filtros y tabla
function pintarProductos() {
  contenido.innerHTML = `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h3 class="m-0">Productos</h3>
      <button id="boton-nuevo-producto" class="btn btn-primary">
        <i class="bi bi-plus-lg"></i> Nuevo producto
      </button>
    </div>

    <form id="form-filtros" class="row g-2 mb-3">
      <div class="col-12 col-md-4">
        <input type="text" id="filtro-texto" class="form-control" placeholder="Buscar por nombre...">
      </div>
      <div class="col-6 col-md-3">
        <select id="filtro-pais" class="form-select">
          ${opcionesSelect(paisesProducto, "Todos los países")}
        </select>
      </div>
      <div class="col-6 col-md-3">
        <select id="filtro-categoria" class="form-select">
          ${opcionesSelect(categoriasProducto, "Todas las categorías")}
        </select>
      </div>
      <div class="col-12 col-md-2 d-flex gap-2">
        <button type="submit" class="btn btn-secondary flex-fill">Buscar</button>
        <button type="button" id="boton-limpiar" class="btn btn-outline-secondary">Limpiar</button>
      </div>
    </form>

    <div class="card">
      <div class="table-responsive">
        <table class="table table-hover align-middle m-0">
          <thead class="table-light">
            <tr>
              <th>Imagen</th>
              <th>Nombre</th>
              <th>País</th>
              <th>Categoría</th>
              <th>Precio</th>
              <th>Estado</th>
              <th class="text-end">Acciones</th>
            </tr>
          </thead>
          <tbody id="tabla-productos"></tbody>
        </table>
      </div>
    </div>
  `;

  pintarFilasProductos(listaProductos);

  document.getElementById("boton-nuevo-producto").addEventListener("click", abrirModalCrearProducto);

  // Los filtros piden los datos otra vez a la API (la búsqueda se hace en el servidor)
  document.getElementById("form-filtros").addEventListener("submit", function (e) {
    e.preventDefault();
    filtrarProductos();
  });

  document.getElementById("filtro-pais").addEventListener("change", filtrarProductos);
  document.getElementById("filtro-categoria").addEventListener("change", filtrarProductos);

  document.getElementById("boton-limpiar").addEventListener("click", function () {
    document.getElementById("form-filtros").reset();
    filtrarProductos();
  });
}

// Pide los productos a la API usando los filtros y actualiza solo la tabla
async function filtrarProductos() {
  const filtros = {
    search: document.getElementById("filtro-texto").value.trim(),
    country: document.getElementById("filtro-pais").value,
    category: document.getElementById("filtro-categoria").value
  };

  const tabla = document.getElementById("tabla-productos");
  tabla.innerHTML = `<tr><td colspan="7">${mostrarCargando()}</td></tr>`;

  try {
    listaProductos = await listarProductos(filtros);
    pintarFilasProductos(listaProductos);
  } catch (error) {
    tabla.innerHTML = "";
    mostrarNotificacion(textoDeError(error), "danger");
  }
}

// Dibuja solo las filas de la tabla
function pintarFilasProductos(lista) {
  const tabla = document.getElementById("tabla-productos");

  if (lista.length === 0) {
    tabla.innerHTML = `
      <tr>
        <td colspan="7" class="text-center text-muted py-4">
          No hay productos para mostrar
        </td>
      </tr>
    `;
    return;
  }

  let filas = "";

  lista.forEach(function (p) {
    const imagen = p.image
      ? `<img src="${escaparHTML(p.image)}" class="miniatura" alt="">`
      : `<i class="bi bi-image text-muted"></i>`;

    const pais = p.country
      ? pintarBandera(p.country.flag) + " " + escaparHTML(p.country.name)
      : "-";

    const categoria = p.category ? escaparHTML(p.category.name) : "-";

    const estado = p.available
      ? `<span class="badge bg-success">Disponible</span>`
      : `<span class="badge bg-secondary">Agotado</span>`;

    filas += `
      <tr>
        <td>${imagen}</td>
        <td>${escaparHTML(p.name)}</td>
        <td>${pais}</td>
        <td>${categoria}</td>
        <td>${formatearPrecio(p.price)}</td>
        <td>${estado}</td>
        <td class="text-end">
          <button class="btn btn-sm btn-outline-secondary btn-detalle-producto" data-id="${p._id}" title="Ver detalle">
            <i class="bi bi-eye"></i>
          </button>
          <button class="btn btn-sm btn-outline-primary btn-editar-producto" data-id="${p._id}" title="Editar">
            <i class="bi bi-pencil"></i>
          </button>
          <button class="btn btn-sm btn-outline-danger btn-eliminar-producto" data-id="${p._id}" title="Eliminar">
            <i class="bi bi-trash"></i>
          </button>
        </td>
      </tr>
    `;
  });

  tabla.innerHTML = filas;

  document.querySelectorAll(".btn-detalle-producto").forEach(function (boton) {
    boton.addEventListener("click", function () {
      verDetalleProducto(boton.dataset.id);
    });
  });

  document.querySelectorAll(".btn-editar-producto").forEach(function (boton) {
    boton.addEventListener("click", function () {
      abrirModalEditarProducto(boton.dataset.id);
    });
  });

  document.querySelectorAll(".btn-eliminar-producto").forEach(function (boton) {
    boton.addEventListener("click", function () {
      pedirEliminarProducto(boton.dataset.id);
    });
  });
}

// Pide un producto a la API y lo muestra en el modal de detalle
async function verDetalleProducto(id) {
  const cuerpo = document.getElementById("cuerpo-detalle-producto");
  cuerpo.innerHTML = mostrarCargando();
  modalDetalleProducto.show();

  try {
    const p = await obtenerProducto(id);

    const imagen = p.image
      ? `<img src="${escaparHTML(p.image)}" class="imagen-detalle mb-3" alt="">`
      : "";

    const estado = p.available
      ? `<span class="badge bg-success">Disponible</span>`
      : `<span class="badge bg-secondary">Agotado</span>`;

    cuerpo.innerHTML = `
      ${imagen}
      <h5>${escaparHTML(p.name)} ${estado}</h5>
      <p class="text-muted">${escaparHTML(p.description) || "Sin descripción"}</p>
      <p class="m-0"><strong>Precio:</strong> ${formatearPrecio(p.price)}</p>
      <p class="m-0"><strong>País:</strong> ${p.country ? escaparHTML(p.country.name) : "-"}</p>
      <p class="m-0"><strong>Categoría:</strong> ${p.category ? escaparHTML(p.category.name) : "-"}</p>
    `;
  } catch (error) {
    cuerpo.innerHTML = "";
    modalDetalleProducto.hide();
    mostrarNotificacion(textoDeError(error), "danger");
  }
}

// Llena los dos select del formulario
function llenarSelectsProducto() {
  document.getElementById("producto-pais").innerHTML = opcionesSelect(paisesProducto, "Selecciona un país");
  document.getElementById("producto-categoria").innerHTML = opcionesSelect(categoriasProducto, "Selecciona una categoría");
}

// Abre el modal vacío para crear
function abrirModalCrearProducto() {
  idProductoEditando = null;
  formProducto.reset();
  llenarSelectsProducto();
  document.getElementById("producto-disponible").checked = true;
  errorProducto.classList.add("d-none");
  document.getElementById("titulo-modal-producto").textContent = "Nuevo producto";
  modalProducto.show();
}

// Pide el producto a la API por su ID y abre el modal con sus datos
async function abrirModalEditarProducto(id) {
  try {
    const p = await obtenerProducto(id);

    idProductoEditando = id;
    llenarSelectsProducto();
    errorProducto.classList.add("d-none");
    document.getElementById("titulo-modal-producto").textContent = "Editar producto";

    document.getElementById("producto-nombre").value = p.name;
    document.getElementById("producto-precio").value = p.price;
    document.getElementById("producto-descripcion").value = p.description || "";
    document.getElementById("producto-imagen").value = p.image || "";
    document.getElementById("producto-disponible").checked = p.available;

    // Al leer, país y categoría llegan como objetos; al guardar se envía solo el ID
    if (p.country) {
      document.getElementById("producto-pais").value = p.country._id;
    }
    if (p.category) {
      document.getElementById("producto-categoria").value = p.category._id;
    }

    modalProducto.show();
  } catch (error) {
    mostrarNotificacion(textoDeError(error), "danger");
  }
}

// Guardar: crea o edita según el caso
formProducto.addEventListener("submit", async function (e) {
  e.preventDefault();

  const nombre = document.getElementById("producto-nombre").value.trim();
  const precio = document.getElementById("producto-precio").value;
  const pais = document.getElementById("producto-pais").value;
  const categoria = document.getElementById("producto-categoria").value;
  const descripcion = document.getElementById("producto-descripcion").value.trim();
  const imagen = document.getElementById("producto-imagen").value.trim();
  const disponible = document.getElementById("producto-disponible").checked;
  const botonGuardar = document.getElementById("boton-guardar-producto");

  errorProducto.classList.add("d-none");

  // Validaciones antes de enviar
  let mensaje = "";

  if (nombre === "") {
    mensaje = "El nombre es obligatorio";
  } else if (precio === "" || isNaN(precio) || Number(precio) < 0) {
    mensaje = "El precio debe ser un número mayor o igual a 0";
  } else if (pais === "") {
    mensaje = "Selecciona un país";
  } else if (categoria === "") {
    mensaje = "Selecciona una categoría";
  }

  if (mensaje !== "") {
    errorProducto.textContent = mensaje;
    errorProducto.classList.remove("d-none");
    return;
  }

  const datos = {
    name: nombre,
    description: descripcion,
    price: Number(precio),
    image: imagen,
    available: disponible,
    country: pais,
    category: categoria
  };

  try {
    botonGuardar.disabled = true;

    if (idProductoEditando === null) {
      await crearProducto(datos);
      mostrarNotificacion("Producto creado correctamente", "success");
    } else {
      await actualizarProducto(idProductoEditando, datos);
      mostrarNotificacion("Producto actualizado correctamente", "success");
    }

    modalProducto.hide();
    filtrarProductos();

  } catch (error) {
    errorProducto.textContent = textoError(error);
    errorProducto.classList.remove("d-none");
  } finally {
    botonGuardar.disabled = false;
  }
});

// Confirma y elimina
async function pedirEliminarProducto(id) {
  const producto = listaProductos.find(function (p) {
    return p._id === id;
  });

  const seguro = confirm("¿Seguro que quieres eliminar el producto \"" + producto.name + "\"?");
  if (!seguro) return;

  try {
    await eliminarProducto(id);
    mostrarNotificacion("Producto eliminado", "success");
    filtrarProductos();
  } catch (error) {
    mostrarNotificacion(textoError(error), "danger");
  }
}
