
const modalCategoria = new bootstrap.Modal(document.getElementById("modal-categoria"));
const formCategoria = document.getElementById("form-categoria");
const errorCategoria = document.getElementById("error-categoria");

let listaCategorias = [];
let idCategoriaEditando = null;

// Carga las categorías desde la API
async function cargarCategorias() {
  contenido.innerHTML = "<h3>Categorías</h3>" + mostrarCargando();

  try {
    listaCategorias = await listarCategorias();
    pintarCategorias();
  } catch (error) {
    contenido.innerHTML = "<h3>Categorías</h3>";
    mostrarNotificacion(textoError(error), "danger");
  }
}

// Dibuja el marco de la pantalla: título, buscador y tabla
function pintarCategorias() {
  contenido.innerHTML = `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h3 class="m-0">Categorías</h3>
      <button id="boton-nueva-categoria" class="btn btn-primary">
        <i class="bi bi-plus-lg"></i> Nueva categoría
      </button>
    </div>

    <input type="text" id="buscar-categoria" class="form-control mb-3"
      placeholder="Buscar por nombre...">

    <div class="card">
      <div class="table-responsive">
        <table class="table table-hover align-middle m-0">
          <thead class="table-light">
            <tr>
              <th>Imagen</th>
              <th>Nombre</th>
              <th>Descripción</th>
              <th class="text-end">Acciones</th>
            </tr>
          </thead>
          <tbody id="tabla-categorias"></tbody>
        </table>
      </div>
    </div>
  `;

  pintarFilasCategorias(listaCategorias);

  document.getElementById("boton-nueva-categoria").addEventListener("click", abrirModalCrear);

  document.getElementById("buscar-categoria").addEventListener("input", function (e) {
    const texto = e.target.value.toLowerCase();
    const filtradas = listaCategorias.filter(function (c) {
      return c.name.toLowerCase().includes(texto);
    });
    pintarFilasCategorias(filtradas);
  });
}

// Dibuja solo las filas de la tabla
function pintarFilasCategorias(lista) {
  const tabla = document.getElementById("tabla-categorias");

  if (lista.length === 0) {
    tabla.innerHTML = `
      <tr>
        <td colspan="4" class="text-center text-muted py-4">
          No hay categorías registradas
        </td>
      </tr>
    `;
    return;
  }

  let filas = "";

  lista.forEach(function (c) {
    const imagen = c.image
      ? `<img src="${escaparHTML(c.image)}" class="miniatura" alt="">`
      : `<i class="bi bi-image text-muted"></i>`;

    filas += `
      <tr>
        <td>${imagen}</td>
        <td>${escaparHTML(c.name)}</td>
        <td>${escaparHTML(c.description) || "-"}</td>
        <td class="text-end">
          <button class="btn btn-sm btn-outline-primary btn-editar" data-id="${c._id}">
            <i class="bi bi-pencil"></i>
          </button>
          <button class="btn btn-sm btn-outline-danger btn-eliminar" data-id="${c._id}">
            <i class="bi bi-trash"></i>
          </button>
        </td>
      </tr>
    `;
  });

  tabla.innerHTML = filas;

  // Los botones se crean con el HTML, así que se activan después de pintarlos
  document.querySelectorAll(".btn-editar").forEach(function (boton) {
    boton.addEventListener("click", function () {
      abrirModalEditar(boton.dataset.id);
    });
  });

  document.querySelectorAll(".btn-eliminar").forEach(function (boton) {
    boton.addEventListener("click", function () {
      pedirEliminarCategoria(boton.dataset.id);
    });
  });
}

// Abre el modal vacío para crear
function abrirModalCrear() {
  idCategoriaEditando = null;
  formCategoria.reset();
  errorCategoria.classList.add("d-none");
  document.getElementById("titulo-modal-categoria").textContent = "Nueva categoría";
  modalCategoria.show();
}

// Pide la categoría a la API por su ID y abre el modal con sus datos
async function abrirModalEditar(id) {
  try {
    const categoria = await obtenerCategoria(id);

    idCategoriaEditando = id;
    errorCategoria.classList.add("d-none");
    document.getElementById("titulo-modal-categoria").textContent = "Editar categoría";
    document.getElementById("categoria-nombre").value = categoria.name;
    document.getElementById("categoria-descripcion").value = categoria.description || "";
    document.getElementById("categoria-imagen").value = categoria.image || "";

    modalCategoria.show();
  } catch (error) {
    mostrarNotificacion(textoError(error), "danger");
  }
}

// Guardar: crea o edita según el caso
formCategoria.addEventListener("submit", async function (e) {
  e.preventDefault();

  const nombre = document.getElementById("categoria-nombre").value.trim();
  const descripcion = document.getElementById("categoria-descripcion").value.trim();
  const imagen = document.getElementById("categoria-imagen").value.trim();
  const botonGuardar = document.getElementById("boton-guardar-categoria");

  errorCategoria.classList.add("d-none");

  // Validación antes de enviar
  if (nombre === "") {
    errorCategoria.textContent = "El nombre es obligatorio";
    errorCategoria.classList.remove("d-none");
    return;
  }

  // Solo se envían los campos que tienen algo escrito
  const datos = { name: nombre };
  if (descripcion !== "") datos.description = descripcion;
  if (imagen !== "") datos.image = imagen;

  try {
    botonGuardar.disabled = true;

    if (idCategoriaEditando === null) {
      await crearCategoria(datos);
      mostrarNotificacion("Categoría creada correctamente", "success");
    } else {
      await actualizarCategoria(idCategoriaEditando, datos);
      mostrarNotificacion("Categoría actualizada correctamente", "success");
    }

    modalCategoria.hide();
    cargarCategorias();

  } catch (error) {
    errorCategoria.textContent = textoError(error);
    errorCategoria.classList.remove("d-none");
  } finally {
    botonGuardar.disabled = false;
  }
});

// Confirma y elimina
async function pedirEliminarCategoria(id) {
  const categoria = listaCategorias.find(function (c) {
    return c._id === id;
  });

  const seguro = confirm("¿Seguro que quieres eliminar la categoría \"" + categoria.name + "\"?");
  if (!seguro) return;

  try {
    await eliminarCategoria(id);
    mostrarNotificacion("Categoría eliminada", "success");
    cargarCategorias();
  } catch (error) {
    // Aquí sale el error 409 si la categoría tiene productos
    mostrarNotificacion(textoError(error), "danger");
  }
}
