import matplotlib.pyplot as plt
import numpy as np

# Configurações gerais de estilo para impressão
plt.rcParams['font.family'] = 'sans-serif'
plt.rcParams['font.sans-serif'] = ['DejaVu Sans', 'Arial', 'Helvetica']
plt.rcParams['axes.edgecolor'] = '#334155'
plt.rcParams['axes.linewidth'] = 1.2

# ==============================================================================
# FIGURA 1: ORIGEM MICROSCÓPICA DO ATRITO (COM LUPA)
# ==============================================================================
fig, ax = plt.subplots(figsize=(8, 3.6), dpi=300)
ax.set_xlim(0, 10)
ax.set_ylim(0, 5)
ax.axis('off')

# Superfície da Mesa (Chão cinza)
ax.fill_between([0, 10], [0, 0], [2, 2], color='#cbd5e1', alpha=0.6)
ax.plot([0, 10], [2, 2], color='#334155', lw=2)
ax.text(8.5, 1.7, 'Mesa / Solo', fontsize=10, color='#475569', fontweight='bold')

# Bloco de Madeira (caramelo)
block_x = [3.5, 7.5, 7.5, 3.5]
block_y = [2.0, 2.0, 4.0, 4.0]
ax.fill(block_x, block_y, color='#d97706', alpha=0.85, ec='#78350f', lw=2)
ax.text(5.5, 3.0, 'Bloco\n(Madeira)', fontsize=12, fontweight='bold', color='#ffffff', ha='center', va='center')

# Seta Força Aplicada (Direita)
ax.annotate('', xy=(8.8, 3.0), xytext=(7.5, 3.0),
            arrowprops=dict(facecolor='#2563eb', edgecolor='#1e40af', width=4, headwidth=10, headlength=10))
ax.text(8.9, 3.0, r'$\vec{F}$ (Força aplicada)', fontsize=11, fontweight='bold', color='#1d4ed8', va='center')

# Seta Atrito (Esquerda na interface)
ax.annotate('', xy=(2.0, 2.0), xytext=(3.5, 2.0),
            arrowprops=dict(facecolor='#dc2626', edgecolor='#991b1b', width=4, headwidth=10, headlength=10))
ax.text(1.9, 1.6, r'$\vec{F}_{at}$ (Atrito)', fontsize=11, fontweight='bold', color='#b91c1c', ha='right', va='center')

# Ponto de Inspeção da Lupa
circle_target = plt.Circle((5.0, 2.0), 0.15, color='#ffffff', ec='#0f172a', lw=1.5, zorder=5)
ax.add_patch(circle_target)

# Linhas de projeção para a Lupa
ax.plot([5.0, 1.8], [2.0, 3.2], color='#64748b', lw=1.2, ls='--')
ax.plot([5.0, 2.8], [2.0, 3.2], color='#64748b', lw=1.2, ls='--')

# Lente de Aumento (Círculo da Lupa)
lens_center = (2.2, 3.5)
lens_r = 1.1
lens_bg = plt.Circle(lens_center, lens_r, color='#ffffff', ec='#0f172a', lw=2.5, zorder=6)
ax.add_patch(lens_bg)

# Rugosidades Microscópicas dentro da Lupa
np.random.seed(42)
lx = np.linspace(lens_center[0] - lens_r + 0.05, lens_center[0] + lens_r - 0.05, 100)

# Perfil do bloco superior com dentes
upper_profile = lens_center[1] + 0.05 + 0.15 * np.sin(12 * (lx - lens_center[0])) + 0.08 * np.sin(24 * lx)
# Perfil da mesa inferior com dentes
lower_profile = lens_center[1] - 0.05 + 0.15 * np.sin(12 * (lx - lens_center[0])) + 0.05 * np.cos(30 * lx)

# Recorte no círculo da lupa
mask = (lx - lens_center[0])**2 <= (lens_r - 0.08)**2
lx_m = lx[mask]
up_m = upper_profile[mask]
low_m = lower_profile[mask]

