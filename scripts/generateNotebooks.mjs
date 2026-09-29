import fs from 'fs';
import path from 'path';

const rawData = `Nome_Caderno	Topicos_Abrangidos	Qtd_Questoes
LP - CA01 - Interpretação de Textos	Interpretação de Textos (Compreensão)	100
LP - CA02 - Interpretação de Textos	Interpretação de Textos (Compreensão)	100
LP - CA03 - Interpretação de Textos	Interpretação de Textos (Compreensão)	100
LP - CA04 - Interpretação de Textos	Interpretação de Textos (Compreensão)	100
LP - CA05 - Morfologia	Morfologia	100
LP - CA06 - Morfologia	Morfologia	100
LP - CA07 - Morfologia	Morfologia	100
LP - CA08 - Morfologia	Morfologia	100
LP - CA09 - Semântica	Semântica	100
LP - CA10 - Semântica	Semântica	100
LP - CA11 - Semântica	Semântica	100
LP - CA12 - Semântica	Semântica	100
LP - CA13 - Sintaxe	Sintaxe	100
LP - CA14 - Sintaxe	Sintaxe	100
LP - CA15 - Sintaxe	Sintaxe	100
LP - CA16 - Sintaxe	Sintaxe	100
LP - CA17 - Reescrita de Frases, substituição de palavras ou trechos do texto	Reescrita de Frases. Substituição de Palavras ou Trechos	100
LP - CA18 - Reescrita de Frases, substituição de palavras ou trechos do texto	Reescrita de Frases. Substituição de Palavras ou Trechos	100
LP - CA19 - Reescrita de Frases, substituição de palavras ou trechos do texto	Reescrita de Frases. Substituição de Palavras ou Trechos	100
LP - CA20 - Reescrita de Frases, substituição de palavras ou trechos do texto	Reescrita de Frases. Substituição de Palavras ou Trechos	100
LP - CA21 - Ortografia	Ortografia	100
LP - CA22 - Ortografia	Ortografia	100
LP - CA23 - Ortografia	Ortografia	100
LP - CA24 - Regência	Regência	100
LP - CA25 - Regência	Regência	100
LP - CA26 - Regência	Regência	100
LP - CA27 - Pontuação	Pontuação (Ponto, Vírgula, Travessão, Aspas, Parênteses)	100
LP - CA28 - Pontuação	Pontuação (Ponto, Vírgula, Travessão, Aspas, Parênteses)	100
LP - CA29 - Pontuação	Pontuação (Ponto, Vírgula, Travessão, Aspas, Parênteses)	100
LP - CA30 - Coerência e Coesão	Coerência. Coesão (Anáfora, Catáfora, Conectores)	100
LP - CA31 - Coerência e Coesão	Coerência. Coesão (Anáfora, Catáfora, Conectores)	100
LP - CA32 - Coerência e Coesão	Coerência. Coesão (Anáfora, Catáfora, Conectores)	100
LP - CA33 - Concordância (Verbal e Nominal)	Concordância (Verbal e Nominal)	100
LP - CA34 - Concordância (Verbal e Nominal)	Concordância (Verbal e Nominal)	100
LP - CA35 - Concordância (Verbal e Nominal)	Concordância (Verbal e Nominal)	100
LP - CA36 - Interpretação e Gramática	Outras Questões e Questões Mescladas	100
LP - CA37 - Interpretação e Gramática	Outras Questões e Questões Mescladas	100
LP - CA38 - Linguagem	Linguagem	100
LP - CA39 - Tipologia e Gênero Textual	Tipologia e Gênero Textual	100
LP - CA40 - Clareza e Correção	Clareza e Correção	100
LP - CA41 - Colocação Pronominal	Colocação Pronominal	100
LP - CA42 - Fonética, Vozes, Vocábulo Que, Partícula Se	Fonética e Separação Silábica; Vozes; Vocábulo Que; Partícula Se	100
LP - CA43 - Tipos de Discurso, Vocábulo Como, Paralelismo	Tipos de Discurso; Vocábulo Como; Paralelismo	80
DC - CA01 - Dos Direitos e Garantias Fundamentais (arts. 5º ao 17)	Dos Direitos e Garantias Fundamentais (arts. 5º a 17)	100
DC - CA02 - Dos Direitos e Garantias Fundamentais (arts. 5º ao 17)	Dos Direitos e Garantias Fundamentais (arts. 5º a 17)	100
DC - CA03 - Dos Direitos e Garantias Fundamentais (arts. 5º ao 17)	Dos Direitos e Garantias Fundamentais (arts. 5º a 17)	100
DC - CA04 - Dos Direitos e Garantias Fundamentais (arts. 5º ao 17)	Dos Direitos e Garantias Fundamentais (arts. 5º a 17)	100
DC - CA05 - Da Organização do Estado (arts. 18 ao 43)	Da Organização do Estado (arts. 18 a 43)	100
DC - CA06 - Da Organização do Estado (arts. 18 ao 43)	Da Organização do Estado (arts. 18 a 43)	100
DC - CA07 - Da Organização do Estado (arts. 18 ao 43)	Da Organização do Estado (arts. 18 a 43)	100
DC - CA08 - Da Organização do Estado (arts. 18 ao 43)	Da Organização do Estado (arts. 18 a 43)	100
DC - CA09 - Da Organização dos Poderes (arts. 44 ao 135)	Da Organização dos Poderes (arts. 44 a 135)	100
DC - CA10 - Da Organização dos Poderes (arts. 44 ao 135)	Da Organização dos Poderes (arts. 44 a 135)	100
DC - CA11 - Da Organização dos Poderes (arts. 44 ao 135)	Da Organização dos Poderes (arts. 44 a 135)	100
DC - CA12 - Da Organização dos Poderes (arts. 44 ao 135)	Da Organização dos Poderes (arts. 44 a 135)	100
DC - CA13 - Defesa do Estado e das Instituições Democráticas (arts. 136 ao 144)	Defesa do Estado e das Instituições Democráticas (arts. 136 a 144)	100
DC - CA14 - Defesa do Estado e das Instituições Democráticas (arts. 136 ao 144)	Defesa do Estado e das Instituições Democráticas (arts. 136 a 144)	100
DC - CA15 - Defesa do Estado e das Instituições Democráticas (arts. 136 ao 144)	Defesa do Estado e das Instituições Democráticas (arts. 136 a 144)	100
DC - CA16 - Defesa do Estado e das Instituições Democráticas (arts. 136 ao 144)	Defesa do Estado e das Instituições Democráticas (arts. 136 a 144)	100
DC - CA17 - Teoria do Direito Constitucional	Teoria do Direito Constitucional	100
DC - CA18 - Teoria do Direito Constitucional	Teoria do Direito Constitucional	100
DC - CA19 - Teoria do Direito Constitucional	Teoria do Direito Constitucional	100
DC - CA20 - Teoria do Direito Constitucional	Teoria do Direito Constitucional	100
DC - CA21 - Ordem Social (arts. 193 ao 232)	Ordem Social (arts. 193 a 232)	100
DC - CA22 - Ordem Social (arts. 193 ao 232)	Ordem Social (arts. 193 a 232)	100
DC - CA23 - Ordem Social (arts. 193 ao 232)	Ordem Social (arts. 193 a 232)	100
DC - CA24 - Ordem Social (arts. 193 ao 232)	Ordem Social (arts. 193 a 232)	100
DC - CA25 - Dos Princípios Fundamentais da Constituição (arts. 1º ao 4º)	Dos Princípios Fundamentais (arts. 1º a 4º)	100
DC - CA26 - Dos Princípios Fundamentais da Constituição (arts. 1º ao 4º)	Dos Princípios Fundamentais (arts. 1º a 4º)	100
DC - CA27 - Dos Princípios Fundamentais da Constituição (arts. 1º ao 4º)	Dos Princípios Fundamentais (arts. 1º a 4º)	100
DC - CA28 - Jurisprudência dos Tribunais Superiores em Matéria Constitucional	Jurisprudência dos Tribunais Superiores	100
DC - CA29 - Jurisprudência dos Tribunais Superiores em Matéria Constitucional	Jurisprudência dos Tribunais Superiores	100
DC - CA30 - Controle de Constitucionalidade	Controle de Constitucionalidade	100
DC - CA31 - Controle de Constitucionalidade	Controle de Constitucionalidade	100
DC - CA32 - Tributação e Orçamento, Da Ordem Econômica e Financeira, Das Disposições Gerais	Tributação e Orçamento; Ordem Econômica e Financeira; Disposições Gerais	100
DP - CA01 - Teoria do Crime	Teoria do Crime	100
DP - CA02 - Teoria do Crime	Teoria do Crime	100
DP - CA03 - Teoria do Crime	Teoria do Crime	100
DP - CA04 - Teoria do Crime	Teoria do Crime	100
DP - CA05 - Dos Crimes contra a Administração Pública (arts. 312 ao 359-H)	Crimes contra a Administração Pública (arts. 312 a 359-H)	100
DP - CA06 - Dos Crimes contra a Administração Pública (arts. 312 ao 359-H)	Crimes contra a Administração Pública (arts. 312 a 359-H)	100
DP - CA07 - Dos Crimes contra a Administração Pública (arts. 312 ao 359-H)	Crimes contra a Administração Pública (arts. 312 a 359-H)	100
DP - CA08 - Dos Crimes contra a Administração Pública (arts. 312 ao 359-H)	Crimes contra a Administração Pública (arts. 312 a 359-H)	100
DP - CA09 - Dos Crimes contra a Pessoa (arts. 121 ao 154-B)	Crimes contra a Pessoa (arts. 121 a 154-B)	100
DP - CA10 - Dos Crimes contra a Pessoa (arts. 121 ao 154-B)	Crimes contra a Pessoa (arts. 121 a 154-B)	100
DP - CA11 - Dos Crimes contra a Pessoa (arts. 121 ao 154-B)	Crimes contra a Pessoa (arts. 121 a 154-B)	100
DP - CA12 - Dos Crimes contra a Pessoa (arts. 121 ao 154-B)	Crimes contra a Pessoa (arts. 121 a 154-B)	100
DP - CA13 - Dos Crimes contra o Patrimônio (arts. 155 ao 183)	Crimes contra o Patrimônio (arts. 155 a 183)	100
DP - CA14 - Dos Crimes contra o Patrimônio (arts. 155 ao 183)	Crimes contra o Patrimônio (arts. 155 a 183)	100
DP - CA15 - Dos Crimes contra o Patrimônio (arts. 155 ao 183)	Crimes contra o Patrimônio (arts. 155 a 183)	100
DP - CA16 - Dos Crimes contra o Patrimônio (arts. 155 ao 183)	Crimes contra o Patrimônio (arts. 155 a 183)	60
DP - CA17 - Lei Penal	Lei Penal	100
DP - CA18 - Lei Penal	Lei Penal	100
DP - CA19 - Lei Penal	Lei Penal	86
DP - CA20 - Das Penas (arts. 32 ao 99)	Das Penas (arts. 32 a 99)	100
DP - CA21 - Das Penas (arts. 32 ao 99)	Das Penas (arts. 32 a 99)	100
DP - CA22 - Das Penas (arts. 32 ao 99)	Das Penas (arts. 32 a 99)	100
DP - CA23 - Dos Crimes contra a Dignidade Sexual (arts. 213 ao 234)	Crimes contra a Dignidade Sexual (arts. 213 a 234)	100
DP - CA24 - Dos Crimes contra a Dignidade Sexual (arts. 213 ao 234)	Crimes contra a Dignidade Sexual (arts. 213 a 234)	33
DP - CA25 - Princípios de Direito Penal	Princípios de Direito Penal	100
DP - CA26 - Princípios de Direito Penal	Princípios de Direito Penal	23
DP - CA27 - Dos Crimes contra a Fé Pública	Crimes contra a Fé Pública (arts. 289 a 311-A)	100
DP - CA28 - Jurisprudência dos Tribunais Superiores em Matéria Penal	Jurisprudência dos Tribunais Superiores	100
DP - CA29 - Da extinção da punibilidade (arts. 107 a 120 do CP)	Da Extinção da Punibilidade (arts. 107 a 120)	100
DP - CA30 - Dos Crimes contra a Incolumidade Pública, Conceitos, Da Ação Penal	Incolumidade Pública; Conceitos, Objeto e Teorias; Da Ação Penal	96
DP - CA31 - Paz Pública, Sentimento Religioso, Família, Propriedade Imaterial, Org. Trabalho, Estado Democrático	Paz Pública; Sentimento Religioso; Família; Propriedade Imaterial; Org. Trabalho; Estado Democrático	72
DPP - CA01 - Da Prova (arts. 155 ao 250 do CPP)	Da Prova (arts. 155 a 250)	100
DPP - CA02 - Da Prova (arts. 155 ao 250 do CPP)	Da Prova (arts. 155 a 250)	100
DPP - CA03 - Da Prova (arts. 155 ao 250 do CPP)	Da Prova (arts. 155 a 250)	100
DPP - CA04 - Da Prova (arts. 155 ao 250 do CPP)	Da Prova (arts. 155 a 250)	74
DPP - CA05 - Da Prisão, das Medidas Cautelares e da Liberdade Provisória (arts. 282 ao 350 do CPP)	Da Prisão, Medidas Cautelares e Liberdade (arts. 282 a 350)	100
DPP - CA06 - Da Prisão, das Medidas Cautelares e da Liberdade Provisória (arts. 282 ao 350 do CPP)	Da Prisão, Medidas Cautelares e Liberdade (arts. 282 a 350)	100
DPP - CA07 - Da Prisão, das Medidas Cautelares e da Liberdade Provisória (arts. 282 ao 350 do CPP)	Da Prisão, Medidas Cautelares e Liberdade (arts. 282 a 350)	100
DPP - CA08 - Da Prisão, das Medidas Cautelares e da Liberdade Provisória (arts. 282 ao 350 do CPP)	Da Prisão, Medidas Cautelares e Liberdade (arts. 282 a 350)	51
DPP - CA09 - Inquérito Policial (arts. 4º ao 23 do CPP)	Inquérito Policial (arts. 4º a 23)	100
DPP - CA10 - Inquérito Policial (arts. 4º ao 23 do CPP)	Inquérito Policial (arts. 4º a 23)	100
DPP - CA11 - Inquérito Policial (arts. 4º ao 23 do CPP)	Inquérito Policial (arts. 4º a 23)	27
DPP - CA12 - Da Ação Penal (arts. 24 ao 62)	Da Ação Penal (arts. 24 a 62)	100
DPP - CA13 - Da Ação Penal (arts. 24 ao 62)	Da Ação Penal (arts. 24 a 62)	100
DPP - CA14 - Da Ação Penal (arts. 24 ao 62)	Da Ação Penal (arts. 24 a 62)	57
DPP - CA15 - Competência Processual Penal	Competência Processual Penal	92
DPP - CA16 - Jurisprudência dos Tribunais Superiores em Matéria Processual Penal	Jurisprudência dos Tribunais Superiores	100
DPP - CA17 - Jurisprudência dos Tribunais Superiores em Matéria Processual Penal	Jurisprudência dos Tribunais Superiores	100
DPP - CA18 - Jurisprudência dos Tribunais Superiores em Matéria Processual Penal	Jurisprudência dos Tribunais Superiores	100
DPP - CA19 - Recursos e sucedâneos Recursais Criminais	Recursos e Sucedâneos Recursais Criminais	100
DPP - CA20 - Recursos e sucedâneos Recursais Criminais	Recursos e Sucedâneos Recursais Criminais	80
DPP - CA21 - Processos Criminais em Espécie	Processos Criminais em Espécie	100
DPP - CA22 - Processos Criminais em Espécie	Processos Criminais em Espécie	89
DPP - CA23 - Processo Penal, seus Sistemas e Princípios	Processo Penal, seus Sistemas e Princípios	78
DPP - CA24 - Das Questões e Processos Incidentes	Questões e Processos Incidentes (arts. 92 a 154)	74
DPP - CA25 - Aplicação da Lei Processual Penal	Aplicação da Lei Processual Penal	39
DPP - CA26 - Sujeitos do Processo Penal	Sujeitos do Processo Penal (arts. 251 a 281)	60
DPP - CA27 - Demais Tópicos Processuais e Questões Variadas	Demais Tópicos e Questões Variadas	48
DPP - CA28 - Da Comunicação dos Atos Processuais; Nulidades Processuais; Da Ação Civil Ex Delicto	Comunicação dos Atos; Nulidades; Ação Civil Ex Delicto	100
DPP - CA29 - Juiz das Garantias; Das Disposições Gerais; Das Medidas Protetivas de Urgência	Juiz das Garantias; Disposições Gerais; Medidas Protetivas	10
DPM - CA01 - Parte Geral (arts. 1º ao 135 do CPM)	Parte Geral (arts. 1º a 135)	100
DPM - CA02 - Parte Geral (arts. 1º ao 135 do CPM)	Parte Geral (arts. 1º a 135)	100
DPM - CA03 - Parte Geral (arts. 1º ao 135 do CPM)	Parte Geral (arts. 1º a 135)	100
DPM - CA04 - Parte Geral (arts. 1º ao 135 do CPM)	Parte Geral (arts. 1º a 135)	100
DPM - CA05 - Parte Especial (arts. 136 ao 408 do CPM)	Parte Especial (arts. 136 a 408)	100
DPM - CA06 - Parte Especial (arts. 136 ao 408 do CPM)	Parte Especial (arts. 136 a 408)	100
DPM - CA07 - Parte Especial (arts. 136 ao 408 do CPM)	Parte Especial (arts. 136 a 408)	100
DPM - CA08 - Parte Especial (arts. 136 ao 408 do CPM)	Parte Especial (arts. 136 a 408)	100
DPM - CA09 - Jurisprudência dos Tribunais Superiores em Matéria Penal Militar	Jurisprudência dos Tribunais Superiores	21
DPPM - CA01 - Do Inquérito Policial Militar (arts. 9º ao 28 do CPPM)	Inquérito Policial Militar (arts. 9º a 28)	100
DPPM - CA02 - Do Inquérito Policial Militar (arts. 9º ao 28 do CPPM)	Inquérito Policial Militar (arts. 9º a 28)	100
DPPM - CA03 - Do Inquérito Policial Militar (arts. 9º ao 28 do CPPM)	Inquérito Policial Militar (arts. 9º a 28)	34
DPPM - CA04 - Da Prisão e da Liberdade Provisória (arts. 220 ao 276 do CPPM)	Prisão e Liberdade Provisória (arts. 220 a 276)	100
DPPM - CA05 - Da Prisão e da Liberdade Provisória (arts. 220 ao 276 do CPPM)	Prisão e Liberdade Provisória (arts. 220 a 276)	11
DPPM - CA06 - Dos Processos em Espécie (arts. 384 ao 498 do CPPM)	Processos em Espécie (arts. 384 a 498)	95
DPPM - CA07 - Do Foro e da Competência da Justiça Militar (arts. 82 ao 121 do CPPM)	Foro e Competência da Justiça Militar (arts. 82 a 121)	100
DPPM - CA08 - Da Ação Penal Militar e da Denúncia (arts. 29 ao 33 e 77 ao 81 do CPPM)	Ação Penal Militar e Denúncia (arts. 29 a 33 e 77 a 81)	85
DPPM - CA09 - Da Polícia Judiciária Militar (arts. 7º ao 8º do CPPM)	Polícia Judiciária Militar (arts. 7º a 8º)	55
DPPM - CA10 - Dos Atos Probatórios (arts. 294 ao 383)	Dos Atos Probatórios (arts. 294 a 383)	57
DPPM - CA11 - Das Medidas Preventivas e Assecuratórias (arts. 170 ao 219)	Medidas Preventivas e Assecuratórias (arts. 170 a 219)	41
DPPM - CA12 - Da Lei Processual Penal Militar; Dos Sujeitos	Lei Processual Penal Militar; Sujeitos do Processo Militar	100
DPPM - CA13 - Dos Recursos; Das Questões Prejudiciais e dos Incidentes; Do Processo Penal Militar em Geral	Recursos; Questões Prejudiciais; Processo Penal Militar em Geral	100
DPPM - CA14 - Das Nulidades; Da Citação, Intimação e Notificação; Da Execução de Sentença Penal Militar; Da Justiça Militar e Jurisprudência	Nulidades; Citação/Intimação; Execução de Sentença; Justiça Militar / Jurisprudência	74
IN - CA01 - Suítes de Escritório	Suítes de Escritório	100
IN - CA02 - Suítes de Escritório	Suítes de Escritório	100
IN - CA03 - Suítes de Escritório	Suítes de Escritório	100
IN - CA04 - Suítes de Escritório	Suítes de Escritório	100
IN - CA05 - Internet	Internet	100
IN - CA06 - Internet	Internet	100
IN - CA07 - Internet	Internet	100
IN - CA08 - Internet	Internet	100
IN - CA09 - Sistemas Operacionais	Sistemas Operacionais	100
IN - CA10 - Sistemas Operacionais	Sistemas Operacionais	100
IN - CA11 - Sistemas Operacionais	Sistemas Operacionais	100
IN - CA12 - Sistemas Operacionais	Sistemas Operacionais	100
IN - CA13 - Segurança da Informação	Segurança da Informação	100
IN - CA14 - Segurança da Informação	Segurança da Informação	100
IN - CA15 - Segurança da Informação	Segurança da Informação	100
IN - CA16 - Segurança da Informação	Segurança da Informação	100
IN - CA17 - Hardware	Hardware	100
IN - CA18 - Hardware	Hardware	100
IN - CA19 - Hardware	Hardware	100
IN - CA20 - Hardware	Hardware	100
IN - CA21 - Redes de Computadores	Redes de Computadores	100
IN - CA22 - Redes de Computadores	Redes de Computadores	100
IN - CA23 - Redes de Computadores	Redes de Computadores	100
IN - CA24 - Extensão de Arquivos	Extensão de Arquivos	100
IN - CA25 - Conceitos Gerais e Outros Tópicos	Conceitos Gerais e Introdução; Outros Tópicos de Informática	100
IN - CA26 - Compactadores e Descompactadores, Sem Classificação, Adobe PDF	Compactadores; Sem Classificação; Adobe PDF	97
RL - CA01 - Lógica de Proposições	Lógica de Proposições	100
RL - CA02 - Lógica de Proposições	Lógica de Proposições	100
RL - CA03 - Lógica de Proposições	Lógica de Proposições	100
RL - CA04 - Lógica de Proposições	Lógica de Proposições	100
RL - CA05 - Sequências de Números, Figuras, Letras e Palavras	Sequências de Números, Figuras, Letras e Palavras	100
RL - CA06 - Sequências de Números, Figuras, Letras e Palavras	Sequências de Números, Figuras, Letras e Palavras	100
RL - CA07 - Sequências de Números, Figuras, Letras e Palavras	Sequências de Números, Figuras, Letras e Palavras	100
RL - CA08 - Sequências de Números, Figuras, Letras e Palavras	Sequências de Números, Figuras, Letras e Palavras	100
RL - CA09 - Sem Classificação	Sem Classificação	100
RL - CA10 - Sem Classificação	Sem Classificação	100
RL - CA11 - Outros exercícios de lógica	Outros Exercícios de Lógica	100
RL - CA12 - Outros exercícios de lógica	Outros Exercícios de Lógica	95
RL - CA13 - Exercícios envolvendo datas e calendários	Exercícios Envolvendo Datas e Calendários	100
RL - CA14 - Orientação no plano, no espaço e no tempo	Orientação no Plano, no Espaço e no Tempo	100
RL - CA15 - Princípio da Casa dos Pombos	Princípio da Casa dos Pombos	100
RL - CA16 - Primeira Ordem, Sudoku e Jogos, Balança de Pratos, Planificação de Sólidos, Parentesco, Palitos	Lógica de 1ª Ordem; Sudoku; Balança; Planificação; Parentesco; Palitos	100
RL - CA17 - Primeira Ordem, Sudoku e Jogos, Balança de Pratos, Planificação de Sólidos, Parentesco, Palitos	Lógica de 1ª Ordem; Sudoku; Balança; Planificação; Parentesco; Palitos	57`;

