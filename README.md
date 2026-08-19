# Course Recommendation System (JSON + TensorFlow.js)

A didactic course recommendation project using Next.js, TensorFlow.js and static JSON data.
The goal is to understand in practice the concepts of features, tensors, normalization, one-hot encoding, training and prediction.

---

## Stack

- **Next.js 16** + **TypeScript**
- **TensorFlow.js 4** — training and prediction in the browser
- **Tailwind CSS 4** — UI
- **pnpm** — package manager

---

## Features

- Select a user and view their profile (age + completed courses)
- Train a binary neural model in the browser for the selected user
- Real-time progress bar per training epoch
- Recommend courses not yet taken, ranked by probability score

---

## Folder structure

```
src/
├── app/
│   ├── page.tsx          # Main UI (Client Component)
│   ├── layout.tsx
│   └── globals.css
│
├── data/
│   ├── courses.json      # course catalog
│   └── users.json        # users with course history
│
└── lib/
    └── recommendation/
        ├── context.ts        # types + buildContext()
        ├── encoder.ts        # normalization + one-hot + feature vectors
        ├── model.ts          # architecture + trainModel()
        └── recommendation.ts # recommend() — prediction + ranking
```

---

## Full pipeline

```
users.json + courses.json
          │
          ▼
      buildContext()                   context.ts
   ┌──────────────────────────────────────────────────────┐
   │  user, allUsers, allCourses                          │
   │  candidateCourses  (courses not yet taken)           │
   │  enrolledCourseIds (Set for O(1) lookup)             │
   │  categories        (unique category list)            │
   │  minAge / maxAge   (for normalization)               │
   └──────────────────────────────────────────────────────┘
          │
          ▼
   buildTrainingSamples()              encoder.ts
   ┌──────────────────────────────────────────────────────┐
   │  For each (user, course) pair:                       │
   │                                                      │
   │  feature vector = [                                  │
   │    normalizeAge,        → scalar in [0, 1]           │
   │    ...oneHotCategory,   → [1,0,0] / [0,1,0] / ...   │
   │    ...oneHotEnrolled,   → courses the user completed │
   │    ...oneHotCourse,     → course being evaluated     │
   │  ]                                                   │
   │                                                      │
   │  label: 1 (completed course) | 0 (candidate)        │
   └──────────────────────────────────────────────────────┘
          │
          ▼
      trainModel()                     model.ts
   ┌──────────────────────────────────────────────────────┐
   │  Architecture: shallow binary classifier             │
   │                                                      │
   │  Dense(inputSize → 16, ReLU)                        │
   │  Dense(16 → 8, ReLU)                                │
   │  Dense(8 → 1, Sigmoid)   → score in [0, 1]         │
   │                                                      │
   │  optimizer : Adam (lr=0.01)                         │
   │  loss      : binaryCrossentropy                     │
   │  epochs    : 50  |  shuffle: true                   │
   └──────────────────────────────────────────────────────┘
          │
          ▼
      recommend()                      recommendation.ts
   ┌──────────────────────────────────────────────────────┐
   │  For each candidateCourse:                           │
   │    → encodeFeatureVector()                           │
   │    → model.predict()                                 │
   │    → sigmoid score                                   │
   │  Sort by descending score                            │
   └──────────────────────────────────────────────────────┘
          │
          ▼
   Recommended courses (ranked)
```

---

## Input feature vector

With 8 courses and 3 categories, the vector has **20 dimensions**:

| Position | Data | Technique |
|---|---|---|
| 0 | User age | Min-max normalization → `[0, 1]` |
| 1–3 | Candidate course category | One-hot (3 categories) |
| 4–11 | Courses the user completed | One-hot (8 courses) |
| 12–19 | Candidate course being evaluated | One-hot (8 courses) |

---

## Why a binary classifier?

The problem is to predict, for a **(user, course)** pair, whether the user is interested — binary output (yes/no). This is the classic case for:

- **Sigmoid** output → probability in `[0, 1]`
- **Binary cross-entropy** → penalizes confident wrong predictions more
- **Adam lr=0.01** → converges fast on small datasets
- **Shallow architecture (2 hidden layers)** → sufficient for < 50 training samples

---

## How to run

```bash
pnpm install
pnpm dev
```

Open `http://localhost:3000`.

---

## Data

### `users.json`
```json
{ "id": 100, "name": "Ednilson", "age": 30, "courses": [...] }
```

### `courses.json`
```json
{ "id": 10, "name": "Computer Science", "category": "Technology" }
```

Available categories: **Technology**, **Management**, **Education**

---

## Concepts learned

- **Features** — numerical representation of attributes (age, category, history)
- **Tensors** — TensorFlow.js data structure (`tensor2d`)
- **Normalization** — scales age to `[0, 1]` to avoid dominating the gradient
- **One-Hot Encoding** — represents categories and IDs as binary vectors
- **Feature Vectors** — concatenation of all features into a single array
- **Training** — weight adjustment via backpropagation + Adam
- **Prediction** — sigmoid score for each candidate course
- **Ranking** — sorting candidates by descending score