# Preenchimento superior (bloco)
ax.fill_between(lx_m, up_m, lens_center[1] + lens_r - 0.08, color='#d97706', alpha=0.9, zorder=7)
# Preenchimento inferior (mesa)
ax.fill_between(lx_m, lens_center[1] - lens_r + 0.08, low_m, color='#64748b', alpha=0.9, zorder=7)

# Pontos de microadesão (solda fria)
for px in [1.6, 2.1, 2.6]:
    ax.scatter(px, lens_center[1], s=40, color='#ef4444', ec='#ffffff', lw=1, zorder=8)

# Rótulo da Lupa
ax.text(lens_center[0], lens_center[1] + lens_r + 0.25, 'Visão Microscópica (Asperezas)', 
        fontsize=10, fontweight='bold', color='#0f172a', ha='center', zorder=9)
ax.text(lens_center[0], lens_center[1] - lens_r - 0.22, 'Microadesões nas cristas de contato', 
        fontsize=8.5, color='#dc2626', fontweight='bold', ha='center', zorder=9)

plt.tight_layout()
plt.savefig(r'C:\Users\cassi\.gemini\antigravity\scratch\interalab\dinamica\figuras\fig_origem_atrito.png', dpi=300)
plt.close()

# ==============================================================================
# FIGURA 2: GRÁFICO Fat x F (O CLÁSSICO DO TÓPICOS DE FÍSICA)
# ==============================================================================
fig, ax = plt.subplots(figsize=(7.5, 4.2), dpi=300)

F_max = 50.0  # Fat de destaque (N)
F_cin = 40.0  # Fat cinético (N)

# Valores para o eixo X
F_est = np.linspace(0, F_max, 200)
Fat_est = F_est

F_mov = np.linspace(F_max, 90, 200)
Fat_mov = np.full_like(F_mov, F_cin)

# Zonas sombreadas
ax.axvspan(0, F_max, color='#eff6ff', alpha=0.8, label='Região Estática (Sem movimento)')
ax.axvspan(F_max, 90, color='#ecfdf5', alpha=0.8, label='Região Cinética (Com escorregamento)')

# Curva estática (reta a 45°)
ax.plot(F_est, Fat_est, color='#2563eb', lw=3, label=r'Atrito Estático ($F_{at\_e} = F$)')

# Queda para o cinético
ax.plot([F_max, F_max], [F_max, F_cin], color='#64748b', lw=2, ls='--')

# Curva cinética (reta horizontal)
ax.plot(F_mov, Fat_mov, color='#059669', lw=3, label=r'Atrito Cinético ($F_{at\_c} = \mu_c \cdot N$)')

# Destaque do Ponto Máximo (Destacamento)
ax.scatter([F_max], [F_max], color='#dc2626', s=90, zorder=6, ec='#991b1b', lw=1.5)
ax.scatter([F_max], [F_cin], color='#059669', s=60, zorder=6)

# Linhas de referência tracejadas
ax.plot([0, F_max], [F_max, F_max], color='#dc2626', ls=':', lw=1.5)
ax.plot([0, F_max], [F_cin, F_cin], color='#059669', ls=':', lw=1.5)

# Textos explicativos nos pontos-chave
ax.annotate(r'$\mathbf{Ponto\ de\ Destaque}$' + '\n' + r'$F_{at\_d} = \mu_e \cdot N$' + '\n(Iminência de movimento)',
            xy=(F_max, F_max), xytext=(F_max - 28, F_max + 6),
            arrowprops=dict(facecolor='#dc2626', edgecolor='#991b1b', arrowstyle='->', lw=2),
            fontsize=9.5, fontweight='bold', color='#b91c1c',
            bbox=dict(boxstyle='round,pad=0.4', facecolor='#fee2e2', edgecolor='#f87171'))

