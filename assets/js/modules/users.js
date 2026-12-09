// Módulo de usuarios (usa el servicio hecho con Axios)
// Los roles vienen de roles.js

const modalUsuario = new bootstrap.Modal(document.getElementById("modal-usuario"));
const modalDetalleUsuario = new bootstrap.Modal(document.getElementById("modal-detalle-usuario"));
const formUsuario = document.getElementById("form-usuario");
const errorUsuario = document.getElementById("error-usuario");

let listaUsuarios = [];
let idUsuarioEditando = null;

// Carga los usuarios y los roles al mismo tiempo
async function cargarUsuarios() {
  contenido.innerHTML = "<h3>Usuarios</h3>" + mostrarCargando();

  try {
    const [usuarios, roles] = await Promise.all([
      listarUsuarios(),
      cargarRoles()
    ]);

    listaUsuarios = usuarios;
    pintarUsuarios();
  } catch (error) {
    contenido.innerHTML = "<h3>Usuarios</h3>";
    mostrarNotificacion(textoDeError(error), "danger");
  }
}

// Dibuja el marco de la pantalla: título, buscador y tabla
function pintarUsuarios() {
  contenido.innerHTML = `
    <div class="d-flex justify-content-between align-items-center mb-2">
      <h3 class="m-0">Usuarios</h3>
      <button id="boton-nuevo-usuario" class="btn btn-primary">
        <i class="bi bi-plus-lg"></i> Nuevo usuario
      </button>
    </div>

    <p class="text-muted">Roles disponibles: ${pintarEtiquetasRoles()}</p>

    <input type="text" id="buscar-usuario" class="form-control mb-3"
      placeholder="Buscar por nombre o correo...">

    <div class="card">
      <div class="table-responsive">
        <table class="table table-hover align-middle m-0">
          <thead class="table-light">
            <tr>
              <th>Nombre</th>
              <th>Correo</th>
              <th>Teléfono</th>
              <th>Rol</th>
              <th>Creado</th>
              <th class="text-end">Acciones</th>
            </tr>
          </thead>
          <tbody id="tabla-usuarios"></tbody>
        </table>
      </div>
    </div>
  `;

  pintarFilasUsuarios(listaUsuarios);

  document.getElementById("boton-nuevo-usuario").addEventListener("click", abrirModalCrearUsuario);

  document.getElementById("buscar-usuario").addEventListener("input", function (e) {
    const texto = e.target.value.toLowerCase();
    const filtrados = listaUsuarios.filter(function (u) {
      return u.name.toLowerCase().includes(texto) || u.email.toLowerCase().includes(texto);
    });
    pintarFilasUsuarios(filtrados);
  });
}

// Dibuja solo las filas de la tabla
function pintarFilasUsuarios(lista) {
  const tabla = document.getElementById("tabla-usuarios");

  if (lista.length === 0) {
    tabla.innerHTML = `
      <tr>
        <td colspan="6" class="text-center text-muted py-4">
          No hay usuarios para mostrar
        </td>
      </tr>
    `;
    return;
  }

  let filas = "";

  lista.forEach(function (u) {
    const fecha = new Date(u.createdAt).toLocaleDateString("es-CO");

    filas += `
      <tr>
        <td>${escaparHTML(u.name)}</td>
        <td>${escaparHTML(u.email)}</td>
        <td>${escaparHTML(u.phone) || "-"}</td>
        <td><span class="badge ${claseRol(u.role)}">${escaparHTML(u.role)}</span></td>
        <td>${fecha}</td>
        <td class="text-end">
          <button class="btn btn-sm btn-outline-secondary btn-detalle-usuario" data-id="${u._id}" title="Ver información">
            <i class="bi bi-eye"></i>
          </button>
          <button class="btn btn-sm btn-outline-primary btn-editar-usuario" data-id="${u._id}" title="Editar">
            <i class="bi bi-pencil"></i>
          </button>
          <button class="btn btn-sm btn-outline-danger btn-eliminar-usuario" data-id="${u._id}" title="Eliminar">
            <i class="bi bi-trash"></i>
          </button>
        </td>
      </tr>
    `;
  });

  tabla.innerHTML = filas;

  document.querySelectorAll(".btn-detalle-usuario").forEach(function (boton) {
    boton.addEventListener("click", function () {
      verDetalleUsuario(boton.dataset.id);
    });
  });

  document.querySelectorAll(".btn-editar-usuario").forEach(function (boton) {
    boton.addEventListener("click", function () {
      abrirModalEditarUsuario(boton.dataset.id);
    });
  });

  document.querySelectorAll(".btn-eliminar-usuario").forEach(function (boton) {
    boton.addEventListener("click", function () {
      pedirEliminarUsuario(boton.dataset.id);
    });
  });
}

