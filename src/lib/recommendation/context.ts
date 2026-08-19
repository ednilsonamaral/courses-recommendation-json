export interface Course {
  id: number;
  name: string;
  category: string;
}

export interface User {
  id: number;
  name: string;
  age: number;
  courses: Course[];
}

export interface RecommendationContext {
  user: User;
  allUsers: User[];
  allCourses: Course[];
  // courses the user hasn't taken yet — candidates for recommendation
  candidateCourses: Course[];
  enrolledCourseIds: Set<number>; // Set for O(1) lookup
  // derived metadata consumed by encoder and model
  categories: string[];
  minAge: number;
  maxAge: number;
}

export function buildContext(
  user: User,
  allUsers: User[],
  allCourses: Course[]
): RecommendationContext {
  const enrolledCourseIds = new Set(user.courses.map((c) => c.id));
  const candidateCourses = allCourses.filter((c) => !enrolledCourseIds.has(c.id));
  const categories = [...new Set(allCourses.map((c) => c.category))];
  const ages = allUsers.map((u) => u.age);

  return {
    user,
    allUsers,
    allCourses,
    candidateCourses,
    enrolledCourseIds,
    categories,
    minAge: Math.min(...ages),
    maxAge: Math.max(...ages),
  };
}