ax.text(65, F_cin + 3.5, r'$F_{at\_c} = \mu_c \cdot N$' + ' (Constante)', 
        fontsize=10.5, fontweight='bold', color='#065f46')

ax.text(20, 26, r'$F_{at\_e} = F$' + '\n(Força de ajuste)', 
        fontsize=10, fontweight='bold', color='#1d4ed8', rotation=34)

# Configurações de eixos
ax.set_xlim(0, 90)
ax.set_ylim(0, 65)
ax.set_xlabel('Força Aplicada Externa $F$ (N)', fontsize=11, fontweight='bold', color='#0f172a', labelpad=8)
ax.set_ylabel('Força de Atrito $F_{at}$ (N)', fontsize=11, fontweight='bold', color='#0f172a', labelpad=8)
ax.set_title(r'Comportamento da Força de Atrito: $F_{at} \times F$', fontsize=13, fontweight='bold', color='#1e3a8a', pad=12)

# Marcações nos eixos
ax.set_yticks([0, F_cin, F_max])
ax.set_yticklabels(['0', r'$F_{at\_c}$', r'$F_{at\_d}$'], fontsize=11, fontweight='bold')
ax.set_xticks([0, F_max])
ax.set_xticklabels(['0', r'$F_{destaque}$'], fontsize=11, fontweight='bold')

ax.grid(True, linestyle='--', alpha=0.4)
ax.legend(loc='lower right', framealpha=0.95, fontsize=9)

plt.tight_layout()
plt.savefig(r'C:\Users\cassi\.gemini\antigravity\scratch\interalab\dinamica\figuras\fig_grafico_fat_x_f.png', dpi=300)
plt.close()

# ==============================================================================
# FIGURA 3: DIAGRAMA DE CORPO LIVRE (FORÇAS NO BLOCO)
# ==============================================================================
fig, ax = plt.subplots(figsize=(6.5, 3.6), dpi=300)
ax.set_xlim(-1, 9)
ax.set_ylim(-1, 6)
ax.axis('off')

# Solo horizontal
ax.fill_between([-1, 9], [-1, -1], [1.5, 1.5], color='#cbd5e1', alpha=0.5)
ax.plot([-1, 9], [1.5, 1.5], color='#334155', lw=2)

# Bloco
bx, by = 2.5, 1.5
bw, bh = 3.0, 2.2
ax.fill([bx, bx+bw, bx+bw, bx], [by, by, by+bh, by+bh], color='#e2e8f0', ec='#1e293b', lw=2)
ax.text(bx + bw/2, by + bh/2, r'$\mathbf{m}$' + '\n(Bloco)', fontsize=12, fontweight='bold', color='#1e293b', ha='center', va='center')

# Centro de massa
cx, cy = bx + bw/2, by + bh/2

# 1. Força Peso (P = m*g) para baixo
ax.annotate('', xy=(cx, cy - 2.5), xytext=(cx, cy),
            arrowprops=dict(facecolor='#0284c7', edgecolor='#0369a1', width=3, headwidth=8, headlength=8))
ax.text(cx + 0.15, cy - 2.3, r'$\vec{P} = m \cdot \vec{g}$', fontsize=11, fontweight='bold', color='#0369a1')

# 2. Força Normal (N) para cima
ax.annotate('', xy=(cx, cy + 2.5), xytext=(cx, cy),
            arrowprops=dict(facecolor='#16a34a', edgecolor='#15803d', width=3, headwidth=8, headlength=8))
ax.text(cx + 0.15, cy + 2.3, r'$\vec{N}$ (Normal)', fontsize=11, fontweight='bold', color='#15803d')

# 3. Força Aplicada (F) para a direita
ax.annotate('', xy=(cx + 3.2, cy), xytext=(cx + bw/2, cy),
            arrowprops=dict(facecolor='#2563eb', edgecolor='#1d4ed8', width=3.5, headwidth=9, headlength=9))