// Pide el usuario a la API por su ID y muestra su información
async function verDetalleUsuario(id) {
  const cuerpo = document.getElementById("cuerpo-detalle-usuario");
  cuerpo.innerHTML = mostrarCargando();
  modalDetalleUsuario.show();

  try {
    const u = await obtenerUsuarioPorId(id);

    const fecha = new Date(u.createdAt).toLocaleDateString("es-CO", {
      year: "numeric",
      month: "long",
      day: "numeric"
    });

    cuerpo.innerHTML = `
      <div class="text-center mb-3">
        <i class="bi bi-person-circle icono-usuario"></i>
        <h5 class="mt-2 mb-1">${escaparHTML(u.name)}</h5>
        <span class="badge ${claseRol(u.role)}">${escaparHTML(u.role)}</span>
      </div>
      <p class="m-0 mb-2"><i class="bi bi-envelope me-2"></i>${escaparHTML(u.email)}</p>
      <p class="m-0 mb-2"><i class="bi bi-telephone me-2"></i>${escaparHTML(u.phone) || "Sin teléfono"}</p>
      <p class="m-0"><i class="bi bi-calendar-event me-2"></i>Registrado el ${fecha}</p>
    `;
  } catch (error) {
    cuerpo.innerHTML = "";
    modalDetalleUsuario.hide();
    mostrarNotificacion(textoErrorAxios(error), "danger");
  }
}

// Abre el modal vacío para crear
function abrirModalCrearUsuario() {
  idUsuarioEditando = null;
  formUsuario.reset();
  llenarSelectRoles("usuario-rol", "cliente");
  errorUsuario.classList.add("d-none");
  document.getElementById("titulo-modal-usuario").textContent = "Nuevo usuario";
  document.getElementById("ayuda-password").textContent = "Obligatoria, mínimo 6 caracteres";
  modalUsuario.show();
}

// Pide el usuario a la API por su ID y abre el modal con sus datos
async function abrirModalEditarUsuario(id) {
  try {
    const usuario = await obtenerUsuarioPorId(id);

    idUsuarioEditando = id;
    formUsuario.reset();
    llenarSelectRoles("usuario-rol", usuario.role);
    errorUsuario.classList.add("d-none");
    document.getElementById("titulo-modal-usuario").textContent = "Editar usuario";
    document.getElementById("ayuda-password").textContent = "Déjala vacía si no quieres cambiarla";

    document.getElementById("usuario-nombre").value = usuario.name;
    document.getElementById("usuario-email").value = usuario.email;
    document.getElementById("usuario-telefono").value = usuario.phone || "";

    modalUsuario.show();
  } catch (error) {
    mostrarNotificacion(textoErrorAxios(error), "danger");
  }
}

// Guardar: crea o edita según el caso
formUsuario.addEventListener("submit", async function (e) {
  e.preventDefault();

  const nombre = document.getElementById("usuario-nombre").value.trim();
  const email = document.getElementById("usuario-email").value.trim();
  const telefono = document.getElementById("usuario-telefono").value.trim();
  const password = document.getElementById("usuario-password").value;
  const rol = document.getElementById("usuario-rol").value;
  const botonGuardar = document.getElementById("boton-guardar-usuario");

  errorUsuario.classList.add("d-none");

  // Validaciones antes de enviar
  let mensaje = "";
  const correoValido = /^\S+@\S+\.\S+$/;

  if (nombre === "") {
    mensaje = "El nombre es obligatorio";
  } else if (!correoValido.test(email)) {
    mensaje = "Escribe un correo válido";
  } else if (idUsuarioEditando === null && password.length < 6) {
    mensaje = "La contraseña debe tener mínimo 6 caracteres";
  } else if (password !== "" && password.length < 6) {
    mensaje = "La contraseña debe tener mínimo 6 caracteres";
  }

  if (mensaje !== "") {
    errorUsuario.textContent = mensaje;
    errorUsuario.classList.remove("d-none");
    return;
  }

  const datos = { name: nombre, email: email, phone: telefono, role: rol };

  // La contraseña solo se envía si se escribió una
  if (password !== "") {
    datos.password = password;
  }

  try {
    botonGuardar.disabled = true;

    if (idUsuarioEditando === null) {
      await crearUsuario(datos);
      mostrarNotificacion("Usuario creado correctamente", "success");
    } else {
      await actualizarUsuario(idUsuarioEditando, datos);
      mostrarNotificacion("Usuario actualizado correctamente", "success");
    }

    modalUsuario.hide();
    cargarUsuarios();

  } catch (error) {
    errorUsuario.textContent = textoErrorAxios(error);
    errorUsuario.classList.remove("d-none");
  } finally {
    // La contraseña no se queda en el formulario
    document.getElementById("usuario-password").value = "";
    botonGuardar.disabled = false;
  }
});

// Confirma y elimina
async function pedirEliminarUsuario(id) {
  const usuario = listaUsuarios.find(function (u) {
    return u._id === id;
  });

  // Para no quedarse sin acceso
  const sesion = obtenerUsuario();
  if (sesion && sesion._id === id) {
    mostrarNotificacion("No puedes eliminar el usuario con el que iniciaste sesión", "danger");
    return;
  }

  const seguro = confirm("¿Seguro que quieres eliminar al usuario \"" + usuario.name + "\"?");
  if (!seguro) return;

  try {
    await eliminarUsuario(id);
    mostrarNotificacion("Usuario eliminado", "success");
    cargarUsuarios();
  } catch (error) {
    mostrarNotificacion(textoErrorAxios(error), "danger");
  }
}
