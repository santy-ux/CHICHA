// Módulo de países (usa el servicio hecho con Axios)

const modalPais = new bootstrap.Modal(document.getElementById("modal-pais"));
const modalPaisCategorias = new bootstrap.Modal(document.getElementById("modal-pais-categorias"));
const formPais = document.getElementById("form-pais");
const errorPais = document.getElementById("error-pais");

let listaPaises = [];
let idPaisEditando = null;

// La bandera puede ser un emoji o una URL de imagen
function pintarBandera(bandera) {
  if (!bandera) {
    return "";
  }
  if (bandera.startsWith("http")) {
    return `<img src="${escaparHTML(bandera)}" class="bandera-img" alt="">`;
  }
  return `<span class="bandera-emoji">${escaparHTML(bandera)}</span>`;
}

// Carga los países desde la API
async function cargarPaises() {
  contenido.innerHTML = "<h3>Países</h3>" + mostrarCargando();

  try {
    listaPaises = await listarPaises();
    pintarPaises();
  } catch (error) {
    contenido.innerHTML = "<h3>Países</h3>";
    mostrarNotificacion(textoErrorAxios(error), "danger");
  }
}

// Dibuja el marco de la pantalla: título, buscador y tabla
function pintarPaises() {
  contenido.innerHTML = `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h3 class="m-0">Países</h3>
      <button id="boton-nuevo-pais" class="btn btn-primary">
        <i class="bi bi-plus-lg"></i> Nuevo país
      </button>
    </div>

    <input type="text" id="buscar-pais" class="form-control mb-3"
      placeholder="Buscar por nombre o código...">

    <div class="card">
      <div class="table-responsive">
        <table class="table table-hover align-middle m-0">
          <thead class="table-light">
            <tr>
              <th>Bandera</th>
              <th>Nombre</th>
              <th>Código</th>
              <th>Imagen</th>
              <th class="text-end">Acciones</th>
            </tr>
          </thead>
          <tbody id="tabla-paises"></tbody>
        </table>
      </div>
    </div>
  `;

  pintarFilasPaises(listaPaises);

  document.getElementById("boton-nuevo-pais").addEventListener("click", abrirModalCrearPais);

  document.getElementById("buscar-pais").addEventListener("input", function (e) {
    const texto = e.target.value.toLowerCase();
    const filtrados = listaPaises.filter(function (p) {
      return p.name.toLowerCase().includes(texto) || p.code.toLowerCase().includes(texto);
    });
    pintarFilasPaises(filtrados);
  });
}

