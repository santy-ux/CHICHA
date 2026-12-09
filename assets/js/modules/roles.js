// Módulo de roles: la API solo permite consultarlos
// Se usan en el formulario de usuarios

let rolesDisponibles = [];

// Pide los roles a la API y los guarda
async function cargarRoles() {
  rolesDisponibles = await listarRoles();
  return rolesDisponibles;
}

// Llena un select con los roles
function llenarSelectRoles(idSelect, seleccionado) {
  const select = document.getElementById(idSelect);
  let opciones = "";

  rolesDisponibles.forEach(function (rol) {
    opciones += `<option value="${escaparHTML(rol)}">${escaparHTML(rol)}</option>`;
  });

  select.innerHTML = opciones;

  if (seleccionado) {
    select.value = seleccionado;
  }
}

// Etiquetas de colores con los roles que existen
function pintarEtiquetasRoles() {
  let html = "";

  rolesDisponibles.forEach(function (rol) {
    html += `<span class="badge ${claseRol(rol)} me-1">${escaparHTML(rol)}</span>`;
  });

  return html;
}

// Color de la etiqueta según el rol
function claseRol(rol) {
  if (rol === "administrador") {
    return "bg-primary";
  }
  return "bg-secondary";
}
