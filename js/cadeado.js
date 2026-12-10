// 1. Importa as ferramentas de leitura do Firestore (doc e getDoc)
import { getFirestore, doc, getDoc } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

// ... (configuração do firebaseConfig e inicialização do auth e db) ...

// onAuthStateChanged(auth, async (user) => {
//     // Descobre dinamicamente se a página atual está dentro de uma subpasta
//     const estaNaSubpasta = window.location.pathname.includes('/termologia/');
//     const paginaVendas = estaNaSubpasta ? "../vendas.html" : "vendas.html";
//     const paginaLogin = estaNaSubpasta ? "../login.html" : "login.html";
// 
//     if (!user) {
//         window.location.href = paginaLogin; // Sem conta? Vai para o login
//     } else {
//         // Aluno tem conta! Vamos ver se ele pagou:
//         const userDocRef = doc(db, "usuarios", user.uid);
//         const userDoc = await getDoc(userDocRef);
// 
//         if (userDoc.exists() && userDoc.data().pago === true) {
//             // Se pagou, o código não faz nada e deixa o aluno ver a página!
//             console.log("Acesso autorizado!");
//         } else {
//             // Se não pagou, manda para a página de vendas
//             window.location.href = paginaVendas;
//         }
//     }
// });