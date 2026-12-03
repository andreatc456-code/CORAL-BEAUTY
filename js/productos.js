import { auth, db } from "./firebase.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import { collection, addDoc, getDocs, doc, updateDoc, deleteDoc, serverTimestamp, getDoc } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const form=document.getElementById("productForm"),tbody=document.getElementById("adminProducts"),message=document.getElementById("adminMessage");
const say=(text,error=false)=>{message.textContent=text;message.style.color=error?"#b33b57":"#bd617e";};
const money=value=>new Intl.NumberFormat("es-CO",{style:"currency",currency:"COP",maximumFractionDigits:0}).format(Number(value)||0);
let isAdmin=false;
function escapeHtml(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}

onAuthStateChanged(auth,async user=>{
  if(!user){location.href="login.html";return;}
  try{
    const profile=await getDoc(doc(db,"usuarios",user.uid));
    isAdmin=profile.exists()&&profile.data().rol==="admin";
    if(!isAdmin){document.querySelector(".admin-main").innerHTML="<section class='admin-panel'><h1>Acceso restringido</h1><p>Tu cuenta no tiene permisos de administrador.</p><a class='button button-primary' href='index.html'>Volver a la tienda</a></section>";return;}
    loadAdminProducts();
  }catch(error){say("No se pudo verificar el permiso de administrador. Revisa Firestore Rules.",true);}
});
async function loadAdminProducts(){
  try{
    const snap=await getDocs(collection(db,"productos"));
    const products=snap.docs.map(d=>({id:d.id,...d.data()}));
    document.getElementById("adminProductCount").textContent=`${products.length} producto(s)`;
    tbody.innerHTML=products.map(p=>`<tr><td>${escapeHtml(p.nombre||"")}</td><td>${escapeHtml(p.marca||"Sin marca")}</td><td>${escapeHtml(p.categoria||"")}</td><td>${money(p.precio)}</td><td><div class="table-actions"><button class="small-button" data-edit="${p.id}">Editar</button><button class="small-button danger" data-delete="${p.id}">Eliminar</button></div></td></tr>`).join("")||"<tr><td colspan='5'>Todavía no hay productos registrados.</td></tr>";
  }catch(error){console.error(error);say("Error consultando productos. Verifica las reglas de Firestore.",true);}
}
function resetForm(){form.reset();document.getElementById("productId").value="";document.getElementById("formTitle").textContent="Agregar un producto";document.getElementById("saveProductBtn").textContent="Guardar producto";document.getElementById("cancelEditBtn").classList.add("hidden");}
form.addEventListener("submit",async event=>{
  event.preventDefault();if(!isAdmin)return say("No tienes permisos para esta acción.",true);
  const nombre=document.getElementById("productName").value.trim(),marca=document.getElementById("productBrand").value.trim(),categoria=document.getElementById("productCategory").value,precio=Number(document.getElementById("productPrice").value),imagen=document.getElementById("productImage").value.trim(),descripcion=document.getElementById("productDescription").value.trim(),id=document.getElementById("productId").value;
  if(!nombre||!categoria||!descripcion||!imagen||!Number.isFinite(precio)||precio<=0)return say("Completa todos los campos y usa un precio mayor que cero.",true);
  try{
    const data={nombre,marca,categoria,precio,imagen,descripcion,fechaActualizacion:serverTimestamp()};
    if(id){await updateDoc(doc(db,"productos",id),data);say("Producto actualizado correctamente.");}
    else{await addDoc(collection(db,"productos"),{...data,fechaCreacion:serverTimestamp()});say("Producto creado correctamente.");}
    resetForm();await loadAdminProducts();
  }catch(error){console.error(error);say("No se pudo guardar. Revisa tus permisos de administrador en Firestore.",true);}
});
tbody.addEventListener("click",async event=>{
  const edit=event.target.closest("[data-edit]"),del=event.target.closest("[data-delete]");
  if(edit){
    const snap=await getDoc(doc(db,"productos",edit.dataset.edit));if(!snap.exists())return say("El producto ya no existe.",true);
    const p=snap.data();document.getElementById("productId").value=snap.id;document.getElementById("productName").value=p.nombre||"";document.getElementById("productBrand").value=p.marca||"";document.getElementById("productCategory").value=p.categoria||"";document.getElementById("productPrice").value=p.precio||"";document.getElementById("productImage").value=p.imagen||"";document.getElementById("productDescription").value=p.descripcion||"";
    document.getElementById("formTitle").textContent="Editar producto";document.getElementById("saveProductBtn").textContent="Guardar cambios";document.getElementById("cancelEditBtn").classList.remove("hidden");window.scrollTo({top:0,behavior:"smooth"});
  }
  if(del&&confirm("¿Estás segura de que deseas eliminar este producto?")){
    try{await deleteDoc(doc(db,"productos",del.dataset.delete));say("Producto eliminado correctamente.");await loadAdminProducts();}
    catch(error){say("No se pudo eliminar. Verifica tus permisos.",true);}
  }
});
document.getElementById("cancelEditBtn").addEventListener("click",resetForm);

