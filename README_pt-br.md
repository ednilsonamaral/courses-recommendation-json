# Pratica — Sistema de Recomendação de Cursos (JSON + TensorFlow.js)

Projeto didático de recomendação de cursos usando Next.js, TensorFlow.js e dados estáticos em JSON.
O objetivo é entender na prática os conceitos de features, tensores, normalização, one-hot encoding, treinamento e predição.

---

## Stack

- **Next.js 16** + **TypeScript**
- **TensorFlow.js 4** — treinamento e predição no browser
- **Tailwind CSS 4** — UI
- **pnpm** — gerenciador de pacotes

---

## Funcionalidades

- Selecionar um usuário e visualizar seu perfil (idade + cursos já realizados)
- Treinar um modelo neural binário no browser para o usuário selecionado
- Barra de progresso em tempo real por época de treinamento
- Recomendar cursos ainda não realizados, rankeados por score de probabilidade

---

## Estrutura de pastas

```
src/
├── app/
│   ├── page.tsx          # UI principal (Client Component)
│   ├── layout.tsx
│   └── globals.css
│
├── data/
│   ├── courses.json      # catálogo de cursos
│   └── users.json        # usuários com histórico de cursos
│
└── lib/
    └── recommendation/
        ├── context.ts        # tipos + buildContext()
        ├── encoder.ts        # normalização + one-hot + feature vectors
        ├── model.ts          # arquitetura + trainModel()
        └── recommendation.ts # recommend() — predição + ranking
```

---

## Pipeline completo

```
users.json + courses.json
          │
          ▼
      buildContext()                   context.ts
   ┌──────────────────────────────────────────────────────┐
   │  user, allUsers, allCourses                          │
   │  candidateCourses  (cursos ainda não realizados)     │
   │  enrolledCourseIds (Set para lookup O(1))            │
   │  categories        (lista única de categorias)       │
   │  minAge / maxAge   (para normalização)               │
   └──────────────────────────────────────────────────────┘
          │
          ▼
   buildTrainingSamples()              encoder.ts
   ┌──────────────────────────────────────────────────────┐
   │  Para cada par (usuário, curso):                     │
   │                                                      │
   │  feature vector = [                                  │
   │    normalizeAge,        → escalar em [0, 1]          │
   │    ...oneHotCategory,   → [1,0,0] / [0,1,0] / ...   │
   │    ...oneHotEnrolled,   → cursos que o user fez      │
   │    ...oneHotCourse,     → curso sendo avaliado       │
   │  ]                                                   │
   │                                                      │
   │  label: 1 (curso realizado) | 0 (candidato)         │
   └──────────────────────────────────────────────────────┘
          │
          ▼
      trainModel()                     model.ts
   ┌──────────────────────────────────────────────────────┐
   │  Arquitetura: classificador binário shallow          │
   │                                                      │
   │  Dense(inputSize → 16, ReLU)                        │
   │  Dense(16 → 8, ReLU)                                │
   │  Dense(8 → 1, Sigmoid)   → score em [0, 1]         │
   │                                                      │
   │  optimizer : Adam (lr=0.01)                         │
   │  loss      : binaryCrossentropy                     │
   │  epochs    : 50  |  shuffle: true                   │
   └──────────────────────────────────────────────────────┘
          │
          ▼
      recommend()                      recommendation.ts
   ┌──────────────────────────────────────────────────────┐
   │  Para cada candidateCourse:                          │
   │    → encodeFeatureVector()                           │
   │    → model.predict()                                 │
   │    → score sigmoid                                   │
   │  Ordena por score decrescente                        │
   └──────────────────────────────────────────────────────┘
          │
          ▼
   Cursos recomendados (rankeados)
```

---

## Features do vetor de entrada

Com 8 cursos e 3 categorias, o vetor tem **20 dimensões**:

| Posição | Dado | Técnica |
|---|---|---|
| 0 | Idade do usuário | Normalização min-max → `[0, 1]` |
| 1–3 | Categoria do curso candidato | One-hot (3 categorias) |
| 4–11 | Cursos que o usuário realizou | One-hot (8 cursos) |
| 12–19 | Curso candidato sendo avaliado | One-hot (8 cursos) |

---

## Por que classificador binário?

O problema é prever, para um par **(usuário, curso)**, se o usuário tem interesse — saída binária (sim/não). Isso é o caso clássico para:

- **Sigmoid** na saída → probabilidade em `[0, 1]`
- **Binary cross-entropy** → penaliza mais predições confiantes erradas
- **Adam lr=0.01** → converge rápido em datasets pequenos
- **Arquitetura shallow (2 camadas ocultas)** → suficiente para < 50 amostras de treino

---

## Como rodar

```bash
pnpm install
pnpm dev
```

Acesse `http://localhost:3000`.

---

## Dados

### `users.json`
```json
{ "id": 100, "name": "Ednilson", "age": 30, "courses": [...] }
```

### `courses.json`
```json
{ "id": 10, "name": "Ciência da Computação", "category": "Tecnologia" }
```

Categorias disponíveis: **Tecnologia**, **Gestão**, **Educação**

---

## Conceitos aprendidos

- **Features** — representação numérica de atributos (idade, categoria, histórico)
- **Tensores** — estrutura de dados do TensorFlow.js (`tensor2d`)
- **Normalização** — escala a idade para `[0, 1]` evitando dominar o gradiente
- **One-Hot Encoding** — representa categorias e IDs como vetores binários
- **Feature Vectors** — concatenação de todas as features em um único array
- **Treinamento** — ajuste de pesos via backpropagation + Adam
- **Prediction** — score sigmoid para cada curso candidato
- **Ranking** — ordenação dos candidatos por score decrescente


Exemplo:

```
Usuário:
idade = 25
categoria desejada = Tecnologia

Histórico:
- Engenharia de Software
- Banco de Dados
```

A ideia seria o modelo aprender algo como:

```
Usuários de determinada faixa etária
+
determinada categoria
+
determinado histórico
             ↓
tendem a escolher determinados cursos
```

---

## Resumo

Aqui a ideia focal é fazer algo assim:

```
JSON
 ↓
features
 ↓
TensorFlow
 ↓
modelo
 ↓
score
 ↓
ranking
```


Nessa abordagem, começar pelo desenho dos `users.json` e `courses.json` e depois pela função que transforma esses dados em vetores. É aí que você realmente começa a entender o TensorFlow.js.