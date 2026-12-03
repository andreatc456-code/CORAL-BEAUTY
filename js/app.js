import { auth, db } from "./firebase.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import { collection, getDocs } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const grid = document.getElementById("productsGrid");
const message = document.getElementById("catalogMessage");
const count = document.getElementById("productCount");
let products = [];

const money = value =>
  new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0
  }).format(Number(value) || 0);

async function loadProducts() {
  if (!grid) return;
  message.textContent = "Cargando catálogo...";
  try {
    const snap = await getDocs(collection(db, "productos"));
    products = snap.docs
      .map(item => ({ id: item.id, ...item.data() }))
      .sort((a, b) => (b.fechaCreacion?.seconds || 0) - (a.fechaCreacion?.seconds || 0));

    renderProducts();
  } catch (error) {
    console.error("Error al cargar productos:", error);
    message.textContent = `No fue posible cargar los productos (${error.code || "revisa las reglas de Firestore"}).`;
    count.textContent = "";
  }
}

function renderProducts() {
  const search = (document.getElementById("searchInput")?.value || "").trim().toLowerCase();
  const category = document.getElementById("categoryFilter")?.value || "todas";
  const filtered = products.filter(
    p =>
      (p.nombre || "").toLowerCase().includes(search) &&
      (category === "todas" || (p.categoria || "").toLowerCase() === category.toLowerCase())
  );

  count.textContent = `${filtered.length} producto(s)`;
  message.textContent = filtered.length ? "" : "No encontramos productos en esta categoría o búsqueda.";

  grid.innerHTML = filtered
    .map(
      p => `
    <article class="product-card">
      <img src="${escapeHtml(p.imagen || "")}" alt="${escapeHtml(p.nombre || "Producto")}" loading="lazy" onerror="this.src='https://placehold.co/600x600/fff1f5/bd617e?text=Coral+Beauty'">
      <div class="product-info">
        ${p.marca ? `<span class="eyebrow">${escapeHtml(p.marca)}</span>` : ""}
        <h3>${escapeHtml(p.nombre || "Producto")}</h3>
        <p>${escapeHtml(p.descripcion || "")}</p>
        <div class="price">${money(p.precio)}</div>
        <button class="small-button" data-detail="${p.id}">Ver detalle</button>
      </div>
    </article>`
    )
    .join("");
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, c =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
  );
}

document.getElementById("searchInput")?.addEventListener("input", renderProducts);
document.getElementById("categoryFilter")?.addEventListener("change", renderProducts);

grid?.addEventListener("click", event => {
  const button = event.target.closest("[data-detail]");
  if (!button) return;
  const p = products.find(item => item.id === button.dataset.detail);
  if (!p) return;
  document.getElementById("productDetail").innerHTML = `
    <div class="detail-layout">
      <img src="${escapeHtml(p.imagen || "")}" alt="${escapeHtml(p.nombre)}">
      <div>
        <span class="eyebrow">${escapeHtml(p.marca || p.categoria || "MAQUILLAJE")}</span>
        <h2>${escapeHtml(p.nombre)}</h2>
        <p>${escapeHtml(p.descripcion)}</p>
        <div class="price">${money(p.precio)}</div>
      </div>
    </div>`;
  document.getElementById("productDialog").showModal();
});

document.getElementById("closeDialog")?.addEventListener("click", () => document.getElementById("productDialog").close());
document.getElementById("productDialog")?.addEventListener("click", e => {
  if (e.target.id === "productDialog") e.currentTarget.close();
});

onAuthStateChanged(auth, async user => {
  const login = document.getElementById("loginLink");
  const logout = document.getElementById("logoutBtn");
  const admin = document.getElementById("adminLink");

  if (user) {
    login?.classList.add("hidden");
    logout?.classList.remove("hidden");
    try {
      const { getDoc, doc } = await import("https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js");
      const profile = await getDoc(doc(db, "usuarios", user.uid));
      if (profile.exists() && profile.data().rol === "admin") admin?.classList.remove("hidden");
    } catch (error) {
      console.error("No se pudo consultar el rol:", error);
    }
  } else {
    login?.classList.remove("hidden");
    logout?.classList.add("hidden");
    admin?.classList.add("hidden");
  }
});

document.getElementById("logoutBtn")?.addEventListener("click", async () => {
  await signOut(auth);
  location.reload();
});

loadProducts();