// Agrega ejemplos faltantes por nombre para ampliar el catálogo sin duplicarlos.
document.getElementById("seedProductsBtn").addEventListener("click",async()=>{
  if(!isAdmin)return say("No tienes permisos para esta acción.",true);
  const button=document.getElementById("seedProductsBtn");
  if(!confirm("Se agregarán los productos de ejemplo que todavía no estén registrados. ¿Deseas continuar?"))return;
  button.disabled=true;button.textContent="Cargando catálogo...";
  const examples=[
    // MAYBELLINE: productos y líneas identificables de la marca
    {nombre:"Fit Me Fresh Tint",marca:"Maybelline",categoria:"rostro",precio:47990,descripcion:"Tinta de maquillaje de la línea Fit Me Fresh Tint para unificar el tono del rostro. Precio de ejemplo; verifica tonos y disponibilidad.",imagen:"https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=900&q=85"},
    {nombre:"Lash Sensational Sky High",marca:"Maybelline",categoria:"pestaninas",precio:63990,descripcion:"Máscara de pestañas Sky High para realzar las pestañas. Fotografía ilustrativa de pestañina; confirma presentación exacta.",imagen:"https://images.unsplash.com/photo-1631214540242-4a9f2b2b2f3d?auto=format&fit=crop&w=900&q=85"},
    {nombre:"Lifter Gloss",marca:"Maybelline",categoria:"gloss",precio:62990,descripcion:"Brillo labial Lifter Gloss con acabado luminoso. Precio de ejemplo sujeto al tono y disponibilidad.",imagen:"https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=900&q=85"},
    {nombre:"SuperStay Matte Ink",marca:"Maybelline",categoria:"labios",precio:63990,descripcion:"Labial líquido de la línea SuperStay Matte Ink. El tono debe confirmarse según inventario.",imagen:"https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=900&q=85"},
    {nombre:"Color Rivals Duo",marca:"Maybelline",categoria:"ojos",precio:41990,descripcion:"Dúo de sombras Color Rivals para maquillaje de ojos. Fotografía ilustrativa de sombras; verifica el dúo disponible.",imagen:"https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=900&q=85"},
    // VOGUE: líneas y productos de labios y ojos
    {nombre:"Labial Resist",marca:"Vogue",categoria:"labios",precio:26990,descripcion:"Labial de la línea Resist de Vogue. El color y la referencia se seleccionan según existencias.",imagen:"https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=900&q=85"},
    {nombre:"Colorissimo",marca:"Vogue",categoria:"labios",precio:19400,descripcion:"Labial Colorissimo para aportar color a los labios. Precio de ejemplo, sujeto a tono y disponibilidad.",imagen:"https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=900&q=85"},
    {nombre:"Pestañina Cashimir",marca:"Vogue",categoria:"pestaninas",precio:24900,descripcion:"Máscara para pestañas Cashimir, diseñada para alargar, separar y dar volumen.",imagen:"https://images.unsplash.com/photo-1631214540242-4a9f2b2b2f3d?auto=format&fit=crop&w=900&q=85"},
    // RUBY ROSE: referencias encontradas en el catálogo colombiano
    {nombre:"Base Líquida Soft Blend",marca:"Ruby Rose",categoria:"rostro",precio:33900,descripcion:"Base líquida Soft Blend disponible en distintos tonos. Selecciona el tono según inventario.",imagen:"https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=900&q=85"},
    {nombre:"Paleta de Sombras Pink Cherry",marca:"Ruby Rose",categoria:"ojos",precio:38900,descripcion:"Paleta Pink Cherry con tonos para crear diferentes maquillajes de ojos.",imagen:"https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=900&q=85"},
    {nombre:"Lip Gloss Pop Star",marca:"Ruby Rose",categoria:"gloss",precio:24900,descripcion:"Brillo labial Lip Gloss Pop Star, disponible en diferentes tonos.",imagen:"https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=900&q=85"},
    {nombre:"Brocha de Precisión",marca:"Ruby Rose",categoria:"brochas",precio:19500,descripcion:"Brocha de precisión para aplicar y difuminar productos de maquillaje en zonas pequeñas.",imagen:"https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=900&q=85"},
    {nombre:"Pestañina 2 en 1 Hello Kitty Nice Fucsia",marca:"Ruby Rose",categoria:"pestaninas",precio:26500,descripcion:"Máscara para pestañas 2 en 1 de la colección Hello Kitty. Verifica la presentación disponible.",imagen:"https://images.unsplash.com/photo-1631214540242-4a9f2b2b2f3d?auto=format&fit=crop&w=900&q=85"},
    // NYX PROFESSIONAL MAKEUP: productos de labios, ojos y rostro
    {nombre:"Butter Gloss",marca:"NYX Professional Makeup",categoria:"gloss",precio:45900,descripcion:"Gloss labial Butter Gloss de textura cremosa y acabado brillante. Tono sujeto a disponibilidad.",imagen:"https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=900&q=85"},
    {nombre:"Ultimate Glow Shots",marca:"NYX Professional Makeup",categoria:"ojos",precio:44900,descripcion:"Sombra líquida iluminadora Ultimate Glow Shots para aportar brillo a los párpados.",imagen:"https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=900&q=85"},
    {nombre:"Can't Stop Won't Stop Foundation",marca:"NYX Professional Makeup",categoria:"rostro",precio:79900,descripcion:"Base de maquillaje Can't Stop Won't Stop. El tono debe elegirse de acuerdo con el inventario.",imagen:"https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=900&q=85"},
    // TRENDY: productos identificados en catálogo colombiano
    {nombre:"Brillo Mágico Honey",marca:"Trendy",categoria:"gloss",precio:10000,descripcion:"Brillo labial Mágico Honey para dar un acabado luminoso a los labios.",imagen:"https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=900&q=85"},
    {nombre:"Tinta Gloss Corazón",marca:"Trendy",categoria:"gloss",precio:8000,descripcion:"Tinta gloss Corazón para aportar color y brillo a los labios.",imagen:"https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=900&q=85"},
    {nombre:"Sombra en Polvo X12 Urban",marca:"Trendy",categoria:"ojos",precio:18000,descripcion:"Paleta de sombras en polvo X12 Urban para crear diferentes looks de ojos.",imagen:"https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=900&q=85"},
    {nombre:"Labial Matte",marca:"Trendy",categoria:"labios",precio:12000,descripcion:"Labial matte Trendy para dar color a los labios con acabado mate.",imagen:"https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=900&q=85"},
    {nombre:"Base Aura",marca:"Trendy",categoria:"rostro",precio:32000,descripcion:"Base Aura de Trendy para lograr un acabado uniforme en el rostro. Precio de ejemplo; confirmar tono y valor.",imagen:"https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=900&q=85"}
  ];
  try{
    const existing=await getDocs(collection(db,"productos"));
    const names=new Set(existing.docs.map(d=>`${(d.data().marca||"").toLowerCase()}|${(d.data().nombre||"").toLowerCase()}`));
    let added=0;
    for(const product of examples){
      const key=`${product.marca.toLowerCase()}|${product.nombre.toLowerCase()}`;
      if(!names.has(key)){
        await addDoc(collection(db,"productos"),{...product,fechaCreacion:serverTimestamp()});
        names.add(key);added++;
      }
    }
    say(added?`¡Se agregaron ${added} productos nuevos al catálogo!`:"Los productos de ejemplo ya estaban registrados.");
    await loadAdminProducts();
  }catch(error){console.error(error);say("No se pudieron cargar los productos. Revisa los permisos de Firestore.",true);}
  finally{button.disabled=false;button.textContent="Agregar productos de marcas";}
});
document.getElementById("logoutBtn").addEventListener("click",async()=>{await signOut(auth);location.href="index.html";});
