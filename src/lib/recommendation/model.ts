import * as tf from "@tensorflow/tfjs";
import { buildTrainingSamples, featureSize } from "./encoder";
import type { RecommendationContext } from "./context";

export interface TrainedModel {
  model: tf.Sequential;
  ctx: RecommendationContext;
}

/*
 * Why this classifier?
 *
 * Problem: given a (user, course) pair, predict whether the user is interested — binary output (yes/no).
 * This is logistic regression extended with hidden layers, the simplest model for the task.
 *
 * Architecture:
 *   Dense(16, ReLU)    — first layer captures combinations between features (age, category, history).
 *                        16 units is enough for this data volume (< 10 courses × 4 users).
 *   Dense(8,  ReLU)    — second layer refines learned patterns with half the units (funnel).
 *                        ReLU in hidden layers avoids vanishing gradient and trains faster than tanh/sigmoid.
 *   Dense(1,  Sigmoid) — single output in [0,1] interpreted as probability of interest.
 *
 * Compilation:
 *   adam(0.01)         — Adam adapts the learning rate per parameter; 0.01 converges fast on small datasets.
 *   binaryCrossentropy — standard loss for binary classification; penalizes confident wrong predictions more.
 *   accuracy           — monitoring metric only; does not affect training.
 *
 * epochs = 50 / shuffle = true:
 *   50 epochs converges well without overfitting for this dataset size.
 *   shuffle ensures the order of pairs (positives before negatives) doesn't bias training.
 */
function buildModel(inputSize: number): tf.Sequential {
  const model = tf.sequential();

  model.add(
    tf.layers.dense({ inputShape: [inputSize], units: 16, activation: "relu" })
  );
  model.add(tf.layers.dense({ units: 8, activation: "relu" }));
  model.add(tf.layers.dense({ units: 1, activation: "sigmoid" }));

  model.compile({
    optimizer: tf.train.adam(0.01),
    loss: "binaryCrossentropy",
    metrics: ["accuracy"],
  });

  return model;
}

export async function trainModel(
  ctx: RecommendationContext,
  epochs = 50,
  onEpochEnd?: (epoch: number, logs?: tf.Logs) => void
): Promise<TrainedModel> {
  const samples = buildTrainingSamples(ctx);

  const xs = tf.tensor2d(samples.map((s) => s.features));
  const ys = tf.tensor2d(samples.map((s) => [s.label]));

  const model = buildModel(featureSize(ctx));

  await model.fit(xs, ys, {
    epochs,
    shuffle: true,
    callbacks: { onEpochEnd },
  });

  xs.dispose();
  ys.dispose();

  return { model, ctx };
}
