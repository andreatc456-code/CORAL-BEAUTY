import { auth, db } from "./firebase.js";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import { doc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const message = document.getElementById("authMessage");
function showMessage(text, error=false){ if(message){message.textContent=text;message.style.color=error?"#b33b57":"#bd617e";} }

const registerForm = document.getElementById("registerForm");
if(registerForm){
  registerForm.addEventListener("submit", async (event)=>{
    event.preventDefault();
    const name=document.getElementById("name").value.trim();
    const email=document.getElementById("email").value.trim();
    const password=document.getElementById("password").value;
    const confirm=document.getElementById("confirmPassword").value;
    if(!name || !email || !password || !confirm) return showMessage("Completa todos los campos.",true);
    if(password.length<6) return showMessage("La contraseña debe tener mínimo 6 caracteres.",true);
    if(password!==confirm) return showMessage("Las contraseñas no coinciden.",true);
    const button=registerForm.querySelector("button"); button.disabled=true; button.textContent="Creando cuenta...";
    try{
      const credential=await createUserWithEmailAndPassword(auth,email,password);
      await updateProfile(credential.user,{displayName:name});
      // Los nuevos usuarios siempre quedan como usuarios normales.
      await setDoc(doc(db,"usuarios",credential.user.uid),{nombre:name,email,rol:"usuario",fechaCreacion:serverTimestamp()});
      showMessage("Cuenta creada correctamente. Ya puedes ingresar.");
      setTimeout(()=>location.href="index.html",1200);
    }catch(error){showMessage(error.message || "No fue posible crear la cuenta.",true);}
    finally{button.disabled=false;button.textContent="Crear mi cuenta";}
  });
}
const loginForm=document.getElementById("loginForm");
if(loginForm){
  loginForm.addEventListener("submit",async(event)=>{
    event.preventDefault();
    const email=document.getElementById("email").value.trim();
    const password=document.getElementById("password").value;
    const button=loginForm.querySelector("button");button.disabled=true;button.textContent="Ingresando...";
    try{await signInWithEmailAndPassword(auth,email,password);showMessage("Inicio de sesión exitoso.");setTimeout(()=>location.href="index.html",700);}
    catch(error){showMessage("Correo o contraseña incorrectos. Verifica tus datos.",true);}
    finally{button.disabled=false;button.textContent="Ingresar";}
  });
}
