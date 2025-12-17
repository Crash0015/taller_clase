const API_URL = "/api/contactos";

// 1. Cargar contactos al iniciar
document.addEventListener("DOMContentLoaded", cargarContactos);

async function cargarContactos() {
  const res = await fetch(API_URL);
  const datos = await res.json();
  const lista = document.getElementById("lista-contactos");
  lista.innerHTML = ""; // Limpiar lista

  datos.data.forEach((contacto) => {
    const li = document.createElement("li");
    li.innerHTML = `
            <span><b>${contacto.nombre}</b>: ${contacto.telefono}</span>
            <button class="btn-delete" onclick="borrarContacto(${contacto.id})">X</button>
        `;
    lista.appendChild(li);
  });
}

// 2. Agregar contacto
async function agregarContacto() {
  const nombre = document.getElementById("nombre").value;
  const telefono = document.getElementById("telefono").value;

  if (!nombre || !telefono) return alert("Llena ambos campos");

  await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nombre, telefono }),
  });

  document.getElementById("nombre").value = "";
  document.getElementById("telefono").value = "";
  cargarContactos(); // Recargar lista
}

// 3. Borrar contacto
async function borrarContacto(id) {
  if (!confirm("¿Seguro?")) return;

  await fetch(`${API_URL}/${id}`, { method: "DELETE" });
  cargarContactos();
}
