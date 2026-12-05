const formLogin = document.getElementById("form-login");
const botonLogin = document.getElementById("boton-login");
const mensajeError = document.getElementById("mensaje-error");

formLogin.addEventListener("submit", async function (e) {
  e.preventDefault();

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  mensajeError.classList.add("d-none");

  // Validación antes de enviar
  if (email === "" || password === "") {
    mensajeError.textContent = "Escribe el correo y la contraseña";
    mensajeError.classList.remove("d-none");
    return;
  }

  try {
    botonLogin.disabled = true;
    botonLogin.textContent = "Ingresando...";

    const datos = await loginRequest(email, password);

    guardarToken(datos.token);
    guardarUsuario(datos.user);
    console.log("Login correcto:", datos.user);

  } catch (error) {
    mensajeError.textContent = error.message;
    mensajeError.classList.remove("d-none");
  } finally {
    botonLogin.disabled = false;
    botonLogin.textContent = "Ingresar";
  }
});