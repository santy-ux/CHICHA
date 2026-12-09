// Servicio de productos: todo con Fetch

// filtros puede traer: search, country y category
async function listarProductos(filtros) {
  const params = new URLSearchParams();
  if (filtros.search) params.append("search", filtros.search);
  if (filtros.country) params.append("country", filtros.country);
  if (filtros.category) params.append("category", filtros.category);

  const texto = params.toString();
  let url = `${API_URL}/products`;
  if (texto !== "") {
    url = url + "?" + texto;
  }

  const response = await fetch(url);
  const resultado = await leerRespuesta(response);
  return resultado.data;
}

async function obtenerProducto(id) {
  const response = await fetch(`${API_URL}/products/${id}`);
  const resultado = await leerRespuesta(response);
  return resultado.data;
}

async function crearProducto(datos) {
  const response = await fetch(`${API_URL}/products`, {
    method: "POST",
    headers: cabeceras(),
    body: JSON.stringify(datos)
  });
  return await leerRespuesta(response);
}

async function actualizarProducto(id, datos) {
  const response = await fetch(`${API_URL}/products/${id}`, {
    method: "PUT",
    headers: cabeceras(),
    body: JSON.stringify(datos)
  });
  return await leerRespuesta(response);
}

async function eliminarProducto(id) {
  const response = await fetch(`${API_URL}/products/${id}`, {
    method: "DELETE",
    headers: cabeceras()
  });
  return await leerRespuesta(response);
}