// Dibuja solo las filas de la tabla
function pintarFilasPaises(lista) {
  const tabla = document.getElementById("tabla-paises");

  if (lista.length === 0) {
    tabla.innerHTML = `
      <tr>
        <td colspan="5" class="text-center text-muted py-4">
          No hay países registrados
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

    filas += `
      <tr>
        <td>${pintarBandera(p.flag)}</td>
        <td>${escaparHTML(p.name)}</td>
        <td><span class="badge bg-secondary">${escaparHTML(p.code)}</span></td>
        <td>${imagen}</td>
        <td class="text-end">
          <button class="btn btn-sm btn-outline-secondary btn-categorias-pais" data-id="${p._id}" title="Ver categorías">
            <i class="bi bi-diagram-3"></i>
          </button>
          <button class="btn btn-sm btn-outline-primary btn-editar-pais" data-id="${p._id}" title="Editar">
            <i class="bi bi-pencil"></i>
          </button>
          <button class="btn btn-sm btn-outline-danger btn-eliminar-pais" data-id="${p._id}" title="Eliminar">
            <i class="bi bi-trash"></i>
          </button>
        </td>
      </tr>
    `;
  });

  tabla.innerHTML = filas;

  // Los botones se crean con el HTML, así que se activan después de pintarlos
  document.querySelectorAll(".btn-categorias-pais").forEach(function (boton) {
    boton.addEventListener("click", function () {
      verCategoriasDePais(boton.dataset.id);
    });
  });

  document.querySelectorAll(".btn-editar-pais").forEach(function (boton) {
    boton.addEventListener("click", function () {
      abrirModalEditarPais(boton.dataset.id);
    });
  });

  document.querySelectorAll(".btn-eliminar-pais").forEach(function (boton) {
    boton.addEventListener("click", function () {
      pedirEliminarPais(boton.dataset.id);
    });
  });
}

// Abre el modal vacío para crear
function abrirModalCrearPais() {
  idPaisEditando = null;
  formPais.reset();
  errorPais.classList.add("d-none");
  document.getElementById("titulo-modal-pais").textContent = "Nuevo país";
  modalPais.show();
}

// Pide el país a la API por su ID y abre el modal con sus datos
async function abrirModalEditarPais(id) {
  try {
    const pais = await obtenerPais(id);

    idPaisEditando = id;
    errorPais.classList.add("d-none");
    document.getElementById("titulo-modal-pais").textContent = "Editar país";
    document.getElementById("pais-nombre").value = pais.name;
    document.getElementById("pais-codigo").value = pais.code;
    document.getElementById("pais-bandera").value = pais.flag || "";
    document.getElementById("pais-imagen").value = pais.image || "";

    modalPais.show();
  } catch (error) {
    mostrarNotificacion(textoErrorAxios(error), "danger");
  }
}

// Guardar: crea o edita según el caso
formPais.addEventListener("submit", async function (e) {
  e.preventDefault();

  const nombre = document.getElementById("pais-nombre").value.trim();
  const codigo = document.getElementById("pais-codigo").value.trim();
  const bandera = document.getElementById("pais-bandera").value.trim();
  const imagen = document.getElementById("pais-imagen").value.trim();
  const botonGuardar = document.getElementById("boton-guardar-pais");

  errorPais.classList.add("d-none");

  // Validación antes de enviar
  if (nombre === "" || codigo === "") {
    errorPais.textContent = "El nombre y el código son obligatorios";
    errorPais.classList.remove("d-none");
    return;
  }

  // Solo se envían los campos que admite la API
  const datos = { name: nombre, code: codigo, flag: bandera, image: imagen };

  try {
    botonGuardar.disabled = true;

    if (idPaisEditando === null) {
      await crearPais(datos);
      mostrarNotificacion("País creado correctamente", "success");
    } else {
      await actualizarPais(idPaisEditando, datos);
      mostrarNotificacion("País actualizado correctamente", "success");
    }

    modalPais.hide();
    cargarPaises();

  } catch (error) {
    errorPais.textContent = textoErrorAxios(error);
    errorPais.classList.remove("d-none");
  } finally {
    botonGuardar.disabled = false;
  }
});

// Confirma y elimina
async function pedirEliminarPais(id) {
  const pais = listaPaises.find(function (p) {
    return p._id === id;
  });

  const seguro = confirm("¿Seguro que quieres eliminar el país \"" + pais.name + "\"?");
  if (!seguro) return;

  try {
    await eliminarPais(id);
    mostrarNotificacion("País eliminado", "success");
    cargarPaises();
  } catch (error) {
    // Aquí sale el error 409 si el país tiene productos
    mostrarNotificacion(textoErrorAxios(error), "danger");
  }
}

// Muestra las categorías que tienen platos en ese país
async function verCategoriasDePais(id) {
  const pais = listaPaises.find(function (p) {
    return p._id === id;
  });

  const cuerpo = document.getElementById("cuerpo-pais-categorias");
  document.getElementById("titulo-pais-categorias").textContent = "Categorías en " + pais.name;
  cuerpo.innerHTML = mostrarCargando();
  modalPaisCategorias.show();

  try {
    const categorias = await categoriasDePais(id);

    if (categorias.length === 0) {
      cuerpo.innerHTML = `<p class="text-muted m-0">Este país todavía no tiene platos registrados.</p>`;
      return;
    }

    let lista = `<ul class="list-group">`;
    categorias.forEach(function (c) {
      lista += `<li class="list-group-item">${escaparHTML(c.name)}</li>`;
    });
    lista += `</ul>`;
    cuerpo.innerHTML = lista;

  } catch (error) {
    cuerpo.innerHTML = "";
    modalPaisCategorias.hide();
    mostrarNotificacion(textoErrorAxios(error), "danger");
  }
}
