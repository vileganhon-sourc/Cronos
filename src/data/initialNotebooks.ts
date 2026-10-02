export interface NotebookItem {
  id: string;
  subject_code: string; // 'LP', 'DC', 'DP', 'RL', 'DPP', 'DPM', 'DPPM', 'IN', 'DA'
  name: string;
  topics: string;
  questions_count: number;
  display_order: number;
  questions_solved?: number;
  questions_correct?: number;
  is_completed?: boolean;
  // Campos do Modo Evolução & Controle de Aprendizado (TEC Concursos)
  accuracy_percentage?: number;
  learning_status?: 'novo' | 'em_estudo' | 'refazer_erros' | 'stand_by' | 'agrupado' | 'concluido';
  pass_count?: number; // 1 = 1ª Passagem, 2 = 2ª Passagem, 3 = 3ª Passagem...
  current_stage?: 'initial_run' | 'clearing_errors' | 'second_pass_pending' | 'stand_by' | 'agrupado';
  pass_history?: Array<{
    pass_number: number;
    accuracy: number;
    date: string;
    stage_label: string;
    feedback?: string;
  }>;
  group_level?: number; // 0 = Base, 1 = Nível 1, 2 = Nível 2...
  merged_from_ids?: string[];
  is_grouped?: boolean;
  last_feedback?: string;
  updated_at?: string;
}