const lines = rawData.trim().split('\n').slice(1);
const notebooks = lines.map((line, index) => {
  const [name, topics, countStr] = line.split('\t');
  const codeMatch = name.match(/^([A-Z]+)\s*-\s*CA(\d+)/);
  const subjectCode = codeMatch ? codeMatch[1] : name.split(' ')[0];
  const orderNumber = codeMatch ? parseInt(codeMatch[2], 10) : index + 1;
  const questionsCount = parseInt(countStr.trim(), 10) || 100;

  return {
    id: `nb-${index + 1}`,
    subject_code: subjectCode,
    name: name.trim(),
    topics: topics ? topics.trim() : '',
    questions_count: questionsCount,
    display_order: orderNumber,
  };
});

const fileContent = `export interface NotebookItem {
  id: string;
  subject_code: string; // 'LP', 'DC', 'DP', 'RL', 'DPP', 'DPM', 'DPPM', 'IN'
  name: string;
  topics: string;
  questions_count: number;
  display_order: number;
}

export const INITIAL_NOTEBOOKS: NotebookItem[] = ${JSON.stringify(notebooks, null, 2)};
`;

fs.writeFileSync(path.join(process.cwd(), 'src/data/initialNotebooks.ts'), fileContent, 'utf-8');
console.log(`Generated ${notebooks.length} notebooks successfully!`);