ax.text(cx + 3.3, cy + 0.1, r'$\vec{F}$ (Puxão)', fontsize=11, fontweight='bold', color='#1d4ed8')

# 4. Força de Atrito (Fat) para a esquerda (na base)
ax.annotate('', xy=(bx - 2.2, by), xytext=(bx, by),
            arrowprops=dict(facecolor='#dc2626', edgecolor='#b91c1c', width=3.5, headwidth=9, headlength=9))
ax.text(bx - 2.3, by + 0.25, r'$\vec{F}_{at}$ (Atrito)', fontsize=11, fontweight='bold', color='#b91c1c', ha='right')

# Relações de equilíbrio
ax.text(4.0, 5.4, r'Vertical: $N = P = m \cdot g$' + ' (Equilíbrio)', fontsize=11, fontweight='bold', color='#15803d', ha='center')

plt.tight_layout()
plt.savefig(r'C:\Users\cassi\.gemini\antigravity\scratch\interalab\dinamica\figuras\fig_diagrama_corpo_livre.png', dpi=300)
plt.close()

# ==============================================================================
# FIGURA 4: A FÍSICA DO CAMINHAR (AÇÃO E REAÇÃO + ATRITO PROPULSOR)
# ==============================================================================
fig, ax = plt.subplots(figsize=(6.5, 3.4), dpi=300)
ax.set_xlim(0, 10)
ax.set_ylim(0, 5)
ax.axis('off')

# Solo
ax.fill_between([0, 10], [0, 0], [1.5, 1.5], color='#cbd5e1', alpha=0.5)
ax.plot([0, 10], [1.5, 1.5], color='#334155', lw=2)

# Silhueta estilizada do calçado / pé
shoe_x = [3.0, 6.0, 6.2, 5.5, 4.8, 3.5, 2.8, 2.8]
shoe_y = [1.5, 1.5, 1.8, 2.8, 3.8, 3.8, 2.8, 1.8]
ax.fill(shoe_x, shoe_y, color='#3b82f6', ec='#1d4ed8', lw=2, alpha=0.9)
ax.text(4.5, 2.2, 'Pé / Calçado', fontsize=10.5, fontweight='bold', color='#ffffff', ha='center')

# Seta do pé empurrando o chão para trás (Ação)
ax.annotate('', xy=(1.5, 1.5), xytext=(3.5, 1.5),
            arrowprops=dict(facecolor='#f97316', edgecolor='#c2410c', width=3.5, headwidth=9, headlength=9))
ax.text(1.4, 0.9, r'$\vec{F}_{\text{pé no chão}}$' + '\n(Empurra p/ trás)', fontsize=9.5, fontweight='bold', color='#c2410c', ha='center')

# Seta do chão empurrando o pé para frente (Reação / Força de Atrito Estático)
ax.annotate('', xy=(7.8, 1.5), xytext=(5.5, 1.5),
            arrowprops=dict(facecolor='#16a34a', edgecolor='#15803d', width=4, headwidth=10, headlength=10))
ax.text(8.0, 1.8, r'$\vec{F}_{at}$' + ' (Atrito estático)\n' + r'$\mathbf{PROPULSÃO}$' + '\n(Empurra p/ frente!)', 
        fontsize=10, fontweight='bold', color='#15803d', va='center')

# Indicação do sentido de movimento da pessoa
ax.annotate('', xy=(7.5, 4.2), xytext=(4.0, 4.2),
            arrowprops=dict(facecolor='#0f172a', edgecolor='#0f172a', width=2, headwidth=7, headlength=7))
ax.text(5.75, 4.5, 'Sentido da Caminhada do Estudante ' + r'$\rightarrow$', fontsize=10.5, fontweight='bold', color='#0f172a', ha='center')

plt.tight_layout()
plt.savefig(r'C:\Users\cassi\.gemini\antigravity\scratch\interalab\dinamica\figuras\fig_caminhada.png', dpi=300)
plt.close()

print("Figuras geradas com sucesso!")
