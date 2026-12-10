// js/avaliador_ia.js
// Agente Pedagógico de IA do InteraLab
// Avalia respostas conceituais de física na rubrica:
// - 🟢 DS: Desenvolvimento Satisfatório
// - 🟡 PD: Parcialmente Desenvolvido
// - 🔴 MD: Minimamente Desenvolvido

export const AvaliadorIA = {
    // Rubricas e critérios conceituais por módulo
    rubricas: {
        dinamica_mod1: {
            titulo: "Módulo 1: Introdução à Dinâmica e Força Resultante",
            questoes: {
                q1_d_m1_ans: {
                    enunciado: "No simulador do Cabo de Guerra, aplique 30N para a Direita (Força A) e 30N para a Esquerda (Força B). Qual é a Força Resultante? O que acontece com o bloco e qual Lei de Newton explica esse fenômeno?",
                    criterio_esperado: "Força Resultante = 0 N (nula); o bloco permanece em repouso/equilíbrio estático; explicado pela 1ª Lei de Newton (Princípio da Inércia / Equilíbrio).",
                    avaliar: function(texto) {
                        const t = (texto || "").toLowerCase();
                        if (t.trim().length < 5) {
                            return {
                                nivel: "MD",
                                badge: "🔴 Minimamente Desenvolvido",
                                parecer_professor: "Resposta em branco ou excessivamente curta sem demonstrar raciocínio físico.",
                                feedback_aluno: "Você precisa justificar sua resposta. Calcule a resultante das duas forças e cite a lei envolvida."
                            };
                        }

                        const citouZero = t.includes("0") || t.includes("zero") || t.includes("nula") || t.includes("nulo");
                        const citouParado = t.includes("parado") || t.includes("repouso") || t.includes("equilíbrio") || t.includes("equilibrio") || t.includes("não se move") || t.includes("nao se move") || t.includes("fica no centro");
                        const citouLei = t.includes("1") || t.includes("primeira") || t.includes("inércia") || t.includes("inercia") || t.includes("newton");

                        if (citouZero && citouParado && citouLei) {
                            return {
                                nivel: "DS",
                                badge: "🟢 Desenvolvimento Satisfatório",
                                parecer_professor: "Compreendeu plenamente a subtração de forças em sentidos opostos (Fr = 0 N) e relacionou corretamente com o estado de repouso pela 1ª Lei de Newton.",
                                feedback_aluno: "Excelente raciocínio! Como as duas forças têm a mesma intensidade mas sentidos opostos, elas se anulam (Fr = 0 N) e o corpo permanece em repouso por Inércia."
                            };
                        } else if (citouZero && (citouParado || citouLei)) {
                            return {
                                nivel: "PD",
                                badge: "🟡 Parcialmente Desenvolvido",
                                parecer_professor: "Calculou a força resultante como zero, mas deixou a justificativa da 1ª Lei incompleta ou não mencionou o estado de equilíbrio.",
                                feedback_aluno: "Muito bom! Você acertou que a resultante é zero. Lembre-se também de nomear explicitamente a 1ª Lei de Newton (Lei da Inércia) para fundamentar sua resposta."
                            };
                        } else {
                            return {
                                nivel: "MD",
                                badge: "🔴 Minimamente Desenvolvido",
                                parecer_professor: "Dificuldade em identificar que forças opostas se subtraem, ou não associou Fr = 0 N ao repouso.",
                                feedback_aluno: "Atenção: como as duas forças de 30 N puxam em sentidos contrários (uma para a direita e outra para a esquerda), elas se anulam. Força resultante é zero!"
                            };
                        }
                    }
                },
                q2_d_m1_ans: {
                    enunciado: "De acordo com a leitura, um dragster precisa de uma enorme força externa para atingir altas velocidades rapidamente. Por que um carro comum (com massa parecida) não consegue a mesma aceleração?",
                    criterio_esperado: "Pela 2ª Lei de Newton (a = F / m), com massas iguais, a aceleração é diretamente proporcional à força resultante aplicada pelo motor (o dragster gera força de empuxo/tração muito maior).",
                    avaliar: function(texto) {
                        const t = (texto || "").toLowerCase();
                        if (t.trim().length < 5) {
                            return {
                                nivel: "MD",
                                badge: "🔴 Minimamente Desenvolvido",
                                parecer_professor: "Resposta sem embasamento físico.",
                                feedback_aluno: "Procure relacionar a aceleração com a força do motor através da 2ª Lei de Newton."
                            };
                        }

                        const citouForcaMaior = t.includes("força") || t.includes("forca") || t.includes("potência") || t.includes("potencia") || t.includes("motor mais forte") || t.includes("motor muito mais forte") || t.includes("torque");
                        const citouSegundaLei = t.includes("2") || t.includes("segunda") || t.includes("f = m") || t.includes("f=m") || t.includes("a = f") || t.includes("proporcional");

                        if (citouForcaMaior && (citouSegundaLei || (t.includes("acelera") && t.includes("massa")))) {
                            return {
                                nivel: "DS",
                                badge: "🟢 Desenvolvimento Satisfatório",
                                parecer_professor: "Articulou corretamente o Princípio Fundamental da Dinâmica (a = F/m): para massas equivalentes, maior aceleração exige maior força motora.",
                                feedback_aluno: "Resposta perfeita! Pela 2ª Lei de Newton, com massas semelhantes, a aceleração depende exclusivamente da intensidade da força resultante."
                            };
                        } else if (citouForcaMaior || t.includes("motor")) {
                            return {
                                nivel: "PD",
                                badge: "🟡 Parcialmente Desenvolvido",
                                parecer_professor: "Percebeu empiricamente que o motor do dragster é mais forte, mas não formalizou a relação matemática entre Força e Aceleração (2ª Lei).",
                                feedback_aluno: "Você está no caminho certo ao falar da força do motor! Para enriquecer sua resposta, cite a 2ª Lei de Newton (a = F/m)."
                            };
                        } else {
                            return {
                                nivel: "MD",
                                badge: "🔴 Minimamente Desenvolvido",
                                parecer_professor: "Atribuiu a aceleração a fatores secundários (ex: gasolina, pneus, velocidade) sem citar a força resultante da Dinâmica.",
                                feedback_aluno: "Lembre-se do Princípio Fundamental da Dinâmica: para acelerar mais uma mesma massa, é obrigatório aplicar uma força muito maior."
                            };
                        }
                    }
                },
                q3_d_m1_ans: {
                    enunciado: "Um corpo em movimento retilíneo uniforme possui alguma força resultante agindo sobre ele? Explique.",
                    criterio_esperado: "Não. A força resultante é nula (Fr = 0 N). Se a velocidade é constante e em linha reta, a aceleração é zero (a = 0), logo Fr = m * 0 = 0 (1ª Lei de Newton / Inércia).",
                    avaliar: function(texto) {
                        const t = (texto || "").toLowerCase();
                        if (t.trim().length < 5) {
                            return {
                                nivel: "MD",
                                badge: "🔴 Minimamente Desenvolvido",
                                parecer_professor: "Resposta ausente ou vaga.",
                                feedback_aluno: "Explique o que acontece com a força resultante quando a velocidade não muda."
                            };
                        }

                        const citouNao = t.includes("não") || t.includes("nao") || t.includes("nula") || t.includes("zero") || t.includes("nenhuma");
                        const citouInerciaOuAcelZero = t.includes("inércia") || t.includes("inercia") || t.includes("aceleração é zero") || t.includes("aceleracao e zero") || t.includes("aceleração nula") || t.includes("velocidade constante") || t.includes("1ª lei") || t.includes("primeira lei");

                        if (citouNao && citouInerciaOuAcelZero) {
                            return {
                                nivel: "DS",
                                badge: "🟢 Desenvolvimento Satisfatório",
                                parecer_professor: "Superou a concepção espontânea aristotélica: compreendeu com clareza que manter o movimento retilíneo uniforme não exige força resultante (Fr = 0 N).",
                                feedback_aluno: "Excelente! No MRU a aceleração é zero, portanto a força resultante é nula (Fr = 0 N). O corpo continua se movendo por pura Inércia."
                            };
                        } else if (citouNao) {
                            return {
                                nivel: "PD",
                                badge: "🟡 Parcialmente Desenvolvido",
                                parecer_professor: "Acertou que a resultante é zero/não há força resultante, mas a justificativa conceitual ficou incompleta.",
                                feedback_aluno: "Você acertou que não há força resultante! Para completar, mencione que a aceleração é nula e que isso é garantido pela 1ª Lei de Newton (Inércia)."
                            };
                        } else {
                            return {
                                nivel: "MD",
                                badge: "🔴 Minimamente Desenvolvido",
                                parecer_professor: "Apresentou a concepção intuitiva errônea de que 'para se mover, é preciso ter força atuando'. Requer intervenção pedagógica.",
                                feedback_aluno: "Cuidado! Esse é um erro clássico: corpos em movimento retilíneo uniforme NÃO precisam de força para continuar se movendo. Pela 1ª Lei de Newton, a força resultante é ZERO."
                            };
                        }
                    }
                }
            }
        },
        dinamica_mod5: {
            titulo: "Módulo 5: Força Peso e Força Normal",
            questoes: {
                q1_d_m5_ans: {
                    enunciado: "Considere uma pessoa com massa de 70 kg na Terra (g ≈ 9,8 m/s²) e na Lua (g ≈ 1,6 m/s²). Explique por que a massa dessa pessoa é exatamente a mesma em ambos os corpos celestes, mas o peso é significativamente diferente. Apresente os cálculos do peso na Terra e na Lua.",
                    criterio_esperado: "Massa é grandeza escalar/quantidade de matéria e inércia do corpo (constante, 70 kg); Peso é força de atração gravitacional (P = m · g) dependente de g local. Terra: P = 70 · 9,8 = 686 N; Lua: P = 70 · 1,6 = 112 N.",
                    avaliar: function(texto) {
                        const t = (texto || "").toLowerCase();
                        if (t.trim().length < 5) {
                            return {
                                nivel: "MD",
                                badge: "🔴 Minimamente Desenvolvido",
                                parecer_professor: "Resposta em branco ou muito curta.",
                                feedback_aluno: "Explique a diferença entre massa e peso e apresente os cálculos solicitados."
                            };
                        }

                        const citouEscalarOuConstante = t.includes("massa não") || t.includes("massa nao") || t.includes("invariável") || t.includes("invariavel") || t.includes("escalar") || t.includes("mesma massa") || t.includes("não muda") || t.includes("nao muda") || t.includes("matéria") || t.includes("materia") || t.includes("inércia") || t.includes("inercia") || t.includes("propriedade do corpo");
                        const citouGravidade = t.includes("gravidade") || t.includes("atração") || t.includes("atracao") || t.includes("g da lua") || t.includes("aceleração") || t.includes("aceleracao") || t.includes("p = m") || t.includes("peso é uma força") || t.includes("peso e uma forca");
                        const citouCalculos = (t.includes("686") || t.includes("70 * 9") || t.includes("70 x 9") || t.includes("70.9")) && (t.includes("112") || t.includes("70 * 1") || t.includes("70 x 1") || t.includes("70.1"));

                        if (citouEscalarOuConstante && citouGravidade && citouCalculos) {
                            return {
                                nivel: "DS",
                                badge: "🟢 Desenvolvimento Satisfatório",
                                parecer_professor: "Diferenciou perfeitamente massa (escalar/invariante) de peso (força vetorial P = m · g) e efetuou os cálculos corretos (686 N e 112 N).",
                                feedback_aluno: "Excelente resposta! Você distinguiu com precisão a massa (invariável) da força peso (que depende da gravidade do local) e acertou os cálculos na Terra (686 N) e na Lua (112 N)."
                            };
                        } else if (citouEscalarOuConstante || citouGravidade || citouCalculos) {
                            return {
                                nivel: "PD",
                                badge: "🟡 Parcialmente Desenvolvido",
                                parecer_professor: "Compreendeu a diferença prática entre massa e peso, mas os cálculos numéricos ou a formalização física ficaram incompletos.",
                                feedback_aluno: "Muito bom raciocínio! Para obter a nota máxima, lembre-se de mostrar os cálculos explícitos: Terra (70 kg · 9,8 m/s² = 686 N) e Lua (70 kg · 1,6 m/s² = 112 N)."
                            };
                        } else {
                            return {
                                nivel: "MD",
                                badge: "🔴 Minimamente Desenvolvido",
                                parecer_professor: "Confusão conceitual entre massa e peso, ou resposta vaga sem fundamentação.",
                                feedback_aluno: "Atenção: massa é a quantidade de matéria (não muda nunca, 70 kg em qualquer lugar). O peso é uma força gravitacional calculada por P = m · g."
                            };
                        }
                    }
                },
                q2_d_m5_ans: {
                    enunciado: "Um estudante afirma: 'Se um livro está em repouso sobre a mesa e a Força Normal tem o mesmo valor da Força Peso, então a Normal é a reação da 3ª Lei de Newton para o Peso'. Você concorda com essa afirmação? Justifique sua resposta apresentando as regras do par ação-reação da 3ª Lei de Newton.",
                    criterio_esperado: "Não concorda. Normal e Peso NÃO são par ação-reação: 1) Atuam no mesmo corpo (ação e reação atuam sempre em corpos distintos); 2) Têm naturezas diferentes (gravitacional vs contato); 3) Reação do peso está no centro da Terra e reação da normal está na mesa.",
                    avaliar: function(texto) {
                        const t = (texto || "").toLowerCase();
                        if (t.trim().length < 5) {
                            return {
                                nivel: "MD",
                                badge: "🔴 Minimamente Desenvolvido",
                                parecer_professor: "Resposta ausente ou vaga.",
                                feedback_aluno: "Diga se concorda ou discorda e explique as regras da 3ª Lei de Newton."
                            };
                        }

                        const citouNao = t.includes("não") || t.includes("nao") || t.includes("discordo") || t.includes("errad") || t.includes("fals") || t.includes("incorret") || t.includes("não é a reação") || t.includes("nao e a reacao");
                        const citouMesmoCorpo = t.includes("mesmo corpo") || t.includes("no livro") || t.includes("mesmo objeto") || t.includes("corpos distintos") || t.includes("corpos diferentes") || t.includes("atuam no mesmo");
                        const citouNaturezaOuPares = t.includes("gravitacional") || t.includes("contato") || t.includes("eletromagnétic") || t.includes("eletromagnetica") || t.includes("centro da terra") || t.includes("na mesa") || t.includes("na superfície") || t.includes("na superficie");

                        if (citouNao && (citouMesmoCorpo || citouNaturezaOuPares)) {
                            return {
                                nivel: "DS",
                                badge: "🟢 Desenvolvimento Satisfatório",
                                parecer_professor: "Superou o erro mais clássico da física: refutou com rigor que Normal e Peso sejam par ação-reação, justificando as regras da 3ª Lei de Newton.",
                                feedback_aluno: "Sensacional! Você não caiu na pegadinha: ação e reação atuam sempre em corpos diferentes e têm a mesma natureza, enquanto Peso e Normal atuam no mesmo corpo e têm naturezas distintas."
                            };
                        } else if (citouNao) {
                            return {
                                nivel: "PD",
                                badge: "🟡 Parcialmente Desenvolvido",
                                parecer_professor: "Acertou ao discordar da afirmação, mas a justificativa teórica das regras da 3ª Lei de Newton ficou incompleta.",
                                feedback_aluno: "Você acertou ao discordar! Para completar sua fundamentação, cite que ação e reação atuam em corpos diferentes (e aqui ambas atuam no livro) e que o par da Normal está na mesa."
                            };
                        } else {
                            return {
                                nivel: "MD",
                                badge: "🔴 Minimamente Desenvolvido",
                                parecer_professor: "Concordou com o erro conceitual clássico de que Normal e Peso formam par ação-reação.",
                                feedback_aluno: "Cuidado! Esse é um erro clássico: Força Normal NÃO é reação do Peso. Ação e reação nunca atuam no mesmo corpo, e o par do peso está no centro da Terra!"
                            };
                        }
                    }
                },
                q3_d_m5_ans: {
                    enunciado: "Por que a intensidade da Força Normal diminui quando aumentamos o ângulo de inclinação de uma rampa de 0° para 60°? Explique qual componente da Força Peso a Normal equilibra no plano inclinado e cite a fórmula que relaciona a Normal com o ângulo θ.",
                    criterio_esperado: "No plano inclinado o peso se decompõe em Px e Py. A Normal equilibra apenas a componente perpendicular Py = P · cos(θ). Conforme o ângulo θ aumenta, o cos(θ) diminui, reduzindo a força de compressão na superfície e diminuindo a Normal.",
                    avaliar: function(texto) {
                        const t = (texto || "").toLowerCase();
                        if (t.trim().length < 5) {
                            return {
                                nivel: "MD",
                                badge: "🔴 Minimamente Desenvolvido",
                                parecer_professor: "Resposta ausente ou vaga.",
                                feedback_aluno: "Explique o que acontece com a força que aperta o bloco contra a rampa quando ela inclina."
                            };
                        }

                        const citouCosOuPy = t.includes("cos") || t.includes("cosseno") || t.includes("py") || t.includes("p_y") || t.includes("perpendicular") || t.includes("p.cos") || t.includes("p cos") || t.includes("decomposição") || t.includes("decomposicao");
                        const citouDiminuiOuComprime = t.includes("diminui") || t.includes("comprime menos") || t.includes("menos compressão") || t.includes("menos forca") || t.includes("menos força") || t.includes("menor") || t.includes("aperto");

                        if (citouCosOuPy && citouDiminuiOuComprime) {
                            return {
                                nivel: "DS",
                                badge: "🟢 Desenvolvimento Satisfatório",
                                parecer_professor: "Compreendeu a decomposição vetorial no plano inclinado: explicou que a Normal equilibra a componente perpendicular (N = P · cos θ) e decresce com o cosseno do ângulo.",
                                feedback_aluno: "Resposta impecável! No plano inclinado, a Normal equilibra apenas a componente perpendicular Py = P · cos(θ). Como o cosseno diminui com ângulos maiores, a compressão na rampa e a Normal diminuem."
                            };
                        } else if (citouCosOuPy || citouDiminuiOuComprime) {
                            return {
                                nivel: "PD",
                                badge: "🟡 Parcialmente Desenvolvido",
                                parecer_professor: "Percebeu empiricamente que o bloco comprime menos a superfície na rampa, mas não detalhou a fórmula da componente perpendicular (P · cos θ).",
                                feedback_aluno: "Bom raciocínio! Lembre-se de explicitar a fórmula matemática: N = P · cos(θ), destacando que o cosseno do ângulo diminui quando a inclinação aumenta."
                            };
                        } else {
                            return {
                                nivel: "MD",
                                badge: "🔴 Minimamente Desenvolvido",
                                parecer_professor: "Dificuldade na compreensão do plano inclinado e da relação entre Força Normal e ângulo de apoio.",
                                feedback_aluno: "Atenção: à medida que a rampa inclina, parte do peso passa a puxar o bloco para baixo (Px = P · sen θ) e menos força sobra para comprimir a rampa (Py = P · cos θ), fazendo a Normal diminuir."
                            };
                        }
                    }
                }
            }
        },

        // Módulo 6: Forças de Atrito (Estático e Cinético)
        dinamica_mod6: {
            titulo: "Módulo 6: Forças de Atrito (Estático e Cinético)",
            questoes: {
                q1_d_m6_ans: {
                    enunciado: "Por que precisamos aplicar uma força consideravelmente maior para iniciar o movimento de um armário pesado sobre o chão do que para mantê-lo deslizando em velocidade constante? Justifique fisicamente relacionando os coeficientes de atrito estático (μe) e cinético (μc).",
                    criterio_esperado: "Para iniciar o movimento é preciso vencer a força de atrito estático máxima (destacamento), cujo coeficiente μe é maior que o cinético μc (μe > μc). Quando em repouso, as microrrugosidades se acomodam melhor, exigindo mais força do que para manter o escorregamento.",
                    avaliar: function(texto) {
                        const t = (texto || "").toLowerCase();
                        if (t.trim().length < 5) {
                            return {
                                nivel: "MD",
                                badge: "🔴 Minimamente Desenvolvido",
                                parecer_professor: "Resposta ausente ou vaga.",
                                feedback_aluno: "Compare a força necessária para romper o repouso (atrito estático máximo) com a força para manter o deslizamento (atrito cinético)."
                            };
                        }

                        const citouEstaticoECinetico = (t.includes("estático") || t.includes("estatico")) && (t.includes("cinético") || t.includes("cinetico") || t.includes("dinâmico") || t.includes("dinamico"));
                        const citouMaiorOuDestaque = t.includes("maior") || t.includes("superior") || t.includes("destaque") || t.includes("destacamento") || t.includes("µe") || t.includes("μe") || t.includes("rugosidade") || t.includes("adesão") || t.includes("adesao");

                        if (citouEstaticoECinetico && citouMaiorOuDestaque) {
                            return {
                                nivel: "DS",
                                badge: "🟢 Desenvolvimento Satisfatório",
                                parecer_professor: "Compreendeu perfeitamente a distinção física: relacionou o atrito de destaque com μe > μc e a acomodação das microrrugosidades no repouso.",
                                feedback_aluno: "Excelente! Para iniciar o movimento é preciso vencer a força de destacamento (μe · N). Como μe > μc, uma vez iniciado o movimento o atrito cinético é menor, facilitando o deslizamento contínuo."
                            };
                        } else if (citouEstaticoECinetico || citouMaiorOuDestaque || t.includes("atrito")) {
                            return {
                                nivel: "PD",
                                badge: "🟡 Parcialmente Desenvolvido",
                                parecer_professor: "Percebeu a diferença prática de forças, mas não explicitou claramente a relação fundamental μe > μc ou a força de destacamento.",
                                feedback_aluno: "Bom início! Lembre-se de fundamentar com os coeficientes: o coeficiente de atrito estático (μe) é maior que o coeficiente cinético (μc), pois as microrrugosidades têm mais contato no repouso."
                            };
                        } else {
                            return {
                                nivel: "MD",
                                badge: "🔴 Minimamente Desenvolvido",
                                parecer_professor: "Não relacionou o fenômeno aos coeficientes de atrito nem ao conceito de atrito estático e cinético.",
                                feedback_aluno: "Revise a teoria: ao tirar o armário do repouso atuamos contra o atrito estático máximo (F_at_d = μe · N). Em movimento, atua o atrito cinético (F_at_c = μc · N), e como μe > μc, a força inicial é maior."
                            };
                        }
                    }
                },
                q2_d_m6_ans: {
                    enunciado: "Um bloco de madeira com massa de 10 kg repousa sobre uma mesa plana e horizontal (g = 10 m/s²). O coeficiente de atrito estático entre o bloco e a mesa é μe = 0,50 e o cinético é μc = 0,40. Uma pessoa puxa o bloco horizontalmente com uma força de 20 N. O bloco se moverá? Qual é a intensidade da força de atrito exercida pela mesa sobre o bloco nessa situação? Justifique.",
                    criterio_esperado: "N = 100 N; Fat_d = 0,50 · 100 = 50 N. Como a força aplicada (20 N) é menor que Fat_d (50 N), o bloco NÃO se moverá. Como está em equilíbrio estático, a força de atrito é igual à força aplicada: Fat = 20 N (e não 50 N).",
                    avaliar: function(texto) {
                        const t = (texto || "").toLowerCase();
                        if (t.trim().length < 5) {
                            return {
                                nivel: "MD",
                                badge: "🔴 Minimamente Desenvolvido",
                                parecer_professor: "Resposta ausente ou incompleta.",
                                feedback_aluno: "Calcule a força normal (N = m · g), a força de atrito de destaque (Fat_d = μe · N) e compare com a força de 20 N aplicada."
                            };
                        }

                        const acertouNaoMove = t.includes("não") || t.includes("nao") || t.includes("repouso") || t.includes("parado") || t.includes("não se move") || t.includes("nao se movera");
                        const acertou20N = t.includes("20") || t.includes("vinte");
                        const citou50NOuDestaque = t.includes("50") || t.includes("cinquenta") || t.includes("destaque") || t.includes("máximo") || t.includes("maximo") || t.includes("limite");
                        const caiuNaPegadinha = (t.includes("atrito é 50") || t.includes("atrito vale 50") || t.includes("fat = 50") || t.includes("40 n") || t.includes("fat = 40")) && !acertou20N;

                        if (acertouNaoMove && acertou20N) {
                            return {
                                nivel: "DS",
                                badge: "🟢 Desenvolvimento Satisfatório",
                                parecer_professor: "Excelente domínio conceitual! Evitou a clássica pegadinha do Tópicos de Física: identificou que o bloco não se move e que Fat = F = 20 N (pois F < Fat_d = 50 N).",
                                feedback_aluno: "Perfeito! Você dominou o conceito de atrito estático: como a força de 20 N é menor que os 50 N necessários para destacar o bloco, ele não se move e a força de atrito é exatamente 20 N (anulando a força aplicada)!"
                            };
                        } else if (acertouNaoMove && (caiuNaPegadinha || citou50NOuDestaque)) {
                            return {
                                nivel: "PD",
                                badge: "🟡 Parcialmente Desenvolvido",
                                parecer_professor: "Identificou corretamente que o bloco permanece parado, mas confundiu o atrito estático atuante (20 N) com a força máxima de destaque (50 N).",
                                feedback_aluno: "Atenção a este detalhe clássico: 50 N é o valor MÁXIMO que o atrito suporta antes de deslizar. Como estamos puxando com apenas 20 N, o atrito estático responde com exatamente 20 N para equilibrar o bloco!"
                            };
                        } else if (acertouNaoMove || acertou20N) {
                            return {
                                nivel: "PD",
                                badge: "🟡 Parcialmente Desenvolvido",
                                parecer_professor: "Respondeu parcialmente: identificou o estado de repouso ou o valor numérico, mas sem a justificativa completa.",
                                feedback_aluno: "Bom raciocínio, mas justifique calculando a força de destaque: Fat_d = μe · N = 0,5 · 100 = 50 N. Como 20 N < 50 N, o bloco fica parado e Fat = 20 N."
                            };
                        } else {
                            return {
                                nivel: "MD",
                                badge: "🔴 Minimamente Desenvolvido",
                                parecer_professor: "Errou a análise da situação de atrito estático.",
                                feedback_aluno: "Atenção: N = 10 · 10 = 100 N. O atrito de destaque é 0,5 · 100 = 50 N. Como a força aplicada é de apenas 20 N, o bloco não se move e o atrito estático vale 20 N."
                            };
                        }
                    }
                },
                q3_d_m6_ans: {
                    enunciado: "Com base na diferença entre a força de atrito de destaque (estático máximo) e o atrito cinético, explique por que os automóveis modernos com freios ABS conseguem parar em distâncias menores do que automóveis cujas rodas travam e derrapam no asfalto.",
                    criterio_esperado: "O sistema ABS impede que as rodas travem e derrapem, mantendo o contato pneu-asfalto no regime de atrito estático (destaque). Como μe > μc, a força de frenagem estática é maior que a cinética (que ocorreria se as rodas travassem), resultando em desaceleração maior e menor distância de parada.",
                    avaliar: function(texto) {
                        const t = (texto || "").toLowerCase();
                        if (t.trim().length < 5) {
                            return {
                                nivel: "MD",
                                badge: "🔴 Minimamente Desenvolvido",
                                parecer_professor: "Resposta ausente ou vaga.",
                                feedback_aluno: "Explique o que acontece com o tipo de atrito (estático vs cinético) quando as rodas de um carro travam comparado a quando o ABS atua."
                            };
                        }

                        const citouNaoTravar = t.includes("trava") || t.includes("rolando") || t.includes("gira") || t.includes("derrapa") || t.includes("escorrega");
                        const citouEstaticoECinetico = (t.includes("estático") || t.includes("estatico")) && (t.includes("cinético") || t.includes("cinetico") || t.includes("dinâmico") || t.includes("dinamico"));
                        const citouMaiorFrenagem = t.includes("maior") || t.includes("mais força") || t.includes("menor distância") || t.includes("mais rápido") || t.includes("destaque");

                        if (citouNaoTravar && citouEstaticoECinetico && citouMaiorFrenagem) {
                            return {
                                nivel: "DS",
                                badge: "🟢 Desenvolvimento Satisfatório",
                                parecer_professor: "Excelente explicação física! Demonstrou que o ABS mantém a frenagem no regime estático de destaque (maior que o atrito cinético da derrapagem), encurtando a distância.",
                                feedback_aluno: "Perfeito! Como o atrito estático máximo é maior que o atrito cinético (μe > μc), ao impedir o travamento e a derrapagem, o ABS garante a máxima força de frenagem possível entre o pneu e o asfalto."
                            };
                        } else if (citouEstaticoECinetico || (citouNaoTravar && citouMaiorFrenagem)) {
                            return {
                                nivel: "PD",
                                badge: "🟡 Parcialmente Desenvolvido",
                                parecer_professor: "Compreendeu a função prática do ABS, mas pode articular melhor a transição de atrito cinético (derrapagem) para atrito estático (ABS).",
                                feedback_aluno: "Muito bom! Para enriquecer ainda mais sua resposta, enfatize que o atrito de derrapagem é cinético, que é menor que o atrito estático máximo aproveitado pelo sistema ABS."
                            };
                        } else {
                            return {
                                nivel: "MD",
                                badge: "🔴 Minimamente Desenvolvido",
                                parecer_professor: "Não relacionou os freios ABS aos conceitos de atrito estático e cinético.",
                                feedback_aluno: "Lembre-se: com rodas travadas o atrito é cinético (menor). O ABS impede o travamento, aproveitando o atrito estático máximo (destaque), que gera mais força de frenagem e menor distância de parada."
                            };
                        }
                    }
                }
            }
        },

        // Área de Energia - Módulo 1: Conceito e Tipos de Energia
        energia_mod1: {
            titulo: "Energia - Módulo 1: Conceito e Tipos de Energia",
            questoes: {
                q1_e_m1_ans: {
                    enunciado: "Explique o que é Energia sob o ponto de vista da Física e cite as três principais unidades de medida utilizadas para quantificá-la (no Sistema Internacional, na Termologia/Nutrição e nas contas de consumo elétrico), indicando qual é a unidade oficial do SI.",
                    criterio_esperado: "Energia é a capacidade fundamental de realizar trabalho ou produzir transformações no estado de um sistema. As três unidades são: Joule (J), que é a unidade oficial do SI; Caloria (cal ou kcal), utilizada na nutrição e termologia (1 cal ≈ 4,18 J); e o Quilowatt-hora (kWh), empregado na medição do consumo de energia elétrica residencial (1 kWh = 3,6 · 10^6 J).",
                    avaliar: function(texto) {
                        const t = (texto || "").toLowerCase();
                        if (t.trim().length < 5) {
                            return {
                                nivel: "MD",
                                badge: "🔴 Minimamente Desenvolvido",
                                parecer_professor: "Resposta ausente ou vaga.",
                                feedback_aluno: "Defina energia em termos de capacidade de realizar transformações e cite o Joule (SI), a caloria e o quilowatt-hora."
                            };
                        }

                        const citouJoule = t.includes("joule") || t.includes(" j ") || t.endsWith(" j") || t.includes("(j)");
                        const citouCaloria = t.includes("caloria") || t.includes("cal") || t.includes("kcal");
                        const citouKwh = t.includes("kwh") || t.includes("quilowatt") || t.includes("watt-hora");
                        const citouConceito = t.includes("trabalho") || t.includes("transforma") || t.includes("capacidade") || t.includes("grandeza");

                        if (citouJoule && (citouCaloria || citouKwh) && citouConceito) {
                            return {
                                nivel: "DS",
                                badge: "🟢 Desenvolvimento Satisfatório",
                                parecer_professor: "Excelente compreensão conceitual e dimensional! Explicou o conceito de energia e destacou o Joule como unidade oficial do SI, além da caloria e do kWh.",
                                feedback_aluno: "Resposta perfeita! Energia é a capacidade de realizar transformações ou trabalho. O Joule (J) é a unidade oficial do SI, a caloria (cal/kcal) é usada na termologia/alimentação e o quilowatt-hora (kWh) na eletricidade."
                            };
                        } else if (citouJoule || citouCaloria || citouKwh) {
                            return {
                                nivel: "PD",
                                badge: "🟡 Parcialmente Desenvolvido",
                                parecer_professor: "Mencionou unidades de energia, mas pode aprofundar na definição física conceitual e explicitar a unidade oficial do SI.",
                                feedback_aluno: "Bom início! Lembre-se de definir que energia é a capacidade de realizar transformações ou trabalho, destacando o Joule (J) como a unidade padrão do SI."
                            };
                        } else {
                            return {
                                nivel: "MD",
                                badge: "🔴 Minimamente Desenvolvido",
                                parecer_professor: "Dificuldade na definição física de energia e em suas unidades de medida.",
                                feedback_aluno: "Revise a teoria: Energia mede a capacidade de produzir transformações. No SI medimos em Joules (J); nos alimentos e calor usa-se calorias (cal); e na conta de luz usa-se quilowatt-hora (kWh)."
                            };
                        }
                    }
                },
                q2_e_m1_ans: {
                    enunciado: "Considere uma lâmpada elétrica que consome 100 J de energia elétrica da rede. Explique o Princípio da Conservação da Energia aplicando-o a essa situação e diferencie o destino dessa energia em uma lâmpada incandescente antiga (que esquenta muito) e em uma lâmpada LED moderna.",
                    criterio_esperado: "O Princípio da Conservação afirma que a energia não se cria nem se perde, apenas se transforma: E_total = E_luz + E_calor = 100 J. Na lâmpada incandescente antiga, cerca de 95 J viram calor (energia térmica) e apenas 5 J viram luz útil (baixo rendimento). Na lâmpada LED, o rendimento luminoso é muito maior (cerca de 20 a 25 J de luz e 75 a 80 J de calor). Em ambos os casos, a soma permanece rigorosamente igual a 100 J.",
                    avaliar: function(texto) {
                        const t = (texto || "").toLowerCase();
                        if (t.trim().length < 5) {
                            return {
                                nivel: "MD",
                                badge: "🔴 Minimamente Desenvolvido",
                                parecer_professor: "Resposta ausente ou vaga.",
                                feedback_aluno: "Explique como os 100 J se dividem em luz e calor em cada tipo de lâmpada e por que a quantidade total sempre se conserva."
                            };
                        }

                        const citouConservacao = t.includes("conserva") || t.includes("constante") || t.includes("não se perde") || t.includes("nao se perde") || t.includes("transforma") || t.includes("100");
                        const citouLuzECalor = (t.includes("luz") || t.includes("luminosa")) && (t.includes("calor") || t.includes("térmica") || t.includes("termica"));
                        const citouDiferencaLed = t.includes("led") || t.includes("incandescente") || t.includes("efici") || t.includes("rendimento") || t.includes("mais luz");

                        if (citouConservacao && citouLuzECalor && citouDiferencaLed) {
                            return {
                                nivel: "DS",
                                badge: "🟢 Desenvolvimento Satisfatório",
                                parecer_professor: "Excelente articulação do Princípio de Conservação! Demonstrou que a soma luz + calor é sempre 100 J e contrastou o rendimento térmico da incandescente com o luminoso do LED.",
                                feedback_aluno: "Perfeito! A energia total se conserva rigorosamente (100 J de entrada = Luz Útil + Calor Dissipado). Na incandescente quase tudo vira calor (~95 J) e pouca luz (~5 J), enquanto o LED é muito mais eficiente (~25 J de luz), mantendo o total de 100 J intacto!"
                            };
                        } else if (citouConservacao && citouLuzECalor) {
                            return {
                                nivel: "PD",
                                badge: "🟡 Parcialmente Desenvolvido",
                                parecer_professor: "Compreendeu a divisão em luz e calor com conservação de 100 J, mas não detalhou a comparação de rendimento entre a incandescente e o LED.",
                                feedback_aluno: "Muito bom! Para enriquecer sua resposta, compare as tecnologias: a lâmpada incandescente desperdiça ~95% da energia em calor, enquanto a lâmpada LED converte uma porcentagem muito maior em luz útil."
                            };
                        } else {
                            return {
                                nivel: "MD",
                                badge: "🔴 Minimamente Desenvolvido",
                                parecer_professor: "Não articulou adequadamente a conservação da energia na transformação elétrica em luz e calor.",
                                feedback_aluno: "Lembre-se: a energia total recebida (100 J) divide-se em luz e calor. Nada desaparece! No LED uma fração maior vira luz útil, mas a soma sempre totaliza exatamente os 100 J iniciais."
                            };
                        }
                    }
                },
                q3_e_m1_ans: {
                    enunciado: "Identifique a sequência de transformações de energia que ocorrem no funcionamento de uma usina hidrelétrica, desde a água represada até a eletricidade chegar às nossas casas, destacando as formas de energia em cada etapa.",
                    criterio_esperado: "1. Água represada no reservatório: Energia Potencial Gravitacional. 2. Água descendo pelos tubos: Energia Cinética. 3. Giro das turbinas: Energia Mecânica de rotação. 4. Geradores: Energia Elétrica, transmitida pelas linhas. Há também perdas por atrito e calor (Energia Térmica).",
                    avaliar: function(texto) {
                        const t = (texto || "").toLowerCase();
                        if (t.trim().length < 5) {
                            return {
                                nivel: "MD",
                                badge: "🔴 Minimamente Desenvolvido",
                                parecer_professor: "Resposta ausente ou vaga.",
                                feedback_aluno: "Descreva a cadeia de energia: água parada no alto, água caindo no tubo, turbina girando e gerador."
                            };
                        }

                        const citouPotencial = t.includes("potencial") || t.includes("gravitacional") || t.includes("altura") || t.includes("represa");
                        const citouCineticaOuMec = t.includes("cinética") || t.includes("cinetica") || t.includes("movimento") || t.includes("mecânica") || t.includes("mecanica") || t.includes("turbina");
                        const citouEletrica = t.includes("elétrica") || t.includes("eletrica") || t.includes("gerador");

                        if (citouPotencial && citouCineticaOuMec && citouEletrica) {
                            return {
                                nivel: "DS",
                                badge: "🟢 Desenvolvimento Satisfatório",
                                parecer_professor: "Cadeia de transformações perfeitamente identificada: Potencial Gravitacional (represa) -> Cinética (escoamento) -> Mecânica (turbinas) -> Elétrica (geradores).",
                                feedback_aluno: "Excelente resposta! Você descreveu com precisão a sequência: Energia Potencial Gravitacional (represa) se converte em Energia Cinética na queda d'água, gira as turbinas (Energia Mecânica) e os geradores a transformam em Energia Elétrica!"
                            };
                        } else if ((citouPotencial || citouCineticaOuMec) && citouEletrica) {
                            return {
                                nivel: "PD",
                                badge: "🟡 Parcialmente Desenvolvido",
                                parecer_professor: "Identificou partes da transformação energética, mas omitiu a energia potencial gravitacional inicial ou a cinética da queda d'água.",
                                feedback_aluno: "Bom raciocínio! Lembre-se de explicitar todas as etapas: Potencial Gravitacional (represa) -> Cinética (água caindo) -> Mecânica (turbina girando) -> Elétrica (gerador)."
                            };
                        } else {
                            return {
                                nivel: "MD",
                                badge: "🔴 Minimamente Desenvolvido",
                                parecer_professor: "Não identificou a cadeia correta de formas de energia da hidrelétrica.",
                                feedback_aluno: "Atenção às etapas físicas: a água na represa tem Energia Potencial Gravitacional. Ao descer ganha Energia Cinética. Essa água gira a turbina (Energia Mecânica) e o gerador produz Energia Elétrica."
                            };
                        }
                    }
                }
            }
        },

        // Área de Energia - Módulo 2: Usinas e Fontes de Energia Elétrica
        energia_mod2: {
            titulo: "Energia - Módulo 2: Usinas e Fontes de Energia",
            questoes: {
                q1_e_m2_ans: {
                    enunciado: "Diferencie fontes de energia renováveis de não renováveis, cite dois exemplos de cada e explique por que uma usina hidrelétrica, apesar de utilizar uma fonte renovável, ainda provoca impactos socioambientais importantes.",
                    criterio_esperado: "Fontes renováveis regeneram-se em escala de tempo humana (solar, eólica, hidráulica, biomassa, geotérmica). Não renováveis possuem reservas finitas que levam milhões de anos para se formar (petróleo, carvão mineral, gás natural, urânio). A hidrelétrica, embora renovável, causa alagamento de grandes áreas, perda de fauna/flora, deslocamento de populações ribeirinhas e emissão de metano pela decomposição da vegetação submersa.",
                    avaliar: function(texto) {
                        const t = (texto || "").toLowerCase();
                        if (t.trim().length < 5) {
                            return {
                                nivel: "MD",
                                badge: "🔴 Minimamente Desenvolvido",
                                parecer_professor: "Resposta ausente ou vaga.",
                                feedback_aluno: "Diferencie fontes renováveis e não renováveis com exemplos e cite os impactos do alagamento nas usinas hidrelétricas."
                            };
                        }

                        const citouConceito = t.includes("renová") || t.includes("renova") || t.includes("esgota") || t.includes("finit") || t.includes("repor") || t.includes("regenera");
                        const citouExemplos = (t.includes("solar") || t.includes("eólica") || t.includes("eolica") || t.includes("hidr") || t.includes("vento") || t.includes("sol") || t.includes("biomassa")) &&
                                              (t.includes("petróleo") || t.includes("petroleo") || t.includes("carvão") || t.includes("carvao") || t.includes("gás") || t.includes("gas") || t.includes("urânio") || t.includes("uranio") || t.includes("nuclear") || t.includes("fóssil") || t.includes("fossil"));
                        const citouImpactoHidro = t.includes("alaga") || t.includes("inunda") || t.includes("desmat") || t.includes("fauna") || t.includes("flora") || t.includes("popula") || t.includes("ribeirinh") || t.includes("metano") || t.includes("ecossistema") || t.includes("biodiversidade");

                        if (citouConceito && citouExemplos && citouImpactoHidro) {
                            return {
                                nivel: "DS",
                                badge: "🟢 Desenvolvimento Satisfatório",
                                parecer_professor: "Excelente domínio! Diferenciou fontes renováveis e não renováveis com exemplos corretos e analisou criticamente os impactos socioambientais das hidrelétricas.",
                                feedback_aluno: "Resposta completa! Você diferenciou com clareza as fontes renováveis e não renováveis e destacou que mesmo uma fonte renovável como a hidrelétrica gera impactos como alagamento de biomas, deslocamento de comunidades e emissão de metano."
                            };
                        } else if ((citouConceito && citouExemplos) || (citouConceito && citouImpactoHidro)) {
                            return {
                                nivel: "PD",
                                badge: "🟡 Parcialmente Desenvolvido",
                                parecer_professor: "Compreendeu a diferença entre fontes renováveis e não renováveis, mas faltou citar exemplos de ambas ou detalhar os impactos da hidrelétrica.",
                                feedback_aluno: "Bom caminho! Certifique-se de citar exemplos dos dois tipos (ex: solar/eólica vs. petróleo/carvão/urânio) e explicar os impactos do alagamento de áreas nas hidrelétricas."
                            };
                        } else {
                            return {
                                nivel: "MD",
                                badge: "🔴 Minimamente Desenvolvido",
                                parecer_professor: "Não articulou a distinção entre fontes renováveis/não renováveis e os impactos socioambientais.",
                                feedback_aluno: "Revise a teoria: fontes renováveis se repõem naturalmente (sol, vento, água), enquanto as não renováveis são finitas (petróleo, carvão, urânio). Nas hidrelétricas, o grande impacto vem do alagamento de florestas e comunidades."
                            };
                        }
                    }
                },
                q2_e_m2_ans: {
                    enunciado: "Compare o princípio de funcionamento de um Painel Solar Fotovoltaico com o de uma Usina Heliotérmica (Solar Concentrada), indicando as transformações de energia em cada caso e qual deles utiliza turbina e gerador.",
                    criterio_esperado: "O Painel Fotovoltaico converte Energia Luminosa/Radiante diretamente em Energia Elétrica (efeito fotovoltaico em semicondutores), sem usar turbina. A Usina Heliotérmica usa espelhos para concentrar a radiação solar, convertendo Energia Radiante -> Energia Térmica (aquecimento de fluido/vapor) -> Energia Mecânica (turbina a vapor) -> Energia Elétrica (gerador).",
                    avaliar: function(texto) {
                        const t = (texto || "").toLowerCase();
                        if (t.trim().length < 5) {
                            return {
                                nivel: "MD",
                                badge: "🔴 Minimamente Desenvolvido",
                                parecer_professor: "Resposta ausente ou vaga.",
                                feedback_aluno: "Compare a conversão direta de luz em eletricidade (fotovoltaico) com a concentração de calor para gerar vapor e girar turbina (heliotérmica)."
                            };
                        }

                        const citouFotovoltaico = t.includes("diret") || t.includes("semicondutor") || t.includes("silício") || t.includes("silicio") || t.includes("fóton") || t.includes("foton") || t.includes("luminosa em elétrica") || t.includes("luminosa em eletrica");
                        const citouHeliotermica = t.includes("calor") || t.includes("térmica") || t.includes("termica") || t.includes("espelho") || t.includes("vapor");
                        const citouTurbina = t.includes("turbina") || t.includes("gerador") || t.includes("mecânica") || t.includes("mecanica");

                        if (citouFotovoltaico && citouHeliotermica && citouTurbina) {
                            return {
                                nivel: "DS",
                                badge: "🟢 Desenvolvimento Satisfatório",
                                parecer_professor: "Distinção física impecável entre o efeito fotovoltaico (conversão direta sem turbina) e a geração heliotérmica (concentração térmica, vapor, turbina e gerador).",
                                feedback_aluno: "Perfeito! O painel fotovoltaico converte luz solar diretamente em energia elétrica. Já a usina heliotérmica usa espelhos para concentrar calor (energia térmica), produzir vapor, girar uma turbina (energia mecânica) e acionar o gerador elétrico!"
                            };
                        } else if (citouFotovoltaico || (citouHeliotermica && citouTurbina)) {
                            return {
                                nivel: "PD",
                                badge: "🟡 Parcialmente Desenvolvido",
                                parecer_professor: "Explicou parcialmente uma das tecnologias solares, mas não completou o contraste entre conversão direta e ciclo térmico a vapor com turbina.",
                                feedback_aluno: "Bom início! Destaque que o painel fotovoltaico transforma luz diretamente em eletricidade (sem turbina), enquanto a heliotérmica usa o calor do sol para ferver um fluido e girar uma turbina a vapor acoplada a um gerador."
                            };
                        } else {
                            return {
                                nivel: "MD",
                                badge: "🔴 Minimamente Desenvolvido",
                                parecer_professor: "Confundiu os mecanismos físicos da energia solar fotovoltaica e heliotérmica.",
                                feedback_aluno: "Lembre-se: Fotovoltaica = Luz direto para Elétrica. Heliotérmica = Luz concentrada por espelhos -> Calor (Térmica) -> Vapor gira a Turbina (Mecânica) -> Gerador (Elétrica)."
                            };
                        }
                    }
                },
                q3_e_m2_ans: {
                    enunciado: "Analise o funcionamento das usinas Termoelétrica, Termonuclear (Nuclear) e Geotérmica: qual é a diferença na fonte inicial de energia de cada uma e qual é o processo físico que todas elas têm em comum para produzir eletricidade?",
                    criterio_esperado: "Diferença na fonte inicial: a Termoelétrica parte da Energia Química (queima de combustíveis fósseis ou biomassa); a Nuclear parte da Energia Nuclear (fissão do urânio); a Geotérmica parte da Energia Térmica natural do interior da Terra. Processo em comum: todas utilizam o calor (Energia Térmica) para aquecer água em alta pressão, produzir vapor que gira uma turbina (Energia Mecânica) e acionar um gerador (Energia Elétrica).",
                    avaliar: function(texto) {
                        const t = (texto || "").toLowerCase();
                        if (t.trim().length < 5) {
                            return {
                                nivel: "MD",
                                badge: "🔴 Minimamente Desenvolvido",
                                parecer_professor: "Resposta ausente ou vaga.",
                                feedback_aluno: "Identifique a fonte inicial de cada uma (química/queima, fissão nuclear e calor da Terra) e o processo comum (vapor -> turbina -> gerador)."
                            };
                        }

                        const citouFontes = (t.includes("química") || t.includes("quimica") || t.includes("queima") || t.includes("combust")) &&
                                            (t.includes("nuclear") || t.includes("fissão") || t.includes("fissao") || t.includes("urânio") || t.includes("uranio")) &&
                                            (t.includes("terra") || t.includes("subsolo") || t.includes("magma") || t.includes("geotérmica") || t.includes("geotermica"));
                        const citouComum = (t.includes("vapor") || t.includes("água") || t.includes("agua") || t.includes("calor") || t.includes("térmica") || t.includes("termica")) &&
                                           (t.includes("turbina") || t.includes("gerador") || t.includes("mecânica") || t.includes("mecanica"));

                        if (citouFontes && citouComum) {
                            return {
                                nivel: "DS",
                                badge: "🟢 Desenvolvimento Satisfatório",
                                parecer_professor: "Síntese física excelente! Diferenciou as três fontes primárias (química, nuclear e geotérmica) e identificou o ciclo termodinâmico comum (calor -> vapor -> turbina -> gerador).",
                                feedback_aluno: "Excelente resposta! Apesar de partirem de fontes distintas (queima química, fissão nuclear do urânio e calor interno da Terra), todas funcionam como máquinas térmicas a vapor que giram turbinas (energia mecânica) acopladas a geradores elétricos!"
                            };
                        } else if (citouFontes || citouComum) {
                            return {
                                nivel: "PD",
                                badge: "🟡 Parcialmente Desenvolvido",
                                parecer_professor: "Identificou o elemento comum (vapor/turbina/gerador) ou as fontes iniciais, mas não articulou ambos de forma completa.",
                                feedback_aluno: "Muito bom! Para completar, lembre-se de citar tanto a diferença na origem (Química na termoelétrica, Fissão do urânio na nuclear, Calor do subsolo na geotérmica) quanto a etapa comum (gerar vapor para girar a turbina e o gerador)."
                            };
                        } else {
                            return {
                                nivel: "MD",
                                badge: "🔴 Minimamente Desenvolvido",
                                parecer_professor: "Não identificou as fontes primárias nem o mecanismo comum de turbina a vapor e gerador.",
                                feedback_aluno: "Revise os esquemas das usinas: a termoelétrica queima combustível (química), a nuclear divide o átomo de urânio (nuclear) e a geotérmica usa o calor subterrâneo. Todas usam esse calor para gerar vapor, girar uma turbina e acionar um gerador elétrico."
                            };
                        }
                    }
                }
            }
        },

        // Área de Energia - Módulo 3: Trabalho de uma Força Constante
        energia_mod3: {
            titulo: "Energia - Módulo 3: Trabalho de uma Força Constante",
            questoes: {
                q1_e_m3_ans: {
                    enunciado: "Explique a diferença entre a concepção cotidiana de 'trabalho' (associada ao esforço e cansaço físico) e o conceito físico de Trabalho Mecânico. Justifique por que uma pessoa que segura um pacote de livros pesado parado nos braços durante 30 minutos não realiza trabalho mecânico sobre o pacote, embora sinta fadiga muscular.",
                    criterio_esperado: "Trabalho mecânico exige força atuando ao longo de deslocamento (transferência de energia mecânica). Como o pacote permanece em repouso (d = 0), o trabalho é rigorosamente nulo (τ = 0). A fadiga resulta de esforço fisiológico interno das fibras musculares, mas não há trabalho mecânico sobre o objeto externo.",
                    avaliar: function(texto) {
                        const t = (texto || "").toLowerCase();
                        if (t.trim().length < 5) {
                            return {
                                nivel: "MD",
                                badge: "🔴 Minimamente Desenvolvido",
                                parecer_professor: "Resposta ausente ou vaga.",
                                feedback_aluno: "Explique o que acontece com o trabalho quando não há deslocamento (d = 0) e diferencie o cansaço dos músculos do trabalho sobre o pacote."
                            };
                        }

                        const citouDeslocamentoNulo = t.includes("deslocamento") || t.includes("d = 0") || t.includes("parado") || t.includes("repouso") || t.includes("não se move") || t.includes("nao se move") || t.includes("sem movimento");
                        const citouTrabalhoZero = t.includes("zero") || t.includes("nulo") || t.includes("nenhum trabalho") || t.includes("não realiza") || t.includes("nao realiza");
                        const citouEsforcoMuscular = t.includes("músculo") || t.includes("musculo") || t.includes("biológico") || t.includes("biologico") || t.includes("interno") || t.includes("fadiga") || t.includes("cansaço") || t.includes("cansaco") || t.includes("fisiológico") || t.includes("fisiologico") || t.includes("energia");

                        if (citouDeslocamentoNulo && citouTrabalhoZero && citouEsforcoMuscular) {
                            return {
                                nivel: "DS",
                                badge: "🟢 Desenvolvimento Satisfatório",
                                parecer_professor: "Excelente distinção conceitual! Identificou que sem deslocamento (d = 0) o trabalho mecânico é nulo (τ = 0), e explicou que o cansaço é puramente fisiológico/interno.",
                                feedback_aluno: "Perfeito! Em Física, para haver trabalho mecânico deve haver força com deslocamento (τ = F · d · cos θ). Como a caixa fica parada (d = 0), o trabalho sobre ela é zero. O cansaço é gasto metabólico interno das fibras musculares."
                            };
                        } else if (citouDeslocamentoNulo && citouTrabalhoZero) {
                            return {
                                nivel: "PD",
                                badge: "🟡 Parcialmente Desenvolvido",
                                parecer_professor: "Identificou corretamente que o trabalho é nulo por ausência de deslocamento, mas não diferenciou o cansaço fisiológico do trabalho físico.",
                                feedback_aluno: "Muito bom! Você acertou que τ = 0 porque d = 0. Para completar com excelência, lembre-se de explicar que o cansaço sentido é gasto de energia química interna dos músculos, e não trabalho sobre a caixa."
                            };
                        } else {
                            return {
                                nivel: "MD",
                                badge: "🔴 Minimamente Desenvolvido",
                                parecer_professor: "Confundiu a fadiga muscular com a realização de trabalho mecânico.",
                                feedback_aluno: "Atenção ao conceito físico: Trabalho implica transferência de energia através de um deslocamento. Se o corpo não se desloca (d = 0), o trabalho é rigorosamente nulo (τ = 0), não importando o cansaço sentido."
                            };
                        }
                    }
                },
                q2_e_m3_ans: {
                    enunciado: "Um estudante caminha em linha reta ao longo de um corredor plano e horizontal por uma distância de 12 metros. Ele carrega nos braços uma mochila com peso de 40 N, aplicando nela uma força vertical para cima de 40 N para mantê-la em equilíbrio vertical. Calcule o trabalho realizado pela força vertical do estudante sobre a mochila durante esse trajeto e justifique o resultado usando o ângulo θ e a fórmula do trabalho.",
                    criterio_esperado: "τ = F · d · cos(θ). A força é vertical e o deslocamento é horizontal (θ = 90°). Como cos(90°) = 0, temos τ = 40 · 12 · 0 = 0 J. Forças perpendiculares ao deslocamento realizam trabalho nulo.",
                    avaliar: function(texto) {
                        const t = (texto || "").toLowerCase();
                        if (t.trim().length < 5) {
                            return {
                                nivel: "MD",
                                badge: "🔴 Minimamente Desenvolvido",
                                parecer_professor: "Resposta ausente ou vaga.",
                                feedback_aluno: "Aplique a fórmula τ = F · d · cos(θ) observando o ângulo entre a força vertical para cima e o deslocamento horizontal."
                            };
                        }

                        const acertouZero = t.includes("0 j") || t.includes("0 joule") || t.includes("zero") || t.includes("nulo") || t.includes("τ = 0") || t.includes("w = 0");
                        const citouAngulo90 = t.includes("90") || t.includes("perpendicular") || t.includes("cos(90") || t.includes("cos 90") || t.includes("cosseno de 90");
                        const caiuNo480 = t.includes("480") && !acertouZero;

                        if (acertouZero && citouAngulo90) {
                            return {
                                nivel: "DS",
                                badge: "🟢 Desenvolvimento Satisfatório",
                                parecer_professor: "Excelente domínio do cálculo vetorial de trabalho! Concluiu que τ = 0 J pois a força é perpendicular ao deslocamento (θ = 90° e cos 90° = 0).",
                                feedback_aluno: "Resposta impecável! A força aplicada é vertical e o deslocamento é horizontal, logo θ = 90°. Como cos(90°) = 0, temos τ = 40 · 12 · cos(90°) = 0 Joules. Forças perpendiculares não realizam trabalho!"
                            };
                        } else if (acertouZero || (citouAngulo90 && !caiuNo480)) {
                            return {
                                nivel: "PD",
                                badge: "🟡 Parcialmente Desenvolvido",
                                parecer_professor: "Chegou à conclusão de trabalho nulo ou citou o ângulo de 90°, mas a justificativa formal pela fórmula τ = F · d · cos(θ) ficou incompleta.",
                                feedback_aluno: "Bom raciocínio! Lembre-se de explicitar o cálculo completo: τ = F · d · cos(θ) = 40 · 12 · cos(90°) = 0 Joules, pois cos(90°) = 0."
                            };
                        } else if (caiuNo480) {
                            return {
                                nivel: "MD",
                                badge: "🔴 Minimamente Desenvolvido",
                                parecer_professor: "Cometeu o erro clássico de multiplicar força por distância (40 · 12 = 480 J) sem considerar o cosseno do ângulo entre os vetores.",
                                feedback_aluno: "Cuidado! Esse é um erro clássico: não podemos apenas multiplicar F · d quando as direções são diferentes. A força é vertical e o deslocamento é horizontal (θ = 90°). Como cos(90°) = 0, o trabalho é 0 Joules, e não 480 J!"
                            };
                        } else {
                            return {
                                nivel: "MD",
                                badge: "🔴 Minimamente Desenvolvido",
                                parecer_professor: "Dificuldade na aplicação da fórmula do trabalho e no conceito de ângulo entre vetores.",
                                feedback_aluno: "Atenção: τ = F · d · cos(θ). Como a força é vertical e o movimento é horizontal, o ângulo é 90° e cos(90°) = 0, resultando em trabalho nulo (0 J)."
                            };
                        }
                    }
                },
                q3_e_m3_ans: {
                    enunciado: "Diferencie Trabalho Motor de Trabalho Resistente do ponto de vista da energia mecânica transmitida ao corpo. Com base nisso, explique por que a Força de Atrito que atua sobre um bloco deslizando em uma superfície horizontal realiza invariavelmente um trabalho resistente.",
                    criterio_esperado: "Trabalho motor (τ > 0) ocorre quando a força favorece o movimento (θ < 90°, cos θ > 0), fornecendo energia mecânica. Trabalho resistente (τ < 0) ocorre quando a força se opõe ao deslocamento (θ > 90°, cos θ < 0), retirando energia mecânica. O atrito cinético tem sentido oposto ao movimento (θ = 180°, cos 180° = -1), realizando trabalho negativo e dissipando energia mecânica em energia térmica.",
                    avaliar: function(texto) {
                        const t = (texto || "").toLowerCase();
                        if (t.trim().length < 5) {
                            return {
                                nivel: "MD",
                                badge: "🔴 Minimamente Desenvolvido",
                                parecer_professor: "Resposta ausente ou vaga.",
                                feedback_aluno: "Explique o que acontece com a energia mecânica do corpo no trabalho motor e no trabalho resistente, e relacione com o sentido do atrito."
                            };
                        }

                        const citouMotorEResistente = (t.includes("motor") || t.includes("positivo") || t.includes("fornece")) && (t.includes("resistente") || t.includes("negativo") || t.includes("retira") || t.includes("dissipa"));
                        const citouAtritoOposto = t.includes("opost") || t.includes("contra") || t.includes("180") || t.includes("freia") || t.includes("contrário") || t.includes("contrario");
                        const citouEnergiaOuCalor = t.includes("energia") || t.includes("calor") || t.includes("térmica") || t.includes("termica") || t.includes("dissipa");

                        if (citouMotorEResistente && citouAtritoOposto && citouEnergiaOuCalor) {
                            return {
                                nivel: "DS",
                                badge: "🟢 Desenvolvimento Satisfatório",
                                parecer_professor: "Excelente fundamentação física! Explicou o intercâmbio de energia (motor fornece energia; resistente retira energia) e justificou que o atrito tem θ = 180°, dissipando energia mecânica em calor.",
                                feedback_aluno: "Perfeito! Trabalho motor fornece energia mecânica (a favor do movimento, τ > 0). Trabalho resistente retira energia mecânica (contra o movimento, τ < 0). Como o atrito se opõe ao deslizamento (θ = 180° e cos 180° = -1), seu trabalho é sempre resistente, convertendo energia mecânica em calor!"
                            };
                        } else if (citouMotorEResistente && citouAtritoOposto) {
                            return {
                                nivel: "PD",
                                badge: "🟡 Parcialmente Desenvolvido",
                                parecer_professor: "Compreendeu os sinais e o sentido oposto do atrito, mas pode aprofundar na perspectiva da transferência e dissipação de energia mecânica.",
                                feedback_aluno: "Muito bom! Para enriquecer ainda mais sua resposta, enfatize que o trabalho motor adiciona energia mecânica ao corpo, enquanto o trabalho resistente do atrito retira essa energia, transformando-a em calor (energia térmica)."
                            };
                        } else {
                            return {
                                nivel: "MD",
                                badge: "🔴 Minimamente Desenvolvido",
                                parecer_professor: "Não diferenciou satisfatoriamente trabalho motor e resistente ou não explicou a oposição do atrito.",
                                feedback_aluno: "Revise a teoria: no trabalho motor a força favorece o movimento (τ > 0) e adiciona energia. No resistente a força se opõe (τ < 0) e retira energia. O atrito aponta contra o movimento (θ = 180°), realizando trabalho resistente."
                            };
                        }
                    }
                }
            }
        }
    },

    // Função avaliadora principal
    avaliarQuestionario: function(moduloId, respostas) {
        const rubricaModulo = this.rubricas[moduloId];
        const resultadoQuestoes = [];
        let contagem = { DS: 0, PD: 0, MD: 0 };

        if (!rubricaModulo) {
            // Avaliação genérica quando módulo não possui rubrica específica
            Object.keys(respostas).forEach((qKey, idx) => {
                const resp = (respostas[qKey] || "").trim();
                let nivel = "PD";
                if (resp.length > 50) nivel = "DS";
                else if (resp.length < 15) nivel = "MD";
                contagem[nivel]++;
                resultadoQuestoes.push({
                    questaoId: qKey,
                    num: idx + 1,
                    resposta: resp,
                    nivel: nivel,
                    badge: nivel === "DS" ? "🟢 Satisfatório" : (nivel === "PD" ? "🟡 Parcial" : "🔴 Mínimo"),
                    parecer: `Resposta com ${resp.length} caracteres avaliada no módulo.`,
                    feedback: "Continue fundamentando suas respostas com as Leis da Física."
                });
            });
        } else {
            Object.keys(rubricaModulo.questoes).forEach((qKey, idx) => {
                const qConfig = rubricaModulo.questoes[qKey];
                const respostaTexto = respostas[qKey] || "";
                const avaliacao = qConfig.avaliar(respostaTexto);
                contagem[avaliacao.nivel]++;

                resultadoQuestoes.push({
                    questaoId: qKey,
                    num: idx + 1,
                    enunciado: qConfig.enunciado,
                    criterio_esperado: qConfig.criterio_esperado,
                    resposta: respostaTexto,
                    nivel: avaliacao.nivel,
                    badge: avaliacao.badge,
                    parecer: avaliacao.parecer_professor,
                    feedback: avaliacao.feedback_aluno
                });
            });
        }

        // Determinar classificação geral do módulo
        let classificacaoGeral = "PD";
        let badgeGeral = "🟡 Parcialmente Desenvolvido";
        let corGeral = "#f59e0b";

        if (contagem.DS >= 2 && contagem.MD === 0) {
            classificacaoGeral = "DS";
            badgeGeral = "🟢 Desenvolvimento Satisfatório";
            corGeral = "#10b981";
        } else if (contagem.MD >= 2 || (contagem.MD === 1 && contagem.DS === 0)) {
            classificacaoGeral = "MD";
            badgeGeral = "🔴 Minimamente Desenvolvido";
            corGeral = "#ef4444";
        }

        return {
            classificacao: classificacaoGeral,
            badge: badgeGeral,
            cor: corGeral,
            contagem: contagem,
            totalQuestoes: resultadoQuestoes.length,
            detalhes: resultadoQuestoes,
            diagnostico_ia: this.gerarDiagnosticoGeral(classificacaoGeral, contagem),
            dataEnvio: new Date().toISOString()
        };
    },

    gerarDiagnosticoGeral: function(classificacao, contagem) {
        if (classificacao === "DS") {
            return `O estudante demonstrou excelente apropriação dos conceitos de Força Resultante e Leis de Newton. Articulou corretamente cálculos vetoriais e justificativas formais.`;
        } else if (classificacao === "PD") {
            return `O estudante compreendeu os aspectos visuais e práticos das situações-problema, mas necessita de apoio para formalizar a linguagem matemática e vincular explicitamente aos enunciados de Newton.`;
        } else {
            return `Atenção: o estudante apresentou concepções alternativas (ex: associar movimento a necessidade de força). Recomenda-se retomar os conceitos de Força Resultante Nula e Inércia.`;
        }
    }
};
