import * as tf from "@tensorflow/tfjs";
import { encodeFeatureVector } from "./encoder";
import type { TrainedModel } from "./model";
import type { Course } from "./context";

export interface RankedCourse {
  course: Course;
  score: number; // sigmoid output in [0, 1] — higher means more likely to interest the user
}

// Runs prediction for every candidate course and returns them sorted by score descending.
export function recommend(
  { model, ctx }: TrainedModel,
  topN?: number
): RankedCourse[] {
  const ranked = ctx.candidateCourses.map((course) => {
    const features = encodeFeatureVector(ctx.user, course, ctx);
    const inputTensor = tf.tensor2d([features]);
    const output = model.predict(inputTensor) as tf.Tensor;
    const score = (output.dataSync()[0]);
    inputTensor.dispose();
    output.dispose();
    return { course, score };
  });

  ranked.sort((a, b) => b.score - a.score);

  return topN !== undefined ? ranked.slice(0, topN) : ranked;
}