export const INITIAL_NOTEBOOKS: NotebookItem[] = [
  {
    "id": "nb-1",
    "subject_code": "LP",
    "name": "LP - CA01 - Interpretação de Textos",
    "topics": "Interpretação de Textos (Compreensão)",
    "questions_count": 100,
    "display_order": 1
  },
  {
    "id": "nb-2",
    "subject_code": "LP",
    "name": "LP - CA02 - Interpretação de Textos",
    "topics": "Interpretação de Textos (Compreensão)",
    "questions_count": 100,
    "display_order": 2
  },
  {
    "id": "nb-3",
    "subject_code": "LP",
    "name": "LP - CA03 - Interpretação de Textos",
    "topics": "Interpretação de Textos (Compreensão)",
    "questions_count": 100,
    "display_order": 3
  },
  {
    "id": "nb-4",
    "subject_code": "LP",
    "name": "LP - CA04 - Interpretação de Textos",
    "topics": "Interpretação de Textos (Compreensão)",
    "questions_count": 100,
    "display_order": 4
  },
  {
    "id": "nb-5",
    "subject_code": "LP",
    "name": "LP - CA05 - Morfologia",
    "topics": "Morfologia",
    "questions_count": 100,
    "display_order": 5
  },
  {
    "id": "nb-6",
    "subject_code": "LP",
    "name": "LP - CA06 - Morfologia",
    "topics": "Morfologia",
    "questions_count": 100,
    "display_order": 6
  },
  {
    "id": "nb-7",
    "subject_code": "LP",
    "name": "LP - CA07 - Morfologia",
    "topics": "Morfologia",
    "questions_count": 100,
    "display_order": 7
  },
  {
    "id": "nb-8",
    "subject_code": "LP",
    "name": "LP - CA08 - Morfologia",
    "topics": "Morfologia",
    "questions_count": 100,
    "display_order": 8
  },
  {
    "id": "nb-9",
    "subject_code": "LP",
    "name": "LP - CA09 - Semântica",
    "topics": "Semântica",
    "questions_count": 100,
    "display_order": 9
  },
  {
    "id": "nb-10",
    "subject_code": "LP",
    "name": "LP - CA10 - Semântica",
    "topics": "Semântica",
    "questions_count": 100,
    "display_order": 10
  },
  {
    "id": "nb-11",
    "subject_code": "LP",
    "name": "LP - CA11 - Semântica",
    "topics": "Semântica",
    "questions_count": 100,
    "display_order": 11
  },
  {
    "id": "nb-12",
    "subject_code": "LP",
    "name": "LP - CA12 - Semântica",
    "topics": "Semântica",
    "questions_count": 100,
    "display_order": 12
  },
  {
    "id": "nb-13",
    "subject_code": "LP",
    "name": "LP - CA13 - Sintaxe",
    "topics": "Sintaxe",
    "questions_count": 100,
    "display_order": 13
  },
  {
    "id": "nb-14",
    "subject_code": "LP",
    "name": "LP - CA14 - Sintaxe",
    "topics": "Sintaxe",
    "questions_count": 100,
    "display_order": 14
  },
  {
    "id": "nb-15",
    "subject_code": "LP",
    "name": "LP - CA15 - Sintaxe",
    "topics": "Sintaxe",
    "questions_count": 100,
    "display_order": 15
  },
  {
    "id": "nb-16",
    "subject_code": "LP",
    "name": "LP - CA16 - Sintaxe",
    "topics": "Sintaxe",
    "questions_count": 100,
    "display_order": 16
  },
  {
    "id": "nb-17",
    "subject_code": "LP",
    "name": "LP - CA17 - Reescrita de Frases, substituição de palavras ou trechos do texto",
    "topics": "Reescrita de Frases. Substituição de Palavras ou Trechos",
    "questions_count": 100,
    "display_order": 17
  },
  {
    "id": "nb-18",
    "subject_code": "LP",
    "name": "LP - CA18 - Reescrita de Frases, substituição de palavras ou trechos do texto",
    "topics": "Reescrita de Frases. Substituição de Palavras ou Trechos",
    "questions_count": 100,
    "display_order": 18
  },
  {
    "id": "nb-19",
    "subject_code": "LP",
    "name": "LP - CA19 - Reescrita de Frases, substituição de palavras ou trechos do texto",
    "topics": "Reescrita de Frases. Substituição de Palavras ou Trechos",
    "questions_count": 100,
    "display_order": 19
  },
  {
    "id": "nb-20",
    "subject_code": "LP",
    "name": "LP - CA20 - Reescrita de Frases, substituição de palavras ou trechos do texto",
    "topics": "Reescrita de Frases. Substituição de Palavras ou Trechos",
    "questions_count": 100,
    "display_order": 20
  },
  {
    "id": "nb-21",
    "subject_code": "LP",
    "name": "LP - CA21 - Ortografia",
    "topics": "Ortografia",
    "questions_count": 100,
    "display_order": 21
  },
  {
    "id": "nb-22",
    "subject_code": "LP",
    "name": "LP - CA22 - Ortografia",
    "topics": "Ortografia",
    "questions_count": 100,
    "display_order": 22
  },
  {
    "id": "nb-23",
    "subject_code": "LP",
    "name": "LP - CA23 - Ortografia",
    "topics": "Ortografia",
    "questions_count": 100,
    "display_order": 23
  },
  {
    "id": "nb-24",
    "subject_code": "LP",
    "name": "LP - CA24 - Regência",
    "topics": "Regência",
    "questions_count": 100,
    "display_order": 24
  },
  {
    "id": "nb-25",
    "subject_code": "LP",
    "name": "LP - CA25 - Regência",
    "topics": "Regência",
    "questions_count": 100,
    "display_order": 25
  },
  {
    "id": "nb-26",
    "subject_code": "LP",
    "name": "LP - CA26 - Regência",
    "topics": "Regência",
    "questions_count": 100,
    "display_order": 26
  },
  {
    "id": "nb-27",
    "subject_code": "LP",
    "name": "LP - CA27 - Pontuação",
    "topics": "Pontuação (Ponto, Vírgula, Travessão, Aspas, Parênteses)",
    "questions_count": 100,
    "display_order": 27
  },
  {
    "id": "nb-28",
    "subject_code": "LP",
    "name": "LP - CA28 - Pontuação",
    "topics": "Pontuação (Ponto, Vírgula, Travessão, Aspas, Parênteses)",
    "questions_count": 100,
    "display_order": 28
  },
  {
    "id": "nb-29",
    "subject_code": "LP",
    "name": "LP - CA29 - Pontuação",
    "topics": "Pontuação (Ponto, Vírgula, Travessão, Aspas, Parênteses)",
    "questions_count": 100,
    "display_order": 29
  },
  {
    "id": "nb-30",
    "subject_code": "LP",
    "name": "LP - CA30 - Coerência e Coesão",
    "topics": "Coerência. Coesão (Anáfora, Catáfora, Conectores)",
    "questions_count": 100,
    "display_order": 30
  },
  {
    "id": "nb-31",
    "subject_code": "LP",
    "name": "LP - CA31 - Coerência e Coesão",
    "topics": "Coerência. Coesão (Anáfora, Catáfora, Conectores)",
    "questions_count": 100,
    "display_order": 31
  },
  {
    "id": "nb-32",
    "subject_code": "LP",
    "name": "LP - CA32 - Coerência e Coesão",
    "topics": "Coerência. Coesão (Anáfora, Catáfora, Conectores)",
    "questions_count": 100,
    "display_order": 32
  },
  {
    "id": "nb-33",
    "subject_code": "LP",
    "name": "LP - CA33 - Concordância (Verbal e Nominal)",
    "topics": "Concordância (Verbal e Nominal)",
    "questions_count": 100,
    "display_order": 33
  },
  {
    "id": "nb-34",
    "subject_code": "LP",
    "name": "LP - CA34 - Concordância (Verbal e Nominal)",
    "topics": "Concordância (Verbal e Nominal)",
    "questions_count": 100,
    "display_order": 34
  },
  {
    "id": "nb-35",
    "subject_code": "LP",
    "name": "LP - CA35 - Concordância (Verbal e Nominal)",
    "topics": "Concordância (Verbal e Nominal)",
    "questions_count": 100,
    "display_order": 35
  },
  {
    "id": "nb-36",
    "subject_code": "LP",
    "name": "LP - CA36 - Interpretação e Gramática",
    "topics": "Outras Questões e Questões Mescladas",
    "questions_count": 100,
    "display_order": 36
  },
  {
    "id": "nb-37",
    "subject_code": "LP",
    "name": "LP - CA37 - Interpretação e Gramática",
    "topics": "Outras Questões e Questões Mescladas",
    "questions_count": 100,
    "display_order": 37
  },
  {
    "id": "nb-38",
    "subject_code": "LP",
    "name": "LP - CA38 - Linguagem",
    "topics": "Linguagem",
    "questions_count": 100,
    "display_order": 38
  },
  {
    "id": "nb-39",
    "subject_code": "LP",
    "name": "LP - CA39 - Tipologia e Gênero Textual",
    "topics": "Tipologia e Gênero Textual",
    "questions_count": 100,
    "display_order": 39
  },
  {
    "id": "nb-40",
    "subject_code": "LP",
    "name": "LP - CA40 - Clareza e Correção",
    "topics": "Clareza e Correção",
    "questions_count": 100,
    "display_order": 40
  },
  {
    "id": "nb-41",
    "subject_code": "LP",
    "name": "LP - CA41 - Colocação Pronominal",
    "topics": "Colocação Pronominal",
    "questions_count": 100,
    "display_order": 41
  },
  {
    "id": "nb-42",
    "subject_code": "LP",
    "name": "LP - CA42 - Fonética, Vozes, Vocábulo Que, Partícula Se",
    "topics": "Fonética e Separação Silábica; Vozes; Vocábulo Que; Partícula Se",
    "questions_count": 100,
    "display_order": 42
  },
  {
    "id": "nb-43",
    "subject_code": "LP",
    "name": "LP - CA43 - Tipos de Discurso, Vocábulo Como, Paralelismo",
    "topics": "Tipos de Discurso; Vocábulo Como; Paralelismo",
    "questions_count": 80,
    "display_order": 43
  },
  {
    "id": "nb-44",
    "subject_code": "DC",
    "name": "DC - CA01 - Dos Direitos e Garantias Fundamentais (arts. 5º ao 17)",
    "topics": "Dos Direitos e Garantias Fundamentais (arts. 5º a 17)",
    "questions_count": 100,
    "display_order": 1
  },
  {
    "id": "nb-45",
    "subject_code": "DC",
    "name": "DC - CA02 - Dos Direitos e Garantias Fundamentais (arts. 5º ao 17)",
    "topics": "Dos Direitos e Garantias Fundamentais (arts. 5º a 17)",
    "questions_count": 100,
    "display_order": 2
  },
  {
    "id": "nb-46",
    "subject_code": "DC",
    "name": "DC - CA03 - Dos Direitos e Garantias Fundamentais (arts. 5º ao 17)",
    "topics": "Dos Direitos e Garantias Fundamentais (arts. 5º a 17)",
    "questions_count": 100,
    "display_order": 3
  },
  {
    "id": "nb-47",
    "subject_code": "DC",
    "name": "DC - CA04 - Dos Direitos e Garantias Fundamentais (arts. 5º ao 17)",
    "topics": "Dos Direitos e Garantias Fundamentais (arts. 5º a 17)",
    "questions_count": 100,
    "display_order": 4
  },
  {
    "id": "nb-48",
    "subject_code": "DC",
    "name": "DC - CA05 - Da Organização do Estado (arts. 18 ao 43)",
    "topics": "Da Organização do Estado (arts. 18 a 43)",
    "questions_count": 100,
    "display_order": 5
  },
  {
    "id": "nb-49",
    "subject_code": "DC",
    "name": "DC - CA06 - Da Organização do Estado (arts. 18 ao 43)",
    "topics": "Da Organização do Estado (arts. 18 a 43)",
    "questions_count": 100,
    "display_order": 6
  },
  {
    "id": "nb-50",
    "subject_code": "DC",
    "name": "DC - CA07 - Da Organização do Estado (arts. 18 ao 43)",
    "topics": "Da Organização do Estado (arts. 18 a 43)",
    "questions_count": 100,
    "display_order": 7
  },
  {
    "id": "nb-51",
    "subject_code": "DC",
    "name": "DC - CA08 - Da Organização do Estado (arts. 18 ao 43)",
    "topics": "Da Organização do Estado (arts. 18 a 43)",
    "questions_count": 100,
    "display_order": 8
  },
  {
    "id": "nb-52",
    "subject_code": "DC",
    "name": "DC - CA09 - Da Organização dos Poderes (arts. 44 ao 135)",
    "topics": "Da Organização dos Poderes (arts. 44 a 135)",
    "questions_count": 100,
    "display_order": 9
  },
  {
    "id": "nb-53",
    "subject_code": "DC",
    "name": "DC - CA10 - Da Organização dos Poderes (arts. 44 ao 135)",
    "topics": "Da Organização dos Poderes (arts. 44 a 135)",
    "questions_count": 100,
    "display_order": 10
  },
  {
    "id": "nb-54",
    "subject_code": "DC",
    "name": "DC - CA11 - Da Organização dos Poderes (arts. 44 ao 135)",
    "topics": "Da Organização dos Poderes (arts. 44 a 135)",
    "questions_count": 100,
    "display_order": 11
  },
  {
    "id": "nb-55",
    "subject_code": "DC",
    "name": "DC - CA12 - Da Organização dos Poderes (arts. 44 ao 135)",
    "topics": "Da Organização dos Poderes (arts. 44 a 135)",
    "questions_count": 100,
    "display_order": 12
  },
  {
    "id": "nb-56",
    "subject_code": "DC",
    "name": "DC - CA13 - Defesa do Estado e das Instituições Democráticas (arts. 136 ao 144)",
    "topics": "Defesa do Estado e das Instituições Democráticas (arts. 136 a 144)",
    "questions_count": 100,
    "display_order": 13
  },
  {
    "id": "nb-57",
    "subject_code": "DC",
    "name": "DC - CA14 - Defesa do Estado e das Instituições Democráticas (arts. 136 ao 144)",
    "topics": "Defesa do Estado e das Instituições Democráticas (arts. 136 a 144)",
    "questions_count": 100,
    "display_order": 14
  },
  {
    "id": "nb-58",
    "subject_code": "DC",
    "name": "DC - CA15 - Defesa do Estado e das Instituições Democráticas (arts. 136 ao 144)",
    "topics": "Defesa do Estado e das Instituições Democráticas (arts. 136 a 144)",
    "questions_count": 100,
    "display_order": 15
  },
  {
    "id": "nb-59",
    "subject_code": "DC",
    "name": "DC - CA16 - Defesa do Estado e das Instituições Democráticas (arts. 136 ao 144)",
    "topics": "Defesa do Estado e das Instituições Democráticas (arts. 136 a 144)",
    "questions_count": 100,
    "display_order": 16
  },
  {
    "id": "nb-60",
    "subject_code": "DC",
    "name": "DC - CA17 - Teoria do Direito Constitucional",
    "topics": "Teoria do Direito Constitucional",
    "questions_count": 100,
    "display_order": 17
  },
  {
    "id": "nb-61",
    "subject_code": "DC",
    "name": "DC - CA18 - Teoria do Direito Constitucional",
    "topics": "Teoria do Direito Constitucional",
    "questions_count": 100,
    "display_order": 18
  },
  {
    "id": "nb-62",
    "subject_code": "DC",
    "name": "DC - CA19 - Teoria do Direito Constitucional",
    "topics": "Teoria do Direito Constitucional",
    "questions_count": 100,
    "display_order": 19
  },
  {
    "id": "nb-63",
    "subject_code": "DC",
    "name": "DC - CA20 - Teoria do Direito Constitucional",
    "topics": "Teoria do Direito Constitucional",
    "questions_count": 100,
    "display_order": 20
  },
  {
    "id": "nb-64",
    "subject_code": "DC",
    "name": "DC - CA21 - Ordem Social (arts. 193 ao 232)",
    "topics": "Ordem Social (arts. 193 a 232)",
    "questions_count": 100,
    "display_order": 21
  },
  {
    "id": "nb-65",
    "subject_code": "DC",
    "name": "DC - CA22 - Ordem Social (arts. 193 ao 232)",
    "topics": "Ordem Social (arts. 193 a 232)",
    "questions_count": 100,
    "display_order": 22
  },
  {
    "id": "nb-66",
    "subject_code": "DC",
    "name": "DC - CA23 - Ordem Social (arts. 193 ao 232)",
    "topics": "Ordem Social (arts. 193 a 232)",
    "questions_count": 100,
    "display_order": 23
  },
  {
    "id": "nb-67",
    "subject_code": "DC",
    "name": "DC - CA24 - Ordem Social (arts. 193 ao 232)",
    "topics": "Ordem Social (arts. 193 a 232)",
    "questions_count": 100,
    "display_order": 24
  },
  {
    "id": "nb-68",
    "subject_code": "DC",
    "name": "DC - CA25 - Dos Princípios Fundamentais da Constituição (arts. 1º ao 4º)",
    "topics": "Dos Princípios Fundamentais (arts. 1º a 4º)",
    "questions_count": 100,
    "display_order": 25
  },
  {
    "id": "nb-69",
    "subject_code": "DC",
    "name": "DC - CA26 - Dos Princípios Fundamentais da Constituição (arts. 1º ao 4º)",
    "topics": "Dos Princípios Fundamentais (arts. 1º a 4º)",
    "questions_count": 100,
    "display_order": 26
  },
  {
    "id": "nb-70",
    "subject_code": "DC",
    "name": "DC - CA27 - Dos Princípios Fundamentais da Constituição (arts. 1º ao 4º)",
    "topics": "Dos Princípios Fundamentais (arts. 1º a 4º)",
    "questions_count": 100,
    "display_order": 27
  },
  {
    "id": "nb-71",
    "subject_code": "DC",
    "name": "DC - CA28 - Jurisprudência dos Tribunais Superiores em Matéria Constitucional",
    "topics": "Jurisprudência dos Tribunais Superiores",
    "questions_count": 100,
    "display_order": 28
  },
  {
    "id": "nb-72",
    "subject_code": "DC",
    "name": "DC - CA29 - Jurisprudência dos Tribunais Superiores em Matéria Constitucional",
    "topics": "Jurisprudência dos Tribunais Superiores",
    "questions_count": 100,
    "display_order": 29
  },
  {
    "id": "nb-73",
    "subject_code": "DC",
    "name": "DC - CA30 - Controle de Constitucionalidade",
    "topics": "Controle de Constitucionalidade",
    "questions_count": 100,
    "display_order": 30
  },
  {
    "id": "nb-74",
    "subject_code": "DC",
    "name": "DC - CA31 - Controle de Constitucionalidade",
    "topics": "Controle de Constitucionalidade",
    "questions_count": 100,
    "display_order": 31
  },
  {
    "id": "nb-75",
    "subject_code": "DC",
    "name": "DC - CA32 - Tributação e Orçamento, Da Ordem Econômica e Financeira, Das Disposições Gerais",
    "topics": "Tributação e Orçamento; Ordem Econômica e Financeira; Disposições Gerais",
    "questions_count": 100,
    "display_order": 32
  },
  {
    "id": "nb-76",
    "subject_code": "DP",
    "name": "DP - CA01 - Teoria do Crime",
    "topics": "Teoria do Crime",
    "questions_count": 100,
    "display_order": 1
  },
  {
    "id": "nb-77",
    "subject_code": "DP",
    "name": "DP - CA02 - Teoria do Crime",
    "topics": "Teoria do Crime",
    "questions_count": 100,
    "display_order": 2
  },
  {
    "id": "nb-78",
    "subject_code": "DP",
    "name": "DP - CA03 - Teoria do Crime",
    "topics": "Teoria do Crime",
    "questions_count": 100,
    "display_order": 3
  },
  {
    "id": "nb-79",
    "subject_code": "DP",
    "name": "DP - CA04 - Teoria do Crime",
    "topics": "Teoria do Crime",
    "questions_count": 100,
    "display_order": 4
  },
  {
    "id": "nb-80",
    "subject_code": "DP",
    "name": "DP - CA05 - Dos Crimes contra a Administração Pública (arts. 312 ao 359-H)",
    "topics": "Crimes contra a Administração Pública (arts. 312 a 359-H)",
    "questions_count": 100,
    "display_order": 5
  },
  {
    "id": "nb-81",
    "subject_code": "DP",
    "name": "DP - CA06 - Dos Crimes contra a Administração Pública (arts. 312 ao 359-H)",
    "topics": "Crimes contra a Administração Pública (arts. 312 a 359-H)",
    "questions_count": 100,
    "display_order": 6
  },
  {
    "id": "nb-82",
    "subject_code": "DP",
    "name": "DP - CA07 - Dos Crimes contra a Administração Pública (arts. 312 ao 359-H)",
    "topics": "Crimes contra a Administração Pública (arts. 312 a 359-H)",
    "questions_count": 100,
    "display_order": 7
  },
  {
    "id": "nb-83",
    "subject_code": "DP",
    "name": "DP - CA08 - Dos Crimes contra a Administração Pública (arts. 312 ao 359-H)",
    "topics": "Crimes contra a Administração Pública (arts. 312 a 359-H)",
    "questions_count": 100,
    "display_order": 8
  },
  {
    "id": "nb-84",
    "subject_code": "DP",
    "name": "DP - CA09 - Dos Crimes contra a Pessoa (arts. 121 ao 154-B)",
    "topics": "Crimes contra a Pessoa (arts. 121 a 154-B)",
    "questions_count": 100,
    "display_order": 9
  },
  {
    "id": "nb-85",
    "subject_code": "DP",
    "name": "DP - CA10 - Dos Crimes contra a Pessoa (arts. 121 ao 154-B)",
    "topics": "Crimes contra a Pessoa (arts. 121 a 154-B)",
    "questions_count": 100,
    "display_order": 10
  },
  {
    "id": "nb-86",
    "subject_code": "DP",
    "name": "DP - CA11 - Dos Crimes contra a Pessoa (arts. 121 ao 154-B)",
    "topics": "Crimes contra a Pessoa (arts. 121 a 154-B)",
    "questions_count": 100,
    "display_order": 11
  },
  {
    "id": "nb-87",
    "subject_code": "DP",
    "name": "DP - CA12 - Dos Crimes contra a Pessoa (arts. 121 ao 154-B)",
    "topics": "Crimes contra a Pessoa (arts. 121 a 154-B)",
    "questions_count": 100,
    "display_order": 12
  },
  {
    "id": "nb-88",
    "subject_code": "DP",
    "name": "DP - CA13 - Dos Crimes contra o Patrimônio (arts. 155 ao 183)",
    "topics": "Crimes contra o Patrimônio (arts. 155 a 183)",
    "questions_count": 100,
    "display_order": 13
  },
  {
    "id": "nb-89",
    "subject_code": "DP",
    "name": "DP - CA14 - Dos Crimes contra o Patrimônio (arts. 155 ao 183)",
    "topics": "Crimes contra o Patrimônio (arts. 155 a 183)",
    "questions_count": 100,
    "display_order": 14
  },
  {
    "id": "nb-90",
    "subject_code": "DP",
    "name": "DP - CA15 - Dos Crimes contra o Patrimônio (arts. 155 ao 183)",
    "topics": "Crimes contra o Patrimônio (arts. 155 a 183)",
    "questions_count": 100,
    "display_order": 15
  },
  {
    "id": "nb-91",
    "subject_code": "DP",
    "name": "DP - CA16 - Dos Crimes contra o Patrimônio (arts. 155 ao 183)",
    "topics": "Crimes contra o Patrimônio (arts. 155 a 183)",
    "questions_count": 60,
    "display_order": 16
  },
  {
    "id": "nb-92",
    "subject_code": "DP",
    "name": "DP - CA17 - Lei Penal",
    "topics": "Lei Penal",
    "questions_count": 100,
    "display_order": 17
  },
  {
    "id": "nb-93",
    "subject_code": "DP",
    "name": "DP - CA18 - Lei Penal",
    "topics": "Lei Penal",
    "questions_count": 100,
    "display_order": 18
  },
  {
    "id": "nb-94",
    "subject_code": "DP",
    "name": "DP - CA19 - Lei Penal",
    "topics": "Lei Penal",
    "questions_count": 86,
    "display_order": 19
  },
  {
    "id": "nb-95",
    "subject_code": "DP",
    "name": "DP - CA20 - Das Penas (arts. 32 ao 99)",
    "topics": "Das Penas (arts. 32 a 99)",
    "questions_count": 100,
    "display_order": 20
  },
  {
    "id": "nb-96",
    "subject_code": "DP",
    "name": "DP - CA21 - Das Penas (arts. 32 ao 99)",
    "topics": "Das Penas (arts. 32 a 99)",
    "questions_count": 100,
    "display_order": 21
  },
  {
    "id": "nb-97",
    "subject_code": "DP",
    "name": "DP - CA22 - Das Penas (arts. 32 ao 99)",
    "topics": "Das Penas (arts. 32 a 99)",
    "questions_count": 100,
    "display_order": 22
  },
  {
    "id": "nb-98",
    "subject_code": "DP",
    "name": "DP - CA23 - Dos Crimes contra a Dignidade Sexual (arts. 213 ao 234)",
    "topics": "Crimes contra a Dignidade Sexual (arts. 213 a 234)",
    "questions_count": 100,
    "display_order": 23
  },
  {
    "id": "nb-99",
    "subject_code": "DP",
    "name": "DP - CA24 - Dos Crimes contra a Dignidade Sexual (arts. 213 ao 234)",
    "topics": "Crimes contra a Dignidade Sexual (arts. 213 a 234)",
    "questions_count": 33,
    "display_order": 24
  },
  {
    "id": "nb-100",
    "subject_code": "DP",
    "name": "DP - CA25 - Princípios de Direito Penal",
    "topics": "Princípios de Direito Penal",
    "questions_count": 100,
    "display_order": 25
  },
  {
    "id": "nb-101",
    "subject_code": "DP",
    "name": "DP - CA26 - Princípios de Direito Penal",
    "topics": "Princípios de Direito Penal",
    "questions_count": 23,
    "display_order": 26
  },
  {
    "id": "nb-102",
    "subject_code": "DP",
    "name": "DP - CA27 - Dos Crimes contra a Fé Pública",
    "topics": "Crimes contra a Fé Pública (arts. 289 a 311-A)",
    "questions_count": 100,
    "display_order": 27
  },
  {
    "id": "nb-103",
    "subject_code": "DP",
    "name": "DP - CA28 - Jurisprudência dos Tribunais Superiores em Matéria Penal",
    "topics": "Jurisprudência dos Tribunais Superiores",
    "questions_count": 100,
    "display_order": 28
  },
  {
    "id": "nb-104",
    "subject_code": "DP",
    "name": "DP - CA29 - Da extinção da punibilidade (arts. 107 a 120 do CP)",
    "topics": "Da Extinção da Punibilidade (arts. 107 a 120)",
    "questions_count": 100,
    "display_order": 29
  },
  {
    "id": "nb-105",
    "subject_code": "DP",
    "name": "DP - CA30 - Dos Crimes contra a Incolumidade Pública, Conceitos, Da Ação Penal",
    "topics": "Incolumidade Pública; Conceitos, Objeto e Teorias; Da Ação Penal",
    "questions_count": 96,
    "display_order": 30
  },
  {
    "id": "nb-106",
    "subject_code": "DP",
    "name": "DP - CA31 - Paz Pública, Sentimento Religioso, Família, Propriedade Imaterial, Org. Trabalho, Estado Democrático",
    "topics": "Paz Pública; Sentimento Religioso; Família; Propriedade Imaterial; Org. Trabalho; Estado Democrático",
    "questions_count": 72,
    "display_order": 31
  },
  {
    "id": "nb-107",
    "subject_code": "DPP",
    "name": "DPP - CA01 - Da Prova (arts. 155 ao 250 do CPP)",
    "topics": "Da Prova (arts. 155 a 250)",
    "questions_count": 100,
    "display_order": 1
  },
  {
    "id": "nb-108",
    "subject_code": "DPP",
    "name": "DPP - CA02 - Da Prova (arts. 155 ao 250 do CPP)",
    "topics": "Da Prova (arts. 155 a 250)",
    "questions_count": 100,
    "display_order": 2
  },
  {
    "id": "nb-109",
    "subject_code": "DPP",
    "name": "DPP - CA03 - Da Prova (arts. 155 ao 250 do CPP)",
    "topics": "Da Prova (arts. 155 a 250)",
    "questions_count": 100,
    "display_order": 3
  },
  {
    "id": "nb-110",
    "subject_code": "DPP",
    "name": "DPP - CA04 - Da Prova (arts. 155 ao 250 do CPP)",
    "topics": "Da Prova (arts. 155 a 250)",
    "questions_count": 74,
    "display_order": 4
  },
  {
    "id": "nb-111",
    "subject_code": "DPP",
    "name": "DPP - CA05 - Da Prisão, das Medidas Cautelares e da Liberdade Provisória (arts. 282 ao 350 do CPP)",
    "topics": "Da Prisão, Medidas Cautelares e Liberdade (arts. 282 a 350)",
    "questions_count": 100,
    "display_order": 5
  },
  {
    "id": "nb-112",
    "subject_code": "DPP",
    "name": "DPP - CA06 - Da Prisão, das Medidas Cautelares e da Liberdade Provisória (arts. 282 ao 350 do CPP)",
    "topics": "Da Prisão, Medidas Cautelares e Liberdade (arts. 282 a 350)",
    "questions_count": 100,
    "display_order": 6
  },
  {
    "id": "nb-113",
    "subject_code": "DPP",
    "name": "DPP - CA07 - Da Prisão, das Medidas Cautelares e da Liberdade Provisória (arts. 282 ao 350 do CPP)",
    "topics": "Da Prisão, Medidas Cautelares e Liberdade (arts. 282 a 350)",
    "questions_count": 100,
    "display_order": 7
  },
  {
    "id": "nb-114",
    "subject_code": "DPP",
    "name": "DPP - CA08 - Da Prisão, das Medidas Cautelares e da Liberdade Provisória (arts. 282 ao 350 do CPP)",
    "topics": "Da Prisão, Medidas Cautelares e Liberdade (arts. 282 a 350)",
    "questions_count": 51,
    "display_order": 8
  },
  {
    "id": "nb-115",
    "subject_code": "DPP",
    "name": "DPP - CA09 - Inquérito Policial (arts. 4º ao 23 do CPP)",
    "topics": "Inquérito Policial (arts. 4º a 23)",
    "questions_count": 100,
    "display_order": 9
  },
  {
    "id": "nb-116",
    "subject_code": "DPP",
    "name": "DPP - CA10 - Inquérito Policial (arts. 4º ao 23 do CPP)",
    "topics": "Inquérito Policial (arts. 4º a 23)",
    "questions_count": 100,
    "display_order": 10
  },
  {
    "id": "nb-117",
    "subject_code": "DPP",
    "name": "DPP - CA11 - Inquérito Policial (arts. 4º ao 23 do CPP)",
    "topics": "Inquérito Policial (arts. 4º a 23)",
    "questions_count": 27,
    "display_order": 11
  },
  {
    "id": "nb-118",
    "subject_code": "DPP",
    "name": "DPP - CA12 - Da Ação Penal (arts. 24 ao 62)",
    "topics": "Da Ação Penal (arts. 24 a 62)",
    "questions_count": 100,
    "display_order": 12
  },
  {
    "id": "nb-119",
    "subject_code": "DPP",
    "name": "DPP - CA13 - Da Ação Penal (arts. 24 ao 62)",
    "topics": "Da Ação Penal (arts. 24 a 62)",
    "questions_count": 100,
    "display_order": 13
  },
  {
    "id": "nb-120",
    "subject_code": "DPP",
    "name": "DPP - CA14 - Da Ação Penal (arts. 24 ao 62)",
    "topics": "Da Ação Penal (arts. 24 a 62)",
    "questions_count": 57,
    "display_order": 14
  },
  {
    "id": "nb-121",
    "subject_code": "DPP",
    "name": "DPP - CA15 - Competência Processual Penal",
    "topics": "Competência Processual Penal",
    "questions_count": 92,
    "display_order": 15
  },
  {
    "id": "nb-122",
    "subject_code": "DPP",
    "name": "DPP - CA16 - Jurisprudência dos Tribunais Superiores em Matéria Processual Penal",
    "topics": "Jurisprudência dos Tribunais Superiores",
    "questions_count": 100,
    "display_order": 16
  },
  {
    "id": "nb-123",
    "subject_code": "DPP",
    "name": "DPP - CA17 - Jurisprudência dos Tribunais Superiores em Matéria Processual Penal",
    "topics": "Jurisprudência dos Tribunais Superiores",
    "questions_count": 100,
    "display_order": 17
  },
  {
    "id": "nb-124",
    "subject_code": "DPP",
    "name": "DPP - CA18 - Jurisprudência dos Tribunais Superiores em Matéria Processual Penal",
    "topics": "Jurisprudência dos Tribunais Superiores",
    "questions_count": 100,
    "display_order": 18
  },
  {
    "id": "nb-125",
    "subject_code": "DPP",
    "name": "DPP - CA19 - Recursos e sucedâneos Recursais Criminais",
    "topics": "Recursos e Sucedâneos Recursais Criminais",
    "questions_count": 100,
    "display_order": 19
  },
  {
    "id": "nb-126",
    "subject_code": "DPP",
    "name": "DPP - CA20 - Recursos e sucedâneos Recursais Criminais",
    "topics": "Recursos e Sucedâneos Recursais Criminais",
    "questions_count": 80,
    "display_order": 20
  },
  {
    "id": "nb-127",
    "subject_code": "DPP",
    "name": "DPP - CA21 - Processos Criminais em Espécie",
    "topics": "Processos Criminais em Espécie",
    "questions_count": 100,
    "display_order": 21
  },
  {
    "id": "nb-128",
    "subject_code": "DPP",
    "name": "DPP - CA22 - Processos Criminais em Espécie",
    "topics": "Processos Criminais em Espécie",
    "questions_count": 89,
    "display_order": 22
  },
  {
    "id": "nb-129",
    "subject_code": "DPP",
    "name": "DPP - CA23 - Processo Penal, seus Sistemas e Princípios",
    "topics": "Processo Penal, seus Sistemas e Princípios",
    "questions_count": 78,
    "display_order": 23
  },
  {
    "id": "nb-130",
    "subject_code": "DPP",
    "name": "DPP - CA24 - Das Questões e Processos Incidentes",
    "topics": "Questões e Processos Incidentes (arts. 92 a 154)",
    "questions_count": 74,
    "display_order": 24
  },
  {
    "id": "nb-131",
    "subject_code": "DPP",
    "name": "DPP - CA25 - Aplicação da Lei Processual Penal",
    "topics": "Aplicação da Lei Processual Penal",
    "questions_count": 39,
    "display_order": 25
  },
  {
    "id": "nb-132",
    "subject_code": "DPP",
    "name": "DPP - CA26 - Sujeitos do Processo Penal",
    "topics": "Sujeitos do Processo Penal (arts. 251 a 281)",
    "questions_count": 60,
    "display_order": 26
  },
  {
    "id": "nb-133",
    "subject_code": "DPP",
    "name": "DPP - CA27 - Demais Tópicos Processuais e Questões Variadas",
    "topics": "Demais Tópicos e Questões Variadas",
    "questions_count": 48,
    "display_order": 27
  },
  {
    "id": "nb-134",
    "subject_code": "DPP",
    "name": "DPP - CA28 - Da Comunicação dos Atos Processuais; Nulidades Processuais; Da Ação Civil Ex Delicto",
    "topics": "Comunicação dos Atos; Nulidades; Ação Civil Ex Delicto",
    "questions_count": 100,
    "display_order": 28
  },
  {
    "id": "nb-135",
    "subject_code": "DPP",
    "name": "DPP - CA29 - Juiz das Garantias; Das Disposições Gerais; Das Medidas Protetivas de Urgência",
    "topics": "Juiz das Garantias; Disposições Gerais; Medidas Protetivas",
    "questions_count": 10,
    "display_order": 29
  },
  {
    "id": "nb-136",
    "subject_code": "DPM",
    "name": "DPM - CA01 - Parte Geral (arts. 1º ao 135 do CPM)",
    "topics": "Parte Geral (arts. 1º a 135)",
    "questions_count": 100,
    "display_order": 1
  },
  {
    "id": "nb-137",
    "subject_code": "DPM",
    "name": "DPM - CA02 - Parte Geral (arts. 1º ao 135 do CPM)",
    "topics": "Parte Geral (arts. 1º a 135)",
    "questions_count": 100,
    "display_order": 2
  },
  {
    "id": "nb-138",
    "subject_code": "DPM",
    "name": "DPM - CA03 - Parte Geral (arts. 1º ao 135 do CPM)",
    "topics": "Parte Geral (arts. 1º a 135)",
    "questions_count": 100,
    "display_order": 3
  },
  {
    "id": "nb-139",
    "subject_code": "DPM",
    "name": "DPM - CA04 - Parte Geral (arts. 1º ao 135 do CPM)",
    "topics": "Parte Geral (arts. 1º a 135)",
    "questions_count": 100,
    "display_order": 4
  },
  {
    "id": "nb-140",
    "subject_code": "DPM",
    "name": "DPM - CA05 - Parte Especial (arts. 136 ao 408 do CPM)",
    "topics": "Parte Especial (arts. 136 a 408)",
    "questions_count": 100,
    "display_order": 5
  },
  {
    "id": "nb-141",
    "subject_code": "DPM",
    "name": "DPM - CA06 - Parte Especial (arts. 136 ao 408 do CPM)",
    "topics": "Parte Especial (arts. 136 a 408)",
    "questions_count": 100,
    "display_order": 6
  },
  {
    "id": "nb-142",
    "subject_code": "DPM",
    "name": "DPM - CA07 - Parte Especial (arts. 136 ao 408 do CPM)",
    "topics": "Parte Especial (arts. 136 a 408)",
    "questions_count": 100,
    "display_order": 7
  },
  {
    "id": "nb-143",
    "subject_code": "DPM",
    "name": "DPM - CA08 - Parte Especial (arts. 136 ao 408 do CPM)",
    "topics": "Parte Especial (arts. 136 a 408)",
    "questions_count": 100,
    "display_order": 8
  },
  {
    "id": "nb-144",
    "subject_code": "DPM",
    "name": "DPM - CA09 - Jurisprudência dos Tribunais Superiores em Matéria Penal Militar",
    "topics": "Jurisprudência dos Tribunais Superiores",
    "questions_count": 21,
    "display_order": 9
  },
  {
    "id": "nb-145",
    "subject_code": "DPPM",
    "name": "DPPM - CA01 - Do Inquérito Policial Militar (arts. 9º ao 28 do CPPM)",
    "topics": "Inquérito Policial Militar (arts. 9º a 28)",
    "questions_count": 100,
    "display_order": 1
  },
  {
    "id": "nb-146",
    "subject_code": "DPPM",
    "name": "DPPM - CA02 - Do Inquérito Policial Militar (arts. 9º ao 28 do CPPM)",
    "topics": "Inquérito Policial Militar (arts. 9º a 28)",
    "questions_count": 100,
    "display_order": 2
  },
  {
    "id": "nb-147",
    "subject_code": "DPPM",
    "name": "DPPM - CA03 - Do Inquérito Policial Militar (arts. 9º ao 28 do CPPM)",
    "topics": "Inquérito Policial Militar (arts. 9º a 28)",
    "questions_count": 34,
    "display_order": 3
  },
  {
    "id": "nb-148",
    "subject_code": "DPPM",
    "name": "DPPM - CA04 - Da Prisão e da Liberdade Provisória (arts. 220 ao 276 do CPPM)",
    "topics": "Prisão e Liberdade Provisória (arts. 220 a 276)",
    "questions_count": 100,
    "display_order": 4
  },
  {
    "id": "nb-149",
    "subject_code": "DPPM",
    "name": "DPPM - CA05 - Da Prisão e da Liberdade Provisória (arts. 220 ao 276 do CPPM)",
    "topics": "Prisão e Liberdade Provisória (arts. 220 a 276)",
    "questions_count": 11,
    "display_order": 5
  },
  {
    "id": "nb-150",
    "subject_code": "DPPM",
    "name": "DPPM - CA06 - Dos Processos em Espécie (arts. 384 ao 498 do CPPM)",
    "topics": "Processos em Espécie (arts. 384 a 498)",
    "questions_count": 95,
    "display_order": 6
  },
  {
    "id": "nb-151",
    "subject_code": "DPPM",
    "name": "DPPM - CA07 - Do Foro e da Competência da Justiça Militar (arts. 82 ao 121 do CPPM)",
    "topics": "Foro e Competência da Justiça Militar (arts. 82 a 121)",
    "questions_count": 100,
    "display_order": 7
  },
  {
    "id": "nb-152",
    "subject_code": "DPPM",
    "name": "DPPM - CA08 - Da Ação Penal Militar e da Denúncia (arts. 29 ao 33 e 77 ao 81 do CPPM)",
    "topics": "Ação Penal Militar e Denúncia (arts. 29 a 33 e 77 a 81)",
    "questions_count": 85,
    "display_order": 8
  },
  {
    "id": "nb-153",
    "subject_code": "DPPM",
    "name": "DPPM - CA09 - Da Polícia Judiciária Militar (arts. 7º ao 8º do CPPM)",
    "topics": "Polícia Judiciária Militar (arts. 7º a 8º)",
    "questions_count": 55,
    "display_order": 9
  },
  {
    "id": "nb-154",
    "subject_code": "DPPM",
    "name": "DPPM - CA10 - Dos Atos Probatórios (arts. 294 ao 383)",
    "topics": "Dos Atos Probatórios (arts. 294 a 383)",
    "questions_count": 57,
    "display_order": 10
  },
  {
    "id": "nb-155",
    "subject_code": "DPPM",
    "name": "DPPM - CA11 - Das Medidas Preventivas e Assecuratórias (arts. 170 ao 219)",
    "topics": "Medidas Preventivas e Assecuratórias (arts. 170 a 219)",
    "questions_count": 41,
    "display_order": 11
  },
  {
    "id": "nb-156",
    "subject_code": "DPPM",
    "name": "DPPM - CA12 - Da Lei Processual Penal Militar; Dos Sujeitos",
    "topics": "Lei Processual Penal Militar; Sujeitos do Processo Militar",
    "questions_count": 100,
    "display_order": 12
  },
  {
    "id": "nb-157",
    "subject_code": "DPPM",
    "name": "DPPM - CA13 - Dos Recursos; Das Questões Prejudiciais e dos Incidentes; Do Processo Penal Militar em Geral",
    "topics": "Recursos; Questões Prejudiciais; Processo Penal Militar em Geral",
    "questions_count": 100,
    "display_order": 13
  },
  {
    "id": "nb-158",
    "subject_code": "DPPM",
    "name": "DPPM - CA14 - Das Nulidades; Da Citação, Intimação e Notificação; Da Execução de Sentença Penal Militar; Da Justiça Militar e Jurisprudência",
    "topics": "Nulidades; Citação/Intimação; Execução de Sentença; Justiça Militar / Jurisprudência",
    "questions_count": 74,
    "display_order": 14
  },
  {
    "id": "nb-159",
    "subject_code": "IN",
    "name": "IN - CA01 - Suítes de Escritório",
    "topics": "Suítes de Escritório",
    "questions_count": 100,
    "display_order": 1
  },
  {
    "id": "nb-160",
    "subject_code": "IN",
    "name": "IN - CA02 - Suítes de Escritório",
    "topics": "Suítes de Escritório",
    "questions_count": 100,
    "display_order": 2
  },
  {
    "id": "nb-161",
    "subject_code": "IN",
    "name": "IN - CA03 - Suítes de Escritório",
    "topics": "Suítes de Escritório",
    "questions_count": 100,
    "display_order": 3
  },
  {
    "id": "nb-162",
    "subject_code": "IN",
    "name": "IN - CA04 - Suítes de Escritório",
    "topics": "Suítes de Escritório",
    "questions_count": 100,
    "display_order": 4
  },
  {
    "id": "nb-163",
    "subject_code": "IN",
    "name": "IN - CA05 - Internet",
    "topics": "Internet",
    "questions_count": 100,
    "display_order": 5
  },
  {
    "id": "nb-164",
    "subject_code": "IN",
    "name": "IN - CA06 - Internet",
    "topics": "Internet",
    "questions_count": 100,
    "display_order": 6
  },
  {
    "id": "nb-165",
    "subject_code": "IN",
    "name": "IN - CA07 - Internet",
    "topics": "Internet",
    "questions_count": 100,
    "display_order": 7
  },
  {
    "id": "nb-166",
    "subject_code": "IN",
    "name": "IN - CA08 - Internet",
    "topics": "Internet",
    "questions_count": 100,
    "display_order": 8
  },
  {
    "id": "nb-167",
    "subject_code": "IN",
    "name": "IN - CA09 - Sistemas Operacionais",
    "topics": "Sistemas Operacionais",
    "questions_count": 100,
    "display_order": 9
  },
  {
    "id": "nb-168",
    "subject_code": "IN",
    "name": "IN - CA10 - Sistemas Operacionais",
    "topics": "Sistemas Operacionais",
    "questions_count": 100,
    "display_order": 10
  },
  {
    "id": "nb-169",
    "subject_code": "IN",
    "name": "IN - CA11 - Sistemas Operacionais",
    "topics": "Sistemas Operacionais",
    "questions_count": 100,
    "display_order": 11
  },
  {
    "id": "nb-170",
    "subject_code": "IN",
    "name": "IN - CA12 - Sistemas Operacionais",
    "topics": "Sistemas Operacionais",
    "questions_count": 100,
    "display_order": 12
  },
  {
    "id": "nb-171",
    "subject_code": "IN",
    "name": "IN - CA13 - Segurança da Informação",
    "topics": "Segurança da Informação",
    "questions_count": 100,
    "display_order": 13
  },
  {
    "id": "nb-172",
    "subject_code": "IN",
    "name": "IN - CA14 - Segurança da Informação",
    "topics": "Segurança da Informação",
    "questions_count": 100,
    "display_order": 14
  },
  {
    "id": "nb-173",
    "subject_code": "IN",
    "name": "IN - CA15 - Segurança da Informação",
    "topics": "Segurança da Informação",
    "questions_count": 100,
    "display_order": 15
  },
  {
    "id": "nb-174",
    "subject_code": "IN",
    "name": "IN - CA16 - Segurança da Informação",
    "topics": "Segurança da Informação",
    "questions_count": 100,
    "display_order": 16
  },
  {
    "id": "nb-175",
    "subject_code": "IN",
    "name": "IN - CA17 - Hardware",
    "topics": "Hardware",
    "questions_count": 100,
    "display_order": 17
  },
  {
    "id": "nb-176",
    "subject_code": "IN",
    "name": "IN - CA18 - Hardware",
    "topics": "Hardware",
    "questions_count": 100,
    "display_order": 18
  },
  {
    "id": "nb-177",
    "subject_code": "IN",
    "name": "IN - CA19 - Hardware",
    "topics": "Hardware",
    "questions_count": 100,
    "display_order": 19
  },
  {
    "id": "nb-178",
    "subject_code": "IN",
    "name": "IN - CA20 - Hardware",
    "topics": "Hardware",
    "questions_count": 100,
    "display_order": 20
  },
  {
    "id": "nb-179",
    "subject_code": "IN",
    "name": "IN - CA21 - Redes de Computadores",
    "topics": "Redes de Computadores",
    "questions_count": 100,
    "display_order": 21
  },
  {
    "id": "nb-180",
    "subject_code": "IN",
    "name": "IN - CA22 - Redes de Computadores",
    "topics": "Redes de Computadores",
    "questions_count": 100,
    "display_order": 22
  },
  {
    "id": "nb-181",
    "subject_code": "IN",
    "name": "IN - CA23 - Redes de Computadores",
    "topics": "Redes de Computadores",
    "questions_count": 100,
    "display_order": 23
  },
  {
    "id": "nb-182",
    "subject_code": "IN",
    "name": "IN - CA24 - Extensão de Arquivos",
    "topics": "Extensão de Arquivos",
    "questions_count": 100,
    "display_order": 24
  },
  {
    "id": "nb-183",
    "subject_code": "IN",
    "name": "IN - CA25 - Conceitos Gerais e Outros Tópicos",
    "topics": "Conceitos Gerais e Introdução; Outros Tópicos de Informática",
    "questions_count": 100,
    "display_order": 25
  },
  {
    "id": "nb-184",
    "subject_code": "IN",
    "name": "IN - CA26 - Compactadores e Descompactadores, Sem Classificação, Adobe PDF",
    "topics": "Compactadores; Sem Classificação; Adobe PDF",
    "questions_count": 97,
    "display_order": 26
  },
  {
    "id": "nb-185",
    "subject_code": "RL",
    "name": "RL - CA01 - Lógica de Proposições",
    "topics": "Lógica de Proposições",
    "questions_count": 100,
    "display_order": 1
  },
  {
    "id": "nb-186",
    "subject_code": "RL",
    "name": "RL - CA02 - Lógica de Proposições",
    "topics": "Lógica de Proposições",
    "questions_count": 100,
    "display_order": 2
  },
  {
    "id": "nb-187",
    "subject_code": "RL",
    "name": "RL - CA03 - Lógica de Proposições",
    "topics": "Lógica de Proposições",
    "questions_count": 100,
    "display_order": 3
  },
  {
    "id": "nb-188",
    "subject_code": "RL",
    "name": "RL - CA04 - Lógica de Proposições",
    "topics": "Lógica de Proposições",
    "questions_count": 100,
    "display_order": 4
  },
  {
    "id": "nb-189",
    "subject_code": "RL",
    "name": "RL - CA05 - Sequências de Números, Figuras, Letras e Palavras",
    "topics": "Sequências de Números, Figuras, Letras e Palavras",
    "questions_count": 100,
    "display_order": 5
  },
  {
    "id": "nb-190",
    "subject_code": "RL",
    "name": "RL - CA06 - Sequências de Números, Figuras, Letras e Palavras",
    "topics": "Sequências de Números, Figuras, Letras e Palavras",
    "questions_count": 100,
    "display_order": 6
  },
  {
    "id": "nb-191",
    "subject_code": "RL",
    "name": "RL - CA07 - Sequências de Números, Figuras, Letras e Palavras",
    "topics": "Sequências de Números, Figuras, Letras e Palavras",
    "questions_count": 100,
    "display_order": 7
  },
  {
    "id": "nb-192",
    "subject_code": "RL",
    "name": "RL - CA08 - Sequências de Números, Figuras, Letras e Palavras",
    "topics": "Sequências de Números, Figuras, Letras e Palavras",
    "questions_count": 100,
    "display_order": 8
  },
  {
    "id": "nb-193",
    "subject_code": "RL",
    "name": "RL - CA09 - Sem Classificação",
    "topics": "Sem Classificação",
    "questions_count": 100,
    "display_order": 9
  },
  {
    "id": "nb-194",
    "subject_code": "RL",
    "name": "RL - CA10 - Sem Classificação",
    "topics": "Sem Classificação",
    "questions_count": 100,
    "display_order": 10
  },
  {
    "id": "nb-195",
    "subject_code": "RL",
    "name": "RL - CA11 - Outros exercícios de lógica",
    "topics": "Outros Exercícios de Lógica",
    "questions_count": 100,
    "display_order": 11
  },
  {
    "id": "nb-196",
    "subject_code": "RL",
    "name": "RL - CA12 - Outros exercícios de lógica",
    "topics": "Outros Exercícios de Lógica",
    "questions_count": 95,
    "display_order": 12
  },
  {
    "id": "nb-197",
    "subject_code": "RL",
    "name": "RL - CA13 - Exercícios envolvendo datas e calendários",
    "topics": "Exercícios Envolvendo Datas e Calendários",
    "questions_count": 100,
    "display_order": 13
  },
  {
    "id": "nb-198",
    "subject_code": "RL",
    "name": "RL - CA14 - Orientação no plano, no espaço e no tempo",
    "topics": "Orientação no Plano, no Espaço e no Tempo",
    "questions_count": 100,
    "display_order": 14
  },
  {
    "id": "nb-199",
    "subject_code": "RL",
    "name": "RL - CA15 - Princípio da Casa dos Pombos",
    "topics": "Princípio da Casa dos Pombos",
    "questions_count": 100,
    "display_order": 15
  },
  {
    "id": "nb-200",
    "subject_code": "RL",
    "name": "RL - CA16 - Primeira Ordem, Sudoku e Jogos, Balança de Pratos, Planificação de Sólidos, Parentesco, Palitos",
    "topics": "Lógica de 1ª Ordem; Sudoku; Balança; Planificação; Parentesco; Palitos",
    "questions_count": 100,
    "display_order": 16
  },
  {
    "id": "nb-201",
    "subject_code": "RL",
    "name": "RL - CA17 - Primeira Ordem, Sudoku e Jogos, Balança de Pratos, Planificação de Sólidos, Parentesco, Palitos",
    "topics": "Lógica de 1ª Ordem; Sudoku; Balança; Planificação; Parentesco; Palitos",
    "questions_count": 57,
    "display_order": 17
  },
  {
    "id": "nb-202",
    "subject_code": "DA",
    "name": "DA - CA00 - Caderno Geral",
    "topics": "Caderno Geral",
    "questions_count": 6027,
    "display_order": 1
  },
  {
    "id": "nb-203",
    "subject_code": "DA",
    "name": "DA - CA01 - Atos Administrativos",
    "topics": "Atos Administrativos",
    "questions_count": 100,
    "display_order": 2
  },
  {
    "id": "nb-204",
    "subject_code": "DA",
    "name": "DA - CA02 - Atos Administrativos",
    "topics": "Atos Administrativos",
    "questions_count": 100,
    "display_order": 3
  },
  {
    "id": "nb-205",
    "subject_code": "DA",
    "name": "DA - CA03 - Atos Administrativos",
    "topics": "Atos Administrativos",
    "questions_count": 100,
    "display_order": 4
  },
  {
    "id": "nb-206",
    "subject_code": "DA",
    "name": "DA - CA04 - Atos Administrativos",
    "topics": "Atos Administrativos",
    "questions_count": 100,
    "display_order": 5
  },
  {
    "id": "nb-207",
    "subject_code": "DA",
    "name": "DA - CA05 - Poderes e Deveres da Administração",
    "topics": "Poderes e Deveres da Administração",
    "questions_count": 100,
    "display_order": 6
  },
  {
    "id": "nb-208",
    "subject_code": "DA",
    "name": "DA - CA06 - Poderes e Deveres da Administração",
    "topics": "Poderes e Deveres da Administração",
    "questions_count": 100,
    "display_order": 7
  },
  {
    "id": "nb-209",
    "subject_code": "DA",
    "name": "DA - CA07 - Poderes e Deveres da Administração",
    "topics": "Poderes e Deveres da Administração",
    "questions_count": 100,
    "display_order": 8
  },
  {
    "id": "nb-210",
    "subject_code": "DA",
    "name": "DA - CA08 - Poderes e Deveres da Administração",
    "topics": "Poderes e Deveres da Administração",
    "questions_count": 100,
    "display_order": 9
  },
  {
    "id": "nb-211",
    "subject_code": "DA",
    "name": "DA - CA09 - Agentes Públicos",
    "topics": "Agentes Públicos",
    "questions_count": 100,
    "display_order": 10
  },
  {
    "id": "nb-212",
    "subject_code": "DA",
    "name": "DA - CA10 - Agentes Públicos",
    "topics": "Agentes Públicos",
    "questions_count": 100,
    "display_order": 11
  },
  {
    "id": "nb-213",
    "subject_code": "DA",
    "name": "DA - CA11 - Agentes Públicos",
    "topics": "Agentes Públicos",
    "questions_count": 100,
    "display_order": 12
  },
  {
    "id": "nb-214",
    "subject_code": "DA",
    "name": "DA - CA12 - Agentes Públicos",
    "topics": "Agentes Públicos",
    "questions_count": 100,
    "display_order": 13
  },
  {
    "id": "nb-215",
    "subject_code": "DA",
    "name": "DA - CA13 - Organização Administrativa",
    "topics": "Organização Administrativa",
    "questions_count": 100,
    "display_order": 14
  },
  {
    "id": "nb-216",
    "subject_code": "DA",
    "name": "DA - CA14 - Organização Administrativa",
    "topics": "Organização Administrativa",
    "questions_count": 100,
    "display_order": 15
  },
  {
    "id": "nb-217",
    "subject_code": "DA",
    "name": "DA - CA15 - Organização Administrativa",
    "topics": "Organização Administrativa",
    "questions_count": 100,
    "display_order": 16
  },
  {
    "id": "nb-218",
    "subject_code": "DA",
    "name": "DA - CA16 - Organização Administrativa",
    "topics": "Organização Administrativa",
    "questions_count": 100,
    "display_order": 17
  },
  {
    "id": "nb-219",
    "subject_code": "DA",
    "name": "DA - CA17 - Regime Jurídico Administrativo",
    "topics": "Regime Jurídico Administrativo",
    "questions_count": 100,
    "display_order": 18
  },
  {
    "id": "nb-220",
    "subject_code": "DA",
    "name": "DA - CA18 - Regime Jurídico Administrativo",
    "topics": "Regime Jurídico Administrativo",
    "questions_count": 100,
    "display_order": 19
  },
  {
    "id": "nb-221",
    "subject_code": "DA",
    "name": "DA - CA19 - Regime Jurídico Administrativo",
    "topics": "Regime Jurídico Administrativo",
    "questions_count": 100,
    "display_order": 20
  },
  {
    "id": "nb-222",
    "subject_code": "DA",
    "name": "DA - CA20 - Regime Jurídico Administrativo",
    "topics": "Regime Jurídico Administrativo",
    "questions_count": 100,
    "display_order": 21
  },
  {
    "id": "nb-223",
    "subject_code": "DA",
    "name": "DA - CA21 - Improbidade Administrativa (Lei nº 8.429/1992)",
    "topics": "Improbidade Administrativa (Lei nº 8.429/1992)",
    "questions_count": 100,
    "display_order": 22
  },
  {
    "id": "nb-224",
    "subject_code": "DA",
    "name": "DA - CA22 - Improbidade Administrativa (Lei nº 8.429/1992)",
    "topics": "Improbidade Administrativa (Lei nº 8.429/1992)",
    "questions_count": 100,
    "display_order": 23
  },
  {
    "id": "nb-225",
    "subject_code": "DA",
    "name": "DA - CA23 - Improbidade Administrativa (Lei nº 8.429/1992)",
    "topics": "Improbidade Administrativa (Lei nº 8.429/1992)",
    "questions_count": 100,
    "display_order": 24
  },
  {
    "id": "nb-226",
    "subject_code": "DA",
    "name": "DA - CA24 - Improbidade Administrativa (Lei nº 8.429/1992)",
    "topics": "Improbidade Administrativa (Lei nº 8.429/1992)",
    "questions_count": 100,
    "display_order": 25
  },
  {
    "id": "nb-227",
    "subject_code": "DA",
    "name": "DA - CA25 - Licitações e Contratos Administrativos (Lei nº 14.133/2021)",
    "topics": "Licitações e Contratos Administrativos (Lei nº 14.133/2021)",
    "questions_count": 100,
    "display_order": 26
  },
  {
    "id": "nb-228",
    "subject_code": "DA",
    "name": "DA - CA26 - Licitações e Contratos Administrativos (Lei nº 14.133/2021)",
    "topics": "Licitações e Contratos Administrativos (Lei nº 14.133/2021)",
    "questions_count": 100,
    "display_order": 27
  },
  {
    "id": "nb-229",
    "subject_code": "DA",
    "name": "DA - CA27 - Licitações e Contratos Administrativos (Lei nº 14.133/2021)",
    "topics": "Licitações e Contratos Administrativos (Lei nº 14.133/2021)",
    "questions_count": 100,
    "display_order": 28
  },
  {
    "id": "nb-230",
    "subject_code": "DA",
    "name": "DA - CA28 - Licitações e Contratos Administrativos (Lei nº 14.133/2021)",
    "topics": "Licitações e Contratos Administrativos (Lei nº 14.133/2021)",
    "questions_count": 100,
    "display_order": 29
  },
  {
    "id": "nb-231",
    "subject_code": "DA",
    "name": "DA - CA29 - Serviços Públicos",
    "topics": "Serviços Públicos",
    "questions_count": 100,
    "display_order": 30
  },
  {
    "id": "nb-232",
    "subject_code": "DA",
    "name": "DA - CA30 - Serviços Públicos",
    "topics": "Serviços Públicos",
    "questions_count": 100,
    "display_order": 31
  },
  {
    "id": "nb-233",
    "subject_code": "DA",
    "name": "DA - CA31 - Serviços Públicos",
    "topics": "Serviços Públicos",
    "questions_count": 100,
    "display_order": 32
  },
  {
    "id": "nb-234",
    "subject_code": "DA",
    "name": "DA - CA32 - Serviços Públicos",
    "topics": "Serviços Públicos",
    "questions_count": 100,
    "display_order": 33
  },
  {
    "id": "nb-235",
    "subject_code": "DA",
    "name": "DA - CA33 - Responsabilidade Civil do Estado",
    "topics": "Responsabilidade Civil do Estado",
    "questions_count": 100,
    "display_order": 34
  },
  {
    "id": "nb-236",
    "subject_code": "DA",
    "name": "DA - CA34 - Responsabilidade Civil do Estado",
    "topics": "Responsabilidade Civil do Estado",
    "questions_count": 100,
    "display_order": 35
  },
  {
    "id": "nb-237",
    "subject_code": "DA",
    "name": "DA - CA35 - Responsabilidade Civil do Estado",
    "topics": "Responsabilidade Civil do Estado",
    "questions_count": 100,
    "display_order": 36
  },
  {
    "id": "nb-238",
    "subject_code": "DA",
    "name": "DA - CA36 - Responsabilidade Civil do Estado",
    "topics": "Responsabilidade Civil do Estado",
    "questions_count": 100,
    "display_order": 37
  },
  {
    "id": "nb-239",
    "subject_code": "DA",
    "name": "DA - CA37 - Controle da Administração",
    "topics": "Controle da Administração",
    "questions_count": 100,
    "display_order": 38
  },
  {
    "id": "nb-240",
    "subject_code": "DA",
    "name": "DA - CA38 - Controle da Administração",
    "topics": "Controle da Administração",
    "questions_count": 100,
    "display_order": 39
  },
  {
    "id": "nb-241",
    "subject_code": "DA",
    "name": "DA - CA39 - Controle da Administração",
    "topics": "Controle da Administração",
    "questions_count": 100,
    "display_order": 40
  },
  {
    "id": "nb-242",
    "subject_code": "DA",
    "name": "DA - CA40 - Processo Administrativo",
    "topics": "Processo Administrativo",
    "questions_count": 100,
    "display_order": 41
  },
  {
    "id": "nb-243",
    "subject_code": "DA",
    "name": "DA - CA41 - Processo Administrativo",
    "topics": "Processo Administrativo",
    "questions_count": 100,
    "display_order": 42
  },
  {
    "id": "nb-244",
    "subject_code": "DA",
    "name": "DA - CA42 - Acesso à Informação",
    "topics": "Acesso à Informação",
    "questions_count": 100,
    "display_order": 43
  },
  {
    "id": "nb-245",
    "subject_code": "DA",
    "name": "DA - CA43 - Acesso à Informação",
    "topics": "Acesso à Informação",
    "questions_count": 100,
    "display_order": 44
  },
  {
    "id": "nb-246",
    "subject_code": "DA",
    "name": "DA - CA44 - Jurisprudência dos Tribunais Superiores em Matéria Administrativa",
    "topics": "Jurisprudência dos Tribunais Superiores em Matéria Administrativa",
    "questions_count": 100,
    "display_order": 45
  },
  {
    "id": "nb-247",
    "subject_code": "DA",
    "name": "DA - CA45 - Jurisprudência dos Tribunais Superiores em Matéria Administrativa",
    "topics": "Jurisprudência dos Tribunais Superiores em Matéria Administrativa",
    "questions_count": 100,
    "display_order": 46
  },
  {
    "id": "nb-248",
    "subject_code": "DA",
    "name": "DA - CA46 - Domínio Público",
    "topics": "Domínio Público",
    "questions_count": 100,
    "display_order": 47
  },
  {
    "id": "nb-249",
    "subject_code": "DA",
    "name": "DA - CA47 - Domínio Público",
    "topics": "Domínio Público",
    "questions_count": 100,
    "display_order": 48
  },
  {
    "id": "nb-250",
    "subject_code": "DA",
    "name": "DA - CA48 - Origem, Conceito e Fontes do Direito Administrativo",
    "topics": "Origem, Conceito e Fontes do Direito Administrativo",
    "questions_count": 100,
    "display_order": 49
  },
  {
    "id": "nb-251",
    "subject_code": "DA",
    "name": "DA - CA49 - Intervenção do Estado na Propriedade Privada",
    "topics": "Intervenção do Estado na Propriedade Privada",
    "questions_count": 100,
    "display_order": 50
  },
  {
    "id": "nb-252",
    "subject_code": "DA",
    "name": "DA - CA50 - Pregão, Legislação Esparsa sobre Licitações e Prescrição e Coisa Julgada",
    "topics": "Pregão, Legislação Esparsa sobre Licitações e Prescrição e Coisa Julgada",
    "questions_count": 100,
    "display_order": 51
  }
];
