// js/questionarios.js
// Gestor de Questionários e Integração com Agente de Avaliação por IA (Firebase + LocalStorage)

const firebaseConfig = {
    apiKey: "AIzaSyAlKQgvjxepccS7P52eP4rKBKJEOMPxOBs",
    authDomain: "interalab-d94b6.firebaseapp.com",
    projectId: "interalab-d94b6",
    storageBucket: "interalab-d94b6.firebasestorage.app",
    messagingSenderId: "902671494507",
    appId: "1:902671494507:web:332dc042ee29432f24302e",
    measurementId: "G-04XGT2XFLY"
};

document.addEventListener('DOMContentLoaded', async () => {
    // Importar o Agente de IA dinamicamente
    let AvaliadorIA = window.AvaliadorIA;
    if (!AvaliadorIA) {
        try {
            const mod = await import('./avaliador_ia.js');
            AvaliadorIA = mod.AvaliadorIA;
            window.AvaliadorIA = AvaliadorIA;
        } catch (err) {
            console.warn("AvaliadorIA carregado via fallback relativo", err);
            try {
                const mod = await import('../js/avaliador_ia.js');
                AvaliadorIA = mod.AvaliadorIA;
                window.AvaliadorIA = AvaliadorIA;
            } catch (e) {
                console.error("Não foi possível carregar avaliador_ia.js:", e);
            }
        }
    }

    // Inicializar Firebase dinamicamente
    let auth = null;
    let db = null;
    let currentUser = null;

    try {
        const { initializeApp } = await import("https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js");
        const { getAuth, onAuthStateChanged } = await import("https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js");
        const { getFirestore } = await import("https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js");

        const app = initializeApp(firebaseConfig);
        auth = getAuth(app);
        db = getFirestore(app);

        onAuthStateChanged(auth, (user) => {
            currentUser = user;
            if (user) {
                carregarRespostasDoUsuario(user.uid);
            }
        });
    } catch (e) {
        console.warn("Firebase offline ou indisponível, operando com LocalStorage:", e);
    }

    // Identificar o módulo atual pela URL
    function getModuloIdAtual() {
        const path = window.location.pathname.toLowerCase();
        if (path.includes('modulo1_leis_de_newton')) return 'dinamica_mod1';
        if (path.includes('modulo2_primeira_lei')) return 'dinamica_mod2';
        if (path.includes('modulo3_segunda_lei')) return 'dinamica_mod3';
        if (path.includes('modulo4_terceira_lei')) return 'dinamica_mod4';
        if (path.includes('modulo5_peso_e_normal')) return 'dinamica_mod5';
        if (path.includes('modulo6_forca_de_atrito')) return 'dinamica_mod6';
        if (path.includes('modulo1_tipos_de_energia')) return 'energia_mod1';
        if (path.includes('modulo2_usinas_eletricas')) return 'energia_mod2';
        if (path.includes('modulo3_trabalho') || path.includes('modulo2_trabalho') || path.includes('modulo1_trabalho')) return 'energia_mod3';
        return 'modulo_generico';
    }

    function getModuloTitulo(moduloId) {
        const titulos = {
            'dinamica_mod1': 'Módulo 1: Força Resultante e Vetores',
            'dinamica_mod2': 'Módulo 2: Inércia (1ª Lei de Newton)',
            'dinamica_mod3': 'Módulo 3: Princípio Fundamental (2ª Lei)',
            'dinamica_mod4': 'Módulo 4: Ação e Reação (3ª Lei)',
            'dinamica_mod5': 'Módulo 5: Força Peso e Força Normal',
            'dinamica_mod6': 'Módulo 6: Forças de Atrito (Estático e Cinético)',
            'energia_mod1': 'Energia - Módulo 1: Conceito e Tipos de Energia',
            'energia_mod2': 'Energia - Módulo 2: Usinas e Fontes de Energia',
            'energia_mod3': 'Energia - Módulo 3: Trabalho de uma Força Constante'
        };
        return titulos[moduloId] || 'Módulo Interativo';
    }

    const quizButtons = document.querySelectorAll('.quiz-btn');

    quizButtons.forEach(btn => {
        btn.removeAttribute('onclick');

        btn.addEventListener('click', async (e) => {
            const container = e.target.closest('.quiz-container');
            if (!container) return;

            const textareas = container.querySelectorAll('textarea');
            const respostas = {};
            let preenchido = false;

            textareas.forEach(textarea => {
                const id = textarea.id || 'q_resp';
                respostas[id] = textarea.value.trim();
                if (textarea.value.trim().length > 0) preenchido = true;
            });

            const moduloId = getModuloIdAtual();

            // Salvar no localStorage de backup
            Object.keys(respostas).forEach(id => {
                localStorage.setItem(`interalab_${moduloId}_${id}`, respostas[id]);
            });

            // Executar Avaliação com o Agente de IA
            let avaliacao = null;
            if (window.AvaliadorIA) {
                avaliacao = window.AvaliadorIA.avaliarQuestionario(moduloId, respostas);
            }

            // Exibir status visual
            const msg = container.querySelector('.status-msg');
            const originalBtnText = btn.innerText;
            btn.disabled = true;
            btn.innerText = "🤖 Agente de IA avaliando e salvando...";

            // Salvar no Firebase Firestore se estiver logado
            if (db && currentUser) {
                try {
                    const { doc, setDoc, getDoc } = await import("https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js");
                    
                    let alunoNome = currentUser.displayName || currentUser.email.split('@')[0];
                    let turmaId = "TURMA-A";

                    // Buscar turma do usuário
                    const userDoc = await getDoc(doc(db, "usuarios", currentUser.uid));
                    if (userDoc.exists() && userDoc.data().turmaId) {
                        turmaId = userDoc.data().turmaId;
                        if (userDoc.data().nome) alunoNome = userDoc.data().nome;
                    }

                    const docRef = doc(db, "respostas_questionarios", `${currentUser.uid}_${moduloId}`);
                    await setDoc(docRef, {
                        alunoId: currentUser.uid,
                        alunoNome: alunoNome,
                        alunoEmail: currentUser.email,
                        turmaId: turmaId,
                        moduloId: moduloId,
                        moduloTitulo: getModuloTitulo(moduloId),
                        respostas: respostas,
                        avaliacaoIA: avaliacao,
                        dataEnvio: new Date().toISOString(),
                        validadoProfessor: false
                    });

                    if (msg) {
                        msg.style.display = 'block';
                        msg.style.color = '#10b981';
                        msg.innerHTML = `✅ <strong>Respostas enviadas com sucesso ao Professor!</strong><br>🤖 A IA classificou seu desempenho formativo como: <strong>${avaliacao ? avaliacao.badge : 'Enviado'}</strong>.`;
                    }
                } catch (err) {
                    console.error("Erro ao salvar no Firestore:", err);
                    if (msg) {
                        msg.style.display = 'block';
                        msg.style.color = '#f59e0b';
                        msg.innerHTML = `⚠️ Respostas salvas localmente! (Erro ao conectar com a nuvem).`;
                    }
                }
            } else {
                // Sem login: salva localmente e avisa
                if (msg) {
                    msg.style.display = 'block';
                    msg.style.color = '#38bdf8';
                    msg.innerHTML = `💾 <strong>Respostas salvas localmente!</strong><br>🤖 Pré-avaliação da IA: <strong>${avaliacao ? avaliacao.badge : 'Avaliado'}</strong>.<br><small style="color: #94a3b8;">Dica: Faça <a href="../login.html" style="color: #38bdf8; text-decoration: underline;">login</a> para enviar suas respostas diretamente para o painel do seu professor.</small>`;
                }
            }

            btn.disabled = false;
            btn.innerText = "Salvar / Atualizar Respostas";
        });

        // Carregar respostas salvas do localStorage ao abrir a página
        const container = btn.closest('.quiz-container');
        if (container) {
            const moduloId = getModuloIdAtual();
            const textareas = container.querySelectorAll('textarea');
            textareas.forEach(textarea => {
                const id = textarea.id;
                if (id) {
                    const saved = localStorage.getItem(`interalab_${moduloId}_${id}`);
                    if (saved) textarea.value = saved;
                }
            });
        }
    });

    async function carregarRespostasDoUsuario(uid) {
        if (!db) return;
        try {
            const { doc, getDoc } = await import("https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js");
            const moduloId = getModuloIdAtual();
            const docRef = doc(db, "respostas_questionarios", `${uid}_${moduloId}`);
            const docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
                const data = docSnap.data();
                if (data.respostas) {
                    Object.keys(data.respostas).forEach(id => {
                        const el = document.getElementById(id);
                        if (el && !el.value) {
                            el.value = data.respostas[id];
                        }
                    });
                }
            }
        } catch (err) {
            console.warn("Não foi possível carregar respostas da nuvem:", err);
        }
    }
});
