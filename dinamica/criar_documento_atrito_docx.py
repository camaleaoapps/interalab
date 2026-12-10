import os
import docx
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import parse_xml, OxmlElement
from docx.oxml.ns import nsdecls, qn

def set_cell_background(cell, hex_color):
    """Define a cor de fundo de uma célula de tabela."""
    shading_xml = f'<w:shd {nsdecls("w")} w:fill="{hex_color}"/>'
    cell._tc.get_or_add_tcPr().append(parse_xml(shading_xml))

def set_cell_margins(cell, top=140, bottom=140, left=200, right=200):
    """Define as margens internas (padding) de uma célula em dxa (1 pt = 20 dxa)."""
    tcPr = cell._tc.get_or_add_tcPr()
    tcMar = OxmlElement('w:tcMar')
    for m, val in [('w:top', top), ('w:bottom', bottom), ('w:left', left), ('w:right', right)]:
        node = OxmlElement(m)
        node.set(qn('w:w'), str(val))
        node.set(qn('w:type'), 'dxa')
        tcMar.append(node)
    tcPr.append(tcMar)

def set_callout_box(cell, border_color="1E3A8A", bg_color="EFF6FF"):
    """Cria uma caixa de destaque com barra lateral esquerda colorida."""
    set_cell_background(cell, bg_color)
    set_cell_margins(cell, top=160, bottom=160, left=240, right=200)
    tcPr = cell._tc.get_or_add_tcPr()
    borders_xml = f'''
    <w:tcBorders {nsdecls("w")}>
        <w:top w:val="none"/>
        <w:left w:val="single" w:sz="36" w:space="0" w:color="{border_color}"/>
        <w:bottom w:val="none"/>
        <w:right w:val="none"/>
    </w:tcBorders>
    '''
    tcPr.append(parse_xml(borders_xml))

def add_header_table(doc):
    """Cria um cabeçalho escolar oficial com campos para preenchimento."""
    tbl = doc.add_table(rows=3, cols=2)
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    tbl.autofit = False

    # Larguras das colunas: 4.5 in e 2.5 in
    col_widths = [Inches(4.6), Inches(2.4)]
    for row in tbl.rows:
        for i, w in enumerate(col_widths):
            row.cells[i].width = w

    # Célula 0,0: Escola e Disciplina
    c00 = tbl.cell(0, 0)
    set_cell_margins(c00, top=100, bottom=100, left=150, right=150)
    set_cell_background(c00, "F8FAFC")
    p = c00.paragraphs[0]
    p.paragraph_format.space_after = Pt(2)
    r1 = p.add_run("INSTITUIÇÃO DE ENSINO: _____________________________________\n")
    r1.font.bold = True
    r1.font.size = Pt(9.5)
    r1.font.color.rgb = RGBColor(0x0F, 0x17, 0x2A)
    r2 = p.add_run("DISCIPLINA: Física Geral • Dinâmica Newtoniana")
    r2.font.size = Pt(9)
    r2.font.color.rgb = RGBColor(0x47, 0x55, 0x69)

    # Célula 0,1: Data e Turma
    c01 = tbl.cell(0, 1)
    set_cell_margins(c01, top=100, bottom=100, left=150, right=150)
    set_cell_background(c01, "F8FAFC")
    p = c01.paragraphs[0]
    p.paragraph_format.space_after = Pt(2)
    r = p.add_run("DATA: ____/____/________\nTURMA: _______________")
    r.font.bold = True
    r.font.size = Pt(9.5)
    r.font.color.rgb = RGBColor(0x0F, 0x17, 0x2A)

    # Célula 1,0 e 1,1 mescladas para o Aluno
    c10 = tbl.cell(1, 0)
    c11 = tbl.cell(1, 1)
    c10.merge(c11)
    set_cell_margins(c10, top=100, bottom=100, left=150, right=150)
    set_cell_background(c10, "F1F5F9")
    p = c10.paragraphs[0]
    p.paragraph_format.space_after = Pt(2)
    r = p.add_run("ESTUDANTE: __________________________________________________________________________________")
    r.font.bold = True
    r.font.size = Pt(10)
    r.font.color.rgb = RGBColor(0x0F, 0x17, 0x2A)

    # Célula 2,0 e 2,1 mescladas: Professor e Nota
    c20 = tbl.cell(2, 0)
    c21 = tbl.cell(2, 1)
    c20.merge(c21)
    set_cell_margins(c20, top=100, bottom=100, left=150, right=150)
    set_cell_background(c20, "F8FAFC")
    p = c20.paragraphs[0]
    p.paragraph_format.space_after = Pt(2)
    r = p.add_run("PROFESSOR(A): ________________________________________           NOTA / CONCEITO: [                  ]")
    r.font.size = Pt(9.5)
    r.font.color.rgb = RGBColor(0x33, 0x41, 0x55)

    # Bordas sutis da tabela
    for row in tbl.rows:
        for cell in row.cells:
            tcPr = cell._tc.get_or_add_tcPr()
            b_xml = f'''
            <w:tcBorders {nsdecls("w")}>
                <w:top w:val="single" w:sz="6" w:space="0" w:color="CBD5E1"/>
                <w:left w:val="single" w:sz="6" w:space="0" w:color="CBD5E1"/>
                <w:bottom w:val="single" w:sz="6" w:space="0" w:color="CBD5E1"/>
                <w:right w:val="single" w:sz="6" w:space="0" w:color="CBD5E1"/>
            </w:tcBorders>
            '''
            tcPr.append(parse_xml(b_xml))

    doc.add_paragraph().paragraph_format.space_after = Pt(8)

def main():
    doc = Document()

    # Configuração de Margens da Página (A4 com 2 cm de margem)
    sections = doc.sections
    for section in sections:
        section.page_width = Inches(8.27)   # A4 Width
        section.page_height = Inches(11.69) # A4 Height
        section.top_margin = Inches(0.75)
        section.bottom_margin = Inches(0.75)
        section.left_margin = Inches(0.75)
        section.right_margin = Inches(0.75)

    # Cores do Guia de Estilo InteraLab
    NAVY = RGBColor(0x1E, 0x3A, 0x8A)      # #1e3a8a
    BLUE = RGBColor(0x02, 0x84, 0xC7)      # #0284c7
    SLATE = RGBColor(0x1E, 0x29, 0x3B)     # #1e293b
    GRAY = RGBColor(0x64, 0x74, 0x8B)      # #64748b
    GREEN = RGBColor(0x15, 0x80, 0x3D)     # #15803d
    RED = RGBColor(0xB9, 0x1C, 0x1C)       # #b91c1c

    # 1. CABEÇALHO ESCOLAR
    add_header_table(doc)

    # 2. TÍTULO DO DOCUMENTO
    p_title = doc.add_paragraph()
    p_title.paragraph_format.space_before = Pt(4)
    p_title.paragraph_format.space_after = Pt(2)
    p_title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r_title = p_title.add_run("MÓDULO 6: FORÇAS DE ATRITO\n(ESTÁTICO E CINÉTICO)")
    r_title.font.name = "Arial"
    r_title.font.size = Pt(17)
    r_title.font.bold = True
    r_title.font.color.rgb = NAVY

    p_sub = doc.add_paragraph()
    p_sub.paragraph_format.space_after = Pt(14)
    p_sub.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r_sub = p_sub.add_run("Guia Teórico Completo, Aplicações Tecnológicas e Lista de Exercícios de Fixação")
    r_sub.font.name = "Arial"
    r_sub.font.size = Pt(10)
    r_sub.font.italic = True
    r_sub.font.color.rgb = GRAY

    # LINHA HORIZONTAL SEPARADORA
    p_line = doc.add_paragraph()
    p_line.paragraph_format.space_after = Pt(12)
    p_line_border = parse_xml(f'<w:pBdr {nsdecls("w")}><w:bottom w:val="single" w:sz="18" w:space="1" w:color="0284C7"/></w:pBdr>')
    p_line._p.get_or_add_pPr().append(p_line_border)

    # ==========================================================================
    # SEÇÃO 1: INTRODUÇÃO E ORIGEM DO ATRITO
    # ==========================================================================
    p_s1 = doc.add_paragraph()
    p_s1.paragraph_format.space_before = Pt(12)
    p_s1.paragraph_format.space_after = Pt(6)
    r = p_s1.add_run("1. O Papel Dual e a Origem Microscópica do Atrito")
    r.font.name = "Arial"
    r.font.size = Pt(13)
    r.font.bold = True
    r.font.color.rgb = NAVY

    p = doc.add_paragraph()
    p.paragraph_format.line_spacing = 1.15
    p.paragraph_format.space_after = Pt(6)
    r = p.add_run(
        "O atrito é um fenômeno de enorme importância em nossa vida diária. Se, por um lado, ele apresenta um caráter útil, "
        "por outro, revela um caráter indesejável:"
    )
    r.font.size = Pt(10)
    r.font.color.rgb = SLATE

    # Bullet points útil / indesejável
    p = doc.add_paragraph(style='List Bullet')
    p.paragraph_format.line_spacing = 1.15
    p.paragraph_format.space_after = Pt(3)
    r1 = p.add_run("Caráter Útil: ")
    r1.font.bold = True
    r1.font.color.rgb = GREEN
    r2 = p.add_run(
        "Sem o atrito, seria impossível caminhar sobre o solo, frear um veículo no asfalto ou segurar um copo com as mãos. "
        "Um lápis não conseguiria escrever no papel, pregos e parafusos não se fixariam na madeira e as cordas de um violino "
        "não emitiriam som ao serem friccionadas pelo arco."
    )
    r2.font.size = Pt(9.5)
    r2.font.color.rgb = SLATE

    p = doc.add_paragraph(style='List Bullet')
    p.paragraph_format.line_spacing = 1.15
    p.paragraph_format.space_after = Pt(8)
    r1 = p.add_run("Caráter Indesejável: ")
    r1.font.bold = True
    r1.font.color.rgb = RED
    r2 = p.add_run(
        "O atrito atua como um agente dissipador de energia nobre, convertendo energia cinética em energia térmica (calor) e "
        "provocando o desgaste mecânico e superaquecimento de engrenagens, mancais, rolamentos e pistões de motores."
    )
    r2.font.size = Pt(9.5)
    r2.font.color.rgb = SLATE

    # Explicação da Origem Microscópica
    p = doc.add_paragraph()
    p.paragraph_format.line_spacing = 1.15
    p.paragraph_format.space_after = Pt(8)
    r = p.add_run(
        "Origem Microscópica: Uma superfície sólida, por mais polida que pareça a olho nu, sempre apresenta irregularidades "
        "(rugosidades e reentrâncias microscópicas). Quando dois corpos são comprimidos mutuamente, as cristas dessas saliências se tocam "
        "e geram intensas forças de atração eletromagnética entre os átomos vizinhos (verdadeiras microadesões ou microssoldas a frio)."
    )
    r.font.size = Pt(10)
    r.font.color.rgb = SLATE

    # Imagem 1: Origem microscópica
    fig1_path = r'C:\Users\cassi\.gemini\antigravity\scratch\interalab\dinamica\figuras\fig_origem_atrito.png'
    if os.path.exists(fig1_path):
        p_img = doc.add_paragraph()
        p_img.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_img.paragraph_format.space_before = Pt(4)
        p_img.paragraph_format.space_after = Pt(2)
        doc.add_picture(fig1_path, width=Inches(5.5))
        p_cap = doc.add_paragraph()
        p_cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_cap.paragraph_format.space_after = Pt(10)
        r_cap = p_cap.add_run("Figura 1: Representação microscópica do contato entre superfícies sólidas e microadesões eletromagnéticas.")
        r_cap.font.size = Pt(8.5)
        r_cap.font.italic = True
        r_cap.font.color.rgb = GRAY

    # Caixa de Destaque: Regra de Ouro do Sentido do Atrito
    tbl_box = doc.add_table(rows=1, cols=1)
    tbl_box.alignment = WD_TABLE_ALIGNMENT.CENTER
    c = tbl_box.cell(0, 0)
    c.width = Inches(7.0)
    set_callout_box(c, border_color="0284C7", bg_color="F0F9FF")
    p_box = c.paragraphs[0]
    p_box.paragraph_format.space_after = Pt(2)
    r = p_box.add_run("★ REGRA DE OURO DO SENTIDO DO ATRITO:\n")
    r.font.bold = True
    r.font.size = Pt(10)
    r.font.color.rgb = BLUE
    r = p_box.add_run(
        "A força de atrito sempre atua paralelamente às superfícies em contato e possui sentido contrário ao escorregamento "
        "relativo (ou à tendência de escorregamento) entre os corpos."
    )
    r.font.size = Pt(9.5)
    r.font.color.rgb = SLATE

    doc.add_paragraph().paragraph_format.space_after = Pt(6)

    # ==========================================================================
    # SEÇÃO 2: ATRITO ESTÁTICO E FORÇA DE DESTAQUE
    # ==========================================================================
    p_s2 = doc.add_paragraph()
    p_s2.paragraph_format.space_before = Pt(10)
    p_s2.paragraph_format.space_after = Pt(6)
    r = p_s2.add_run("2. O Atrito Estático e a Força de Destacamento")
    r.font.name = "Arial"
    r.font.size = Pt(13)
    r.font.bold = True
    r.font.color.rgb = NAVY

    p = doc.add_paragraph()
    p.paragraph_format.line_spacing = 1.15
    p.paragraph_format.space_after = Pt(6)
    r = p.add_run(
        "Considere um bloco em repouso sobre uma mesa horizontal. Se nenhuma força horizontal for aplicada a ele (F = 0), "
        "o atrito é rigorosamente nulo (Fat = 0). O atrito estático é uma força de ajuste mútuo: ele só existe quando há uma "
        "solicitação externa tentando provocar o escorregamento!"
    )
    r.font.size = Pt(10)
    r.font.color.rgb = SLATE

    p = doc.add_paragraph()
    p.paragraph_format.line_spacing = 1.15
    p.paragraph_format.space_after = Pt(6)
    r = p.add_run(
        "Se aplicarmos uma força externa horizontal F = 10 N e o bloco permanecer parado, a mesa responde instantaneamente com "
        "uma força de atrito estático Fat_e = 10 N em sentido contrário. Se aumentarmos a força para 25 N e o bloco continuar em repouso, "
        "o atrito estático sobe para exatamente 25 N."
    )
    r.font.size = Pt(10)
    r.font.color.rgb = SLATE

    # Destaque de repouso
    p_dest = doc.add_paragraph()
    p_dest.paragraph_format.space_after = Pt(8)
    p_dest.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p_dest.add_run("Enquanto o corpo permanecer em repouso:   F_at_e = F_aplicada   (Equilíbrio estático)")
    r.font.bold = True
    r.font.size = Pt(10.5)
    r.font.color.rgb = NAVY

    # Caixa de Fórmula: Destaque
    tbl_d = doc.add_table(rows=1, cols=1)
    tbl_d.alignment = WD_TABLE_ALIGNMENT.CENTER
    c = tbl_d.cell(0, 0)
    c.width = Inches(7.0)
    set_callout_box(c, border_color="2563EB", bg_color="EFF6FF")
    p = c.paragraphs[0]
    p.paragraph_format.space_after = Pt(2)
    r = p.add_run("FÓRMULA DO ATRITO ESTÁTICO MÁXIMO (FORÇA DE DESTACAMENTO):\n")
    r.font.bold = True
    r.font.size = Pt(10)
    r.font.color.rgb = NAVY

    p_eq = c.add_paragraph()
    p_eq.paragraph_format.space_after = Pt(4)
    p_eq.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r_eq = p_eq.add_run("F_at_d = μ_e · N")
    r_eq.font.bold = True
    r_eq.font.size = Pt(13)
    r_eq.font.color.rgb = RGBColor(0x1D, 0x4E, 0xD8)

    p_exp = c.add_paragraph()
    p_exp.paragraph_format.line_spacing = 1.15
    p_exp.paragraph_format.space_after = Pt(0)
    r = p_exp.add_run(
        "• F_at_d: Força de atrito estático máxima (destacamento), em Newtons (N);\n"
        "• μ_e: Coeficiente de atrito estático (número adimensional, depende da natureza dos materiais e rugosidade);\n"
        "• N: Força normal de compressão mútua entre as superfícies (em solo plano e sem outras forças verticais, N = P = m · g)."
    )
    r.font.size = Pt(9)
    r.font.color.rgb = SLATE

    doc.add_paragraph().paragraph_format.space_after = Pt(6)

    # ==========================================================================
    # SEÇÃO 3: ATRITO CINÉTICO OU DINÂMICO
    # ==========================================================================
    p_s3 = doc.add_paragraph()
    p_s3.paragraph_format.space_before = Pt(10)
    p_s3.paragraph_format.space_after = Pt(6)
    r = p_s3.add_run("3. O Atrito Cinético (ou Dinâmico) e o Gráfico F_at × F")
    r.font.name = "Arial"
    r.font.size = Pt(13)
    r.font.bold = True
    r.font.color.rgb = NAVY

    p = doc.add_paragraph()
    p.paragraph_format.line_spacing = 1.15
    p.paragraph_format.space_after = Pt(6)
    r = p.add_run(
        "Se a força aplicada superar ligeiramente o valor limite de destacamento (F > F_at_d), as microadesões se rompem e o corpo "
        "entra em movimento de escorregamento relativo. Uma vez em movimento, a força de atrito passa a ser denominada "
        "Atrito Cinético (ou Dinâmico) e permanece praticamente constante:"
    )
    r.font.size = Pt(10)
    r.font.color.rgb = SLATE

    # Caixa de Fórmula: Cinético
    tbl_c = doc.add_table(rows=1, cols=1)
    tbl_c.alignment = WD_TABLE_ALIGNMENT.CENTER
    c = tbl_c.cell(0, 0)
    c.width = Inches(7.0)
    set_callout_box(c, border_color="059669", bg_color="ECFDF5")
    p = c.paragraphs[0]
    p.paragraph_format.space_after = Pt(2)
    r = p.add_run("FÓRMULA DO ATRITO CINÉTICO (OU DINÂMICO):\n")
    r.font.bold = True
    r.font.size = Pt(10)
    r.font.color.rgb = GREEN

    p_eq = c.add_paragraph()
    p_eq.paragraph_format.space_after = Pt(4)
    p_eq.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r_eq = p_eq.add_run("F_at_c = μ_c · N")
    r_eq.font.bold = True
    r_eq.font.size = Pt(13)
    r_eq.font.color.rgb = GREEN

    p_exp = c.add_paragraph()
    p_exp.paragraph_format.line_spacing = 1.15
    p_exp.paragraph_format.space_after = Pt(0)
    r = p_exp.add_run(
        "Onde μ_c é o coeficiente de atrito cinético. Na natureza, para o mesmo par de materiais, sempre se observa que:\n"
    )
    r.font.size = Pt(9)
    r.font.color.rgb = SLATE
    r_ineq = p_exp.add_run("                                                  μ_c < μ_e    e consequentemente    F_at_c < F_at_d\n")
    r_ineq.font.bold = True
    r_ineq.font.size = Pt(10.5)
    r_ineq.font.color.rgb = RED
    r_just = p_exp.add_run(
        "Por que μ_c < μ_e? Como as superfícies estão deslizando uma sobre a outra com certa velocidade, as rugosidades microscópicas "
        "não têm tempo suficiente para se acomodar e estabelecer tantas microadesões quanto estabeleciam no repouso."
    )
    r_just.font.size = Pt(9)
    r_just.font.color.rgb = SLATE

    # Imagem 2: Gráfico Fat x F
    fig2_path = r'C:\Users\cassi\.gemini\antigravity\scratch\interalab\dinamica\figuras\fig_grafico_fat_x_f.png'
    if os.path.exists(fig2_path):
        p_img = doc.add_paragraph()
        p_img.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_img.paragraph_format.space_before = Pt(8)
        p_img.paragraph_format.space_after = Pt(2)
        doc.add_picture(fig2_path, width=Inches(5.4))
        p_cap = doc.add_paragraph()
        p_cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_cap.paragraph_format.space_after = Pt(10)
        r_cap = p_cap.add_run("Figura 2: Gráfico característico da Força de Atrito em função da Força Aplicada (Tópicos de Física Vol. 1).")
        r_cap.font.size = Pt(8.5)
        r_cap.font.italic = True
        r_cap.font.color.rgb = GRAY

    # ==========================================================================
    # SEÇÃO 4: TABELA COMPARATIVA DE COEFICIENTES DE ATRITO
    # ==========================================================================
    p_s4 = doc.add_paragraph()
    p_s4.paragraph_format.space_before = Pt(10)
    p_s4.paragraph_format.space_after = Pt(6)
    r = p_s4.add_run("4. Tabela de Coeficientes de Atrito de Materiais Típicos")
    r.font.name = "Arial"
    r.font.size = Pt(13)
    r.font.bold = True
    r.font.color.rgb = NAVY

    p = doc.add_paragraph()
    p.paragraph_format.line_spacing = 1.15
    p.paragraph_format.space_after = Pt(6)
    r = p.add_run(
        "Os coeficientes de atrito dependem da natureza das superfícies em contato, do grau de polimento e da presença de lubrificantes. "
        "A tabela abaixo reúne valores médios experimentais frequentemente utilizados em problemas de vestibulares e do ENEM:"
    )
    r.font.size = Pt(9.5)
    r.font.color.rgb = SLATE

    tbl_coef = doc.add_table(rows=7, cols=4)
    tbl_coef.alignment = WD_TABLE_ALIGNMENT.CENTER
    tbl_coef.autofit = False

    headers = ["Par de Superfícies em Contato", "Estado / Condição", "Atrito Estático (μ_e)", "Atrito Cinético (μ_c)"]
    col_w = [Inches(2.8), Inches(1.8), Inches(1.2), Inches(1.2)]

    # Cabeçalho da tabela
    for i, h in enumerate(headers):
        cell = tbl_coef.cell(0, i)
        cell.width = col_w[i]
        set_cell_background(cell, "1E3A8A")
        set_cell_margins(cell, top=120, bottom=120, left=140, right=140)
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        r = p.add_run(h)
        r.font.bold = True
        r.font.size = Pt(9)
        r.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)

    data = [
        ("Pneu de Borracha sobre Asfalto", "Seco e limpo", "0,80 a 0,90", "0,60 a 0,70"),
        ("Pneu de Borracha sobre Asfalto", "Molhado (chuva)", "0,40 a 0,50", "0,30 a 0,35"),
        ("Madeira sobre Concreto", "Seco", "0,50", "0,40"),
        ("Madeira sobre Madeira", "Superfícies limpas", "0,40", "0,30"),
        ("Lâmina de Aço sobre Gelo", "Pista de patinação (0 °C)", "0,10", "0,03 a 0,05"),
        ("Articulações Ósseas Humanas", "Com líquido sinovial (bio)", "0,010", "0,003")
    ]

    for r_idx, row_data in enumerate(data, start=1):
        bg = "F8FAFC" if r_idx % 2 == 1 else "FFFFFF"
        for c_idx, val in enumerate(row_data):
            cell = tbl_coef.cell(r_idx, c_idx)
            cell.width = col_w[c_idx]
            set_cell_background(cell, bg)
            set_cell_margins(cell, top=80, bottom=80, left=120, right=120)
            p = cell.paragraphs[0]
            if c_idx in [2, 3]:
                p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            else:
                p.alignment = WD_ALIGN_PARAGRAPH.LEFT
            r = p.add_run(val)
            r.font.size = Pt(8.5)
            r.font.color.rgb = SLATE

    # Bordas sutis
    for row in tbl_coef.rows:
        for cell in row.cells:
            tcPr = cell._tc.get_or_add_tcPr()
            b_xml = f'''
            <w:tcBorders {nsdecls("w")}>
                <w:top w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>
                <w:left w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>
                <w:bottom w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>
                <w:right w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>
            </w:tcBorders>
            '''
            tcPr.append(parse_xml(b_xml))

    doc.add_paragraph().paragraph_format.space_after = Pt(8)

    # ==========================================================================
    # SEÇÃO 5: APLICAÇÕES PRÁTICAS E COTIDIANAS
    # ==========================================================================
    p_s5 = doc.add_paragraph()
    p_s5.paragraph_format.space_before = Pt(10)
    p_s5.paragraph_format.space_after = Pt(6)
    r = p_s5.add_run("5. Aplicações Práticas e Fenômenos do Cotidiano")
    r.font.name = "Arial"
    r.font.size = Pt(13)
    r.font.bold = True
    r.font.color.rgb = NAVY

    # Aplicação 1: Freios ABS
    p = doc.add_paragraph()
    p.paragraph_format.line_spacing = 1.15
    p.paragraph_format.space_after = Pt(4)
    r = p.add_run("A) Por que os Freios ABS Salvam Vidas na Frenagem?\n")
    r.font.bold = True
    r.font.size = Pt(10.5)
    r.font.color.rgb = RED
    r_body = p.add_run(
        "Em veículos sem sistema ABS, uma pisada brusca no pedal do freio trava completamente as rodas. Quando a roda trava, "
        "o pneu derrapa (escorrega) no asfalto, entrando em regime de ATRITO CINÉTICO. Como F_at_c < F_at_d, a força que desacelera "
        "o carro é significativamente MENOR, fazendo com que o veículo precise de muitos metros adicionais para parar, além de perder "
        "totalmente o controle direcional do volante. O sistema ABS (Anti-lock Braking System) monitora a rotação das rodas e modula a "
        "pressão do fluido dezenas de vezes por segundo, impedindo o travamento e mantendo a borracha sempre no limiar do escorregamento "
        "(operando no pico de ATRITO ESTÁTICO MÁXIMO). O resultado é uma frenagem muito mais curta, eficiente e estável."
    )
    r_body.font.size = Pt(9.5)
    r_body.font.color.rgb = SLATE

    # Aplicação 2: A Física do Caminhar
    p = doc.add_paragraph()
    p.paragraph_format.line_spacing = 1.15
    p.paragraph_format.space_after = Pt(4)
    r = p.add_run("B) Como Nós Caminhamos? O Atrito que nos Empurra para Frente!\n")
    r.font.bold = True
    r.font.size = Pt(10.5)
    r.font.color.rgb = BLUE
    r_body = p.add_run(
        "Uma pegadinha clássica de provas é perguntar se o atrito ao caminhar aponta para a frente ou para trás. Ao dar um passo, "
        "a sola do nosso calçado EMPURRA O CHÃO PARA TRÁS (ação). Pela Terceira Lei de Newton (Ação e Reação), o chão reage "
        "instantaneamente EMPURRANDO O NOSSO PÉ PARA A FRENTE (reação)! É precisamente essa força de atrito estático que atua como "
        "força propulsora e nos projeta para a frente. Em uma pista de gelo perfeitamente lisa (sem atrito), o pé escorrega para trás "
        "e a pessoa não consegue sair do lugar."
    )
    r_body.font.size = Pt(9.5)
    r_body.font.color.rgb = SLATE

    # Imagem 4: Caminhada
    fig4_path = r'C:\Users\cassi\.gemini\antigravity\scratch\interalab\dinamica\figuras\fig_caminhada.png'
    if os.path.exists(fig4_path):
        p_img = doc.add_paragraph()
        p_img.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_img.paragraph_format.space_before = Pt(4)
        p_img.paragraph_format.space_after = Pt(2)
        doc.add_picture(fig4_path, width=Inches(4.6))
        p_cap = doc.add_paragraph()
        p_cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_cap.paragraph_format.space_after = Pt(8)
        r_cap = p_cap.add_run("Figura 3: Terceira Lei de Newton na caminhada: o atrito estático atua como força propulsora para a frente.")
        r_cap.font.size = Pt(8.5)
        r_cap.font.italic = True
        r_cap.font.color.rgb = GRAY

    # ==========================================================================
    # SEÇÃO 6: EXEMPLOS RESOLVIDOS PASSO A PASSO
    # ==========================================================================
    p_s6 = doc.add_paragraph()
    p_s6.paragraph_format.space_before = Pt(10)
    p_s6.paragraph_format.space_after = Pt(6)
    r = p_s6.add_run("6. Exemplos Resolvidos e Comentados")
    r.font.name = "Arial"
    r.font.size = Pt(13)
    r.font.bold = True
    r.font.color.rgb = NAVY

    # Exemplo 1
    tbl_ex1 = doc.add_table(rows=1, cols=1)
    tbl_ex1.alignment = WD_TABLE_ALIGNMENT.CENTER
    c = tbl_ex1.cell(0, 0)
    c.width = Inches(7.0)
    set_callout_box(c, border_color="0284C7", bg_color="F8FAFC")
    p = c.paragraphs[0]
    p.paragraph_format.space_after = Pt(2)
    r = p.add_run("EXEMPLO 1: Identificação do Estado do Bloco e Cálculo da Força de Atrito\n")
    r.font.bold = True
    r.font.size = Pt(10)
    r.font.color.rgb = NAVY

    p_enunc = c.add_paragraph()
    p_enunc.paragraph_format.line_spacing = 1.15
    p_enunc.paragraph_format.space_after = Pt(4)
    r = p_enunc.add_run(
        "Enunciado: Um bloco de madeira de massa m = 10 kg repousa sobre uma mesa plana e horizontal (adote g = 10 m/s²). "
        "Os coeficientes de atrito entre o bloco e a mesa são μ_e = 0,50 (estático) e μ_c = 0,40 (cinético). "
        "Uma pessoa aplica ao bloco uma força horizontal de F = 20 N. Determine:\n"
        "a) O bloco entrará em movimento?\n"
        "b) Qual é o módulo da força de atrito exercida pela mesa sobre o bloco nessa situação?"
    )
    r.font.size = Pt(9.5)
    r.font.color.rgb = SLATE

    p_sol = c.add_paragraph()
    p_sol.paragraph_format.line_spacing = 1.15
    p_sol.paragraph_format.space_after = Pt(0)
    r = p_sol.add_run("Resolução Passo a Passo:\n")
    r.font.bold = True
    r.font.size = Pt(9.5)
    r.font.color.rgb = GREEN

    r_sol = p_sol.add_run(
        "1° Passo: Calcular a força normal de compressão N:\n"
        "   No plano horizontal sem outras forças verticais: N = P = m · g = 10 · 10 = 100 N.\n\n"
        "2° Passo: Calcular o valor limite de destacamento (atrito estático máximo):\n"
        "   F_at_d = μ_e · N = 0,50 · 100 N = 50 N.\n"
        "   (Interpretação: o bloco só começará a se mover se for puxado com uma força estritamente superior a 50 N!)\n\n"
        "3° Passo: Comparar a força aplicada F com F_at_d:\n"
        "   A força aplicada é de F = 20 N. Como F < F_at_d (20 N < 50 N), o bloco NÃO entra em movimento (continua em repouso!).\n\n"
        "4° Passo: Determinar a força de atrito atuante:\n"
        "   Como o bloco permanece em repouso, o atrito é ESTÁTICO e ajusta-se exatamente ao valor da força aplicada:\n"
        "   F_at = F_aplicada = 20 N (para a esquerda, equilibrando a força de 20 N para a direita).\n\n"
        "Respostas: a) Não, o bloco permanece em repouso. b) A força de atrito vale 20 N."
    )
    r_sol.font.size = Pt(9)
    r_sol.font.color.rgb = SLATE

    doc.add_paragraph().paragraph_format.space_after = Pt(6)

    # Exemplo 2
    tbl_ex2 = doc.add_table(rows=1, cols=1)
    tbl_ex2.alignment = WD_TABLE_ALIGNMENT.CENTER
    c = tbl_ex2.cell(0, 0)
    c.width = Inches(7.0)
    set_callout_box(c, border_color="059669", bg_color="F8FAFC")
    p = c.paragraphs[0]
    p.paragraph_format.space_after = Pt(2)
    r = p.add_run("EXEMPLO 2: Bloco em Escorregamento (F > F_at_d) e Cálculo da Aceleração\n")
    r.font.bold = True
    r.font.size = Pt(10)
    r.font.color.rgb = GREEN

    p_enunc = c.add_paragraph()
    p_enunc.paragraph_format.line_spacing = 1.15
    p_enunc.paragraph_format.space_after = Pt(4)
    r = p_enunc.add_run(
        "Enunciado: Considere o mesmo bloco do Exemplo 1 (m = 10 kg, μ_e = 0,50, μ_c = 0,40, N = 100 N). "
        "Agora, a força horizontal aplicada é aumentada para F = 60 N. Determine:\n"
        "a) O bloco entrará em movimento?\n"
        "b) Qual será a intensidade da força de atrito atuante durante o deslocamento?\n"
        "c) Qual será a aceleração adquirida pelo bloco?"
    )
    r.font.size = Pt(9.5)
    r.font.color.rgb = SLATE

    p_sol = c.add_paragraph()
    p_sol.paragraph_format.line_spacing = 1.15
    p_sol.paragraph_format.space_after = Pt(0)
    r = p_sol.add_run("Resolução Passo a Passo:\n")
    r.font.bold = True
    r.font.size = Pt(9.5)
    r.font.color.rgb = GREEN

    r_sol = p_sol.add_run(
        "1° Passo: Comparar F com a força de destaque (F_at_d = 50 N):\n"
        "   Como F = 60 N > 50 N, o bloco vence o atrito estático e ENTRA EM MOVIMENTO de escorregamento!\n\n"
        "2° Passo: Uma vez em movimento, o atrito atuante passa a ser o CINÉTICO:\n"
        "   F_at_c = μ_c · N = 0,40 · 100 N = 40 N.\n\n"
        "3° Passo: Aplicar a Segunda Lei de Newton (F_res = m · a):\n"
        "   No eixo horizontal do movimento:\n"
        "   F_res = F - F_at_c = 60 N - 40 N = 20 N.\n"
        "   Como F_res = m · a:\n"
        "   20 = 10 · a   =>   a = 20 / 10 = 2,0 m/s².\n\n"
        "Respostas: a) Sim, o bloco escorrega acelerando. b) F_at = 40 N (cinético). c) a = 2,0 m/s²."
    )
    r_sol.font.size = Pt(9)
    r_sol.font.color.rgb = SLATE

    doc.add_paragraph().paragraph_format.space_after = Pt(8)

    # ==========================================================================
    # SEÇÃO 7: LISTA DE EXERCÍCIOS DE FIXAÇÃO E VESTIBULARES (PARA OS ESTUDANTES)
    # ==========================================================================
    # Quebra de página para a lista de exercícios começar bem organizada
    doc.add_page_break()

    p_s7 = doc.add_paragraph()
    p_s7.paragraph_format.space_before = Pt(8)
    p_s7.paragraph_format.space_after = Pt(4)
    r = p_s7.add_run("7. Lista de Exercícios Práticos para os Estudantes")
    r.font.name = "Arial"
    r.font.size = Pt(14)
    r.font.bold = True
    r.font.color.rgb = NAVY

    p_sub = doc.add_paragraph()
    p_sub.paragraph_format.space_after = Pt(12)
    r = p_sub.add_run(
        "Instruções: Leia atentamente os enunciados abaixo e desenvolva os cálculos e justificativas físicas nos espaços indicados. "
        "Considere a aceleração da gravidade g = 10 m/s² em todos os problemas."
    )
    r.font.size = Pt(9.5)
    r.font.italic = True
    r.font.color.rgb = GRAY

    exercicios = [
        {
            "num": "QUESTÃO 1 (Conceitual / Fenomenológica):",
            "enunc": "Por que precisamos aplicar uma força muscular consideravelmente maior para iniciar o deslocamento de um guarda-roupa pesado sobre o piso de um quarto do que para mantê-lo deslizando com velocidade constante? Justifique fisicamente com base na relação entre os coeficientes de atrito estático (μ_e) e cinético (μ_c) e na formação de microadesões atômicas.",
            "linhas": 5
        },
        {
            "num": "QUESTÃO 2 (Cálculo e Análise de Repouso):",
            "enunc": "Um caixote de massa m = 20 kg está apoiado sobre uma superfície plana e horizontal. O coeficiente de atrito estático entre o caixote e o solo é μ_e = 0,60 e o coeficiente cinético é μ_c = 0,45. Um trabalhador empurra o caixote com uma força horizontal F = 80 N. Pergunta-se:\n"
                     "a) Qual é o valor da força de atrito estático máxima (destaque)?\n"
                     "b) O caixote entrará em movimento sob a ação dessa força de 80 N?\n"
                     "c) Qual é a intensidade real da força de atrito que o solo exerce sobre o caixote?",
            "linhas": 6
        },
        {
            "num": "QUESTÃO 3 (Dinâmica com Aceleração):",
            "enunc": "No mesmo caixote da Questão 2 (m = 20 kg, μ_e = 0,60, μ_c = 0,45), o trabalhador chama um colega e juntos passam a exercer uma força horizontal de F = 150 N no mesmo sentido.\n"
                     "a) Prove matematicamente que o caixote entrará em movimento.\n"
                     "b) Calcule a intensidade da força de atrito durante o escorregamento.\n"
                     "c) Determine a aceleração constante adquirida pelo caixote.",
            "linhas": 6
        },
        {
            "num": "QUESTÃO 4 (Aplicação Tecnológica - Freios ABS no ENEM):",
            "enunc": "Um automóvel de massa m = 1200 kg trafega a 72 km/h (20 m/s) quando o motorista avista um obstáculo à frente e aciona os freios até a parada total. O coeficiente de atrito estático entre os pneus e o asfalto seco é μ_e = 0,80 e o cinético é μ_c = 0,60.\n"
                     "a) Se o carro possuir sistema ABS (as rodas não travam, atrito estático máximo), qual é o módulo da desaceleração e a distância percorrida até parar?\n"
                     "b) Se o carro NÃO possuir ABS e o motorista travar as rodas (derrapagem com atrito cinético), qual será a distância total de frenagem? Compare as duas situações.",
            "linhas": 7
        },
        {
            "num": "QUESTÃO 5 (Interpretação Gráfica F_at × F):",
            "enunc": "O gráfico ao lado mostra a força de atrito F_at em função da força horizontal F aplicada sobre um bloco de massa m = 5 kg sobre solo horizontal. O gráfico atinge um pico em F_at = 25 N e depois estabiliza em F_at = 20 N para F > 25 N.\n"
                     "a) Determine o coeficiente de atrito estático (μ_e) entre o bloco e a superfície.\n"
                     "b) Determine o coeficiente de atrito cinético (μ_c).\n"
                     "c) Se for aplicada uma força F = 15 N, qual será o valor do atrito atuante?",
            "linhas": 6
        },
        {
            "num": "QUESTÃO 6 (A Física do Caminhar - 3ª Lei de Newton):",
            "enunc": "Uma pessoa de 70 kg está em repouso sobre o chão e começa a caminhar em linha reta para a direita com uma aceleração de 1,5 m/s². Sabendo que a aceleração é provocada exclusivamente pela força de atrito estático entre a sola do calçado e o solo:\n"
                     "a) Qual é o módulo, a direção e o sentido da força de atrito exercida pelo chão sobre a pessoa?\n"
                     "b) Por que o chão não escorrega sob o pé da pessoa durante a caminhada normal?",
            "linhas": 5
        }
    ]

    for q in exercicios:
        p_q = doc.add_paragraph()
        p_q.paragraph_format.space_before = Pt(8)
        p_q.paragraph_format.space_after = Pt(2)
        r = p_q.add_run(q["num"] + " ")
        r.font.name = "Arial"
        r.font.bold = True
        r.font.size = Pt(10)
        r.font.color.rgb = NAVY

        p_e = doc.add_paragraph()
        p_e.paragraph_format.line_spacing = 1.15
        p_e.paragraph_format.space_after = Pt(4)
        r = p_e.add_run(q["enunc"])
        r.font.size = Pt(9.5)
        r.font.color.rgb = SLATE

        # Caixa pautada para resposta do aluno
        tbl_resp = doc.add_table(rows=1, cols=1)
        tbl_resp.alignment = WD_TABLE_ALIGNMENT.CENTER
        c_resp = tbl_resp.cell(0, 0)
        c_resp.width = Inches(7.0)
        set_cell_background(c_resp, "FAFAFA")
        set_cell_margins(c_resp, top=80, bottom=80, left=120, right=120)
        
        tcPr = c_resp._tc.get_or_add_tcPr()
        b_xml = f'''
        <w:tcBorders {nsdecls("w")}>
            <w:top w:val="dashed" w:sz="6" w:space="0" w:color="94A3B8"/>
            <w:left w:val="dashed" w:sz="6" w:space="0" w:color="94A3B8"/>
            <w:bottom w:val="dashed" w:sz="6" w:space="0" w:color="94A3B8"/>
            <w:right w:val="dashed" w:sz="6" w:space="0" w:color="94A3B8"/>
        </w:tcBorders>
        '''
        tcPr.append(parse_xml(b_xml))

        p_r = c_resp.paragraphs[0]
        p_r.paragraph_format.space_after = Pt(0)
        r_lab = p_r.add_run("Espaço para Resolução e Resposta:\n")
        r_lab.font.italic = True
        r_lab.font.size = Pt(8.5)
        r_lab.font.color.rgb = GRAY
        
        # Linhas pautadas vazias para o aluno escrever à mão
        for _ in range(q["linhas"]):
            p_line = c_resp.add_paragraph()
            p_line.paragraph_format.space_after = Pt(8)
            p_line.paragraph_format.space_before = Pt(8)
            r_dots = p_line.add_run("__________________________________________________________________________________________")
            r_dots.font.color.rgb = RGBColor(0xCB, 0xD5, 0xE1)
            r_dots.font.size = Pt(8)

        doc.add_paragraph().paragraph_format.space_after = Pt(4)

    # ==========================================================================
    # SEÇÃO 8: GABARITO COMENTADO (SEÇÃO DO PROFESSOR)
    # ==========================================================================
    doc.add_page_break()

    p_gab = doc.add_paragraph()
    p_gab.paragraph_format.space_before = Pt(8)
    p_gab.paragraph_format.space_after = Pt(4)
    r = p_gab.add_run("8. Gabarito e Resoluções Comentadas (Para o Professor)")
    r.font.name = "Arial"
    r.font.size = Pt(13)
    r.font.bold = True
    r.font.color.rgb = NAVY

    p_sub = doc.add_paragraph()
    p_sub.paragraph_format.space_after = Pt(10)
    r = p_sub.add_run("Respostas comentadas passo a passo com critérios de pontuação recomendados:")
    r.font.size = Pt(9.5)
    r.font.italic = True
    r.font.color.rgb = GRAY

    gabaritos = [
        ("Questão 1:", 
         "No repouso, as microrrugosidades estão em contato estático prolongado, estabelecendo um número elevado de microadesões atômicas "
         "que exigem superar a Força de Destacamento (F_at_d = μ_e · N). Quando o móvel entra em movimento, as saliências deslizam rapidamente "
         "sem tempo para se reencaixarem, operando no patamar de atrito cinético (F_at_c = μ_c · N). Como μ_c < μ_e, temos F_at_c < F_at_d, "
         "sendo muito mais pesado iniciar o movimento do que sustentá-lo."),

        ("Questão 2:",
         "a) Normal N = m · g = 20 · 10 = 200 N. F_at_d = μ_e · N = 0,60 · 200 N = 120 N.\n"
         "b) Não entra em movimento, pois a força aplicada F = 80 N é menor que a força de destaque de 120 N.\n"
         "c) Como permanece em repouso, o atrito é estático e equilibra exatamente a força aplicada: F_at = F = 80 N."),

        ("Questão 3:",
         "a) Com F = 150 N, temos F > F_at_d (150 N > 120 N). O caixote vence o atrito estático e entra em movimento.\n"
         "b) Em movimento, atua o atrito cinético: F_at_c = μ_c · N = 0,45 · 200 N = 90 N.\n"
         "c) Força resultante F_res = F - F_at_c = 150 N - 90 N = 60 N. Pela 2ª Lei de Newton: F_res = m · a => 60 = 20 · a => a = 3,0 m/s²."),

        ("Questão 4:",
         "Velocidade inicial v0 = 72 km/h = 20 m/s. Força Normal N = m · g = 1200 · 10 = 12000 N.\n"
         "a) Com ABS (Atrito Estático Máximo): F_at_max = μ_e · N = 0,80 · 12000 = 9600 N.\n"
         "   Desaceleração: a = F_at_max / m = 9600 / 1200 = 8,0 m/s².\n"
         "   Torricelli: v² = v0² - 2 · a · Δs => 0 = 20² - 2 · 8 · Δs => 16 · Δs = 400 => Δs_ABS = 25 metros.\n"
         "b) Sem ABS (Rodas travadas / Atrito Cinético): F_at_c = μ_c · N = 0,60 · 12000 = 7200 N.\n"
         "   Desaceleração: a = 7200 / 1200 = 6,0 m/s².\n"
         "   Torricelli: 0 = 20² - 2 · 6 · Δs => 12 · Δs = 400 => Δs_sem_ABS = 33,3 metros.\n"
         "   Conclusão: O ABS reduz a distância de parada em 8,3 metros (~25% a menos!), salvando vidas."),

        ("Questão 5:",
         "Normal N = m · g = 5 · 10 = 50 N.\n"
         "a) O pico corresponde a F_at_d = 25 N: μ_e = F_at_d / N = 25 / 50 = 0,50.\n"
         "b) O patamar constante corresponde a F_at_c = 20 N: μ_c = F_at_c / N = 20 / 50 = 0,40.\n"
         "c) Para F = 15 N, como F < F_at_d (15 N < 25 N), o bloco está em repouso e o atrito estático vale F_at = F = 15 N."),

        ("Questão 6:",
         "a) Módulo: F_at = m · a = 70 kg · 1,5 m/s² = 105 N. Direção: horizontal. Sentido: para a FRENTE (no mesmo sentido do movimento!).\n"
         "b) Não escorrega porque a força necessária (105 N) é inferior ao limite de atrito estático máximo entre o calçado e o piso (F_at_d = μ_e · N).")
    ]

    for q_tit, q_resp in gabaritos:
        p = doc.add_paragraph()
        p.paragraph_format.line_spacing = 1.15
        p.paragraph_format.space_before = Pt(4)
        p.paragraph_format.space_after = Pt(4)
        r_t = p.add_run(q_tit + " ")
        r_t.font.bold = True
        r_t.font.size = Pt(9.5)
        r_t.font.color.rgb = NAVY
        r_r = p.add_run(q_resp)
        r_r.font.size = Pt(9)
        r_r.font.color.rgb = SLATE

    # SALVAR ARQUIVO DOCX
    out_path = r'C:\Users\cassi\.gemini\antigravity\scratch\interalab\dinamica\Modulo_6_Forca_de_Atrito_InteraLab.docx'
    doc.save(out_path)
    print(f"Documento DOCX salvo com sucesso em: {out_path}")

if __name__ == '__main__':
    main()
