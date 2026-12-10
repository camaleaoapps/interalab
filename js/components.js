// js/components.js

document.addEventListener("DOMContentLoaded", () => {
    renderHeader();
    renderSidebar();
    renderModuleNavigation();
});

function renderHeader() {
    const headerContainer = document.getElementById("navbar-container");
    if (!headerContainer) return;

    headerContainer.innerHTML = `
        <header class="navbar-topo">
            <a href="../index.html" class="logo-interalab">🔬 InteraLab</a>
            <button class="menu-toggle-btn" id="openMenuBtn">☰</button>
        </header>
    `;
}

function renderSidebar() {
    const sidebarContainer = document.getElementById("sidebar-container");
    if (!sidebarContainer) return;

    // Descobrir em qual área estamos pela URL
    const isTermologia = window.location.pathname.includes('/termologia/');
    const isCinematica = window.location.pathname.includes('/cinematica/');
    const isDinamica = window.location.pathname.includes('/dinamica/');
    const isEnergia = window.location.pathname.includes('/energia/');
    
    let titulo = "InteraLab";
    let linksHTML = "";

    if (isTermologia) {
        titulo = "Termologia";
        linksHTML = `
            <li><a href="modulo1_conceitos.html">Módulo 1: Conceitos Iniciais</a></li>
            <li><a href="modulo2_escalas.html">Módulo 2: Termômetros, escalas e conversões</a></li>
            <li><a href="modulo3_dilatacao.html">Módulo 3: Dilatação Térmica</a></li>
            <li><a href="modulo4_propagacao.html">Módulo 4: Propagação de Calor</a></li>
            <li><a href="modulo5_calor_sensivel.html">Módulo 5: Calor Sensível e Latente</a></li>
            <li><a href="modulo6_calorimetria.html">Módulo 6: Curva de Aquecimento</a></li>
        `;
    } else if (isCinematica) {
        titulo = "Cinemática";
        linksHTML = `
            <li><a href="modulo1_conceitos.html">Módulo 1: Conceitos Iniciais</a></li>
            <li><a href="modulo2_velocidade.html">Módulo 2: Velocidade</a></li>
            <li><a href="modulo3_mru.html">Módulo 3: MRU</a></li>
            <li><a href="modulo4_aceleracao.html">Módulo 4: Aceleração</a></li>
            <li><a href="modulo5_tipos.html">Módulo 5: Tipos de Movimento</a></li>
            <li><a href="modulo6_mruv.html">Módulo 6: MRUV</a></li>
        `;
    } else if (isDinamica) {
        titulo = "Dinâmica";
        linksHTML = `
            <li><a href="modulo1_leis_de_newton.html">Módulo 1: Força Resultante e Vetores</a></li>
            <li><a href="modulo2_primeira_lei.html">Módulo 2: Inércia e 1ª Lei de Newton</a></li>
            <li><a href="modulo3_segunda_lei.html">Módulo 3: Princípio Fundamental (2ª Lei)</a></li>
            <li><a href="modulo4_terceira_lei.html">Módulo 4: Ação e Reação (3ª Lei)</a></li>
            <li><a href="modulo5_peso_e_normal.html">Módulo 5: Força Peso e Força Normal</a></li>
            <li><a href="modulo6_forca_de_atrito.html">Módulo 6: Forças de Atrito (Estático e Cinético)</a></li>
        `;
    } else if (isEnergia) {
        titulo = "Tipos de Energia";
        linksHTML = `
            <li><a href="modulo1_tipos_de_energia.html">Módulo 1: Conceito e Tipos de Energia</a></li>
            <li><a href="modulo2_usinas_eletricas.html">Módulo 2: Usinas e Fontes de Energia</a></li>
            <li><a href="modulo3_trabalho.html">Módulo 3: Trabalho de uma Força Constante</a></li>
            <li><a href="modulo4_trabalho_peso_elastica.html">Módulo 4: Trabalho do Peso e Força Elástica</a></li>
            <li><a href="modulo5_potencia_rendimento.html">Módulo 5: Potência Mecânica e Rendimento</a></li>
            <li><a href="modulo6_energia_cinetica_tec.html">Módulo 6: Energia Cinética e o TEC</a></li>
            <li><a href="modulo7_conservacao_energia.html">Módulo 7: Energia Potencial e Conservação</a></li>
        `;
    }

    sidebarContainer.innerHTML = `
        <div class="menu-overlay" id="menuOverlay"></div>
        <nav class="side-menu-wrapper" id="sideMenu">
            <button class="menu-close-btn" id="closeMenuBtn">&times;</button>
            <div class="menu-titulo">${titulo}</div>
            
            <ul class="menu-links">
                <li><a href="../index.html">Início</a></li>
                <li><a href="../painel_professor.html" style="color: #38bdf8; font-weight: bold;">👨‍🏫 Painel do Professor</a></li>
                <li class="divisor-menu"></li>
                ${linksHTML}
            </ul>
        </nav>
    `;

    // Re-atrelar os eventos de abrir/fechar menu
    setupMenuEvents();
}

function setupMenuEvents() {
    const openMenuBtn = document.getElementById('openMenuBtn');
    const closeMenuBtn = document.getElementById('closeMenuBtn');
    const sideMenu = document.getElementById('sideMenu');
    const menuOverlay = document.getElementById('menuOverlay');

    function toggleMenu() {
        if(sideMenu) sideMenu.classList.toggle('active');
        if(menuOverlay) menuOverlay.classList.toggle('active');
    }

    if(openMenuBtn) openMenuBtn.addEventListener('click', toggleMenu);
    if(closeMenuBtn) closeMenuBtn.addEventListener('click', toggleMenu);
    if(menuOverlay) menuOverlay.addEventListener('click', toggleMenu);
}

function renderModuleNavigation() {
    const navContainer = document.getElementById('module-navigation');
    if (!navContainer) return;

    const isTermologia = window.location.pathname.includes('/termologia/');
    const isCinematica = window.location.pathname.includes('/cinematica/');
    const isDinamica = window.location.pathname.includes('/dinamica/');
    const isEnergia = window.location.pathname.includes('/energia/');

    let modulesList = [];
    if (isTermologia) {
        modulesList = [
            'modulo1_conceitos.html',
            'modulo2_escalas.html',
            'modulo3_dilatacao.html',
            'modulo4_propagacao.html',
            'modulo5_calor_sensivel.html',
            'modulo6_calorimetria.html'
        ];
    } else if (isCinematica) {
        modulesList = [
            'modulo1_conceitos.html',
            'modulo2_velocidade.html',
            'modulo3_mru.html',
            'modulo4_aceleracao.html',
            'modulo5_tipos.html',
            'modulo6_mruv.html'
        ];
    } else if (isDinamica) {
        modulesList = [
            'modulo1_leis_de_newton.html',
            'modulo2_primeira_lei.html',
            'modulo3_segunda_lei.html',
            'modulo4_terceira_lei.html',
            'modulo5_peso_e_normal.html',
            'modulo6_forca_de_atrito.html'
        ];
    } else if (isEnergia) {
        modulesList = [
            'modulo1_tipos_de_energia.html',
            'modulo2_usinas_eletricas.html',
            'modulo3_trabalho.html',
            'modulo4_trabalho_peso_elastica.html',
            'modulo5_potencia_rendimento.html',
            'modulo6_energia_cinetica_tec.html',
            'modulo7_conservacao_energia.html'
        ];
    }

    // Descobre qual arquivo estamos lendo agora
    const currentPath = window.location.pathname;
    const currentFile = currentPath.substring(currentPath.lastIndexOf('/') + 1);

    const currentIndex = modulesList.indexOf(currentFile);

    let prevHref = '#';
    let prevClass = 'nav-btn disabled';
    if (currentIndex > 0) {
        prevHref = modulesList[currentIndex - 1];
        prevClass = 'nav-btn';
    }

    let nextHref = '#';
    let nextClass = 'nav-btn disabled';
    if (currentIndex >= 0 && currentIndex < modulesList.length - 1) {
        nextHref = modulesList[currentIndex + 1];
        nextClass = 'nav-btn';
    }

    navContainer.innerHTML = `
        <div class="module-navigation">
            <a href="${prevHref}" class="${prevClass}">⬅ Anterior</a>
            <a href="../index.html" class="nav-btn nav-btn-home">Início</a>
            <a href="${nextHref}" class="${nextClass}">Próximo ➡</a>
        </div>
    `;
}
