const enlacesMenu = document.querySelectorAll(".enlace-menu");

function activarMenu() {
  enlacesMenu.forEach(function (enlace) {
    enlace.addEventListener("click", function (e) {
      e.preventDefault();
      cargarModulo(enlace.dataset.modulo);

      // En el celular el menú se cierra al elegir una opción
      document.querySelector(".menu-lateral").classList.remove("menu-abierto");
    });
  });
}
