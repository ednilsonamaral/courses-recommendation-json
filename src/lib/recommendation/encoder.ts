import type { Course, RecommendationContext, User } from "./context";

export interface TrainingSample {
  features: number[];
  label: number; // 1 = enrolled, 0 = not enrolled
}

// Squashes age to [0, 1]. Returns 0.5 when min === max (single-user edge case).
function normalizeAge(age: number, min: number, max: number): number {
  if (min === max) return 0.5;
  return (age - min) / (max - min);
}

// Returns a vector with 1 at the index matching the category, 0 elsewhere.
function oneHotCategory(category: string, categories: string[]): number[] {
  return categories.map((c) => (c === category ? 1 : 0));
}

// Returns a vector with 1 for every course the user has completed.
function oneHotEnrolled(enrolledIds: Set<number>, allCourses: Course[]): number[] {
  return allCourses.map((c) => (enrolledIds.has(c.id) ? 1 : 0));
}

// Returns a vector with 1 at the index matching the course id, 0 elsewhere.
function oneHotCourse(courseId: number, allCourses: Course[]): number[] {
  return allCourses.map((c) => (c.id === courseId ? 1 : 0));
}

// Builds the full feature vector for a (user, course) pair.
export function encodeFeatureVector(
  user: User,
  course: Course,
  ctx: RecommendationContext
): number[] {
  return [
    normalizeAge(user.age, ctx.minAge, ctx.maxAge),
    ...oneHotCategory(course.category, ctx.categories),
    ...oneHotEnrolled(ctx.enrolledCourseIds, ctx.allCourses),
    ...oneHotCourse(course.id, ctx.allCourses),
  ];
}

// Returns the feature vector size — used to configure the model's inputShape.
export function featureSize(ctx: RecommendationContext): number {
  return 1 + ctx.categories.length + ctx.allCourses.length * 2;
}

// Builds all training samples for the current user context.
// Positive samples: enrolled courses (label 1). Negative samples: candidate courses (label 0).
export function buildTrainingSamples(ctx: RecommendationContext): TrainingSample[] {
  const positive = ctx.user.courses.map((course) => ({
    features: encodeFeatureVector(ctx.user, course, ctx),
    label: 1,
  }));

  const negative = ctx.candidateCourses.map((course) => ({
    features: encodeFeatureVector(ctx.user, course, ctx),
    label: 0,
  }));

  return [...positive, ...negative];
}
