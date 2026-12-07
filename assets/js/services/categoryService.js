// Servicio de categorías: todo con Fetch

async function listarCategorias() {
  const response = await fetch(`${API_URL}/categories`);
  const resultado = await leerRespuesta(response);
  return resultado.data;
}

async function obtenerCategoria(id) {
  const response = await fetch(`${API_URL}/categories/${id}`);
  const resultado = await leerRespuesta(response);
  return resultado.data;
}

async function crearCategoria(datos) {
  const response = await fetch(`${API_URL}/categories`, {
    method: "POST",
    headers: cabeceras(),
    body: JSON.stringify(datos)
  });
  return await leerRespuesta(response);
}

async function actualizarCategoria(id, datos) {
  const response = await fetch(`${API_URL}/categories/${id}`, {
    method: "PUT",
    headers: cabeceras(),
    body: JSON.stringify(datos)
  });
  return await leerRespuesta(response);
}

async function eliminarCategoria(id) {
  const response = await fetch(`${API_URL}/categories/${id}`, {
    method: "DELETE",
    headers: cabeceras()
  });
  return await leerRespuesta(response);
}
