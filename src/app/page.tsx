"use client";

import { useState } from "react";
import usersData from "@/data/users.json";
import coursesData from "@/data/courses.json";
import { buildContext } from "@/lib/recommendation/context";
import { trainModel } from "@/lib/recommendation/model";
import { recommend } from "@/lib/recommendation/recommendation";
import type { TrainedModel } from "@/lib/recommendation/model";
import type { RankedCourse } from "@/lib/recommendation/recommendation";

const EPOCHS = 50;

const categoryColors: Record<string, string> = {
  Technology: "bg-blue-100 text-blue-700",
  Management: "bg-purple-100 text-purple-700",
  Education: "bg-green-100 text-green-700",
};

export default function Home() {
  const [selectedUser, setSelectedUser] = useState(usersData[0]);
  const [trainedModel, setTrainedModel] = useState<TrainedModel | null>(null);
  const [recommendations, setRecommendations] = useState<RankedCourse[] | null>(null);
  const [isTraining, setIsTraining] = useState(false);
  const [epoch, setEpoch] = useState(0);

  function handleUserChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const found = usersData.find((u) => u.id === Number(e.target.value));
    if (found) {
      setSelectedUser(found);
      // reset pipeline when user changes
      setTrainedModel(null);
      setRecommendations(null);
      setEpoch(0);
    }
  }

  async function handleTrain() {
    setIsTraining(true);
    setTrainedModel(null);
    setRecommendations(null);
    setEpoch(0);

    const ctx = buildContext(selectedUser, usersData, coursesData);
    const result = await trainModel(ctx, EPOCHS, (e) => setEpoch(e + 1));

    setTrainedModel(result);
    setIsTraining(false);
  }

  function handleRecommend() {
    if (!trainedModel) return;
    setRecommendations(recommend(trainedModel));
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans flex flex-col">
      <header className="bg-white border-b border-gray-200">
        <div className="mx-auto w-4/5 py-5">
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
            Course Recommendation System
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Based on user profile · TensorFlow.js · JSON
          </p>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center py-6">
        <div className="w-4/5 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

            {/* Panel 1: User Profile */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200">
              <div className="px-5 py-4 border-b border-gray-100">
                <h2 className="font-semibold text-gray-800">User Profile</h2>
              </div>
              <div className="p-5 space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                    Select User
                  </label>
                  <select
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={selectedUser.id}
                    onChange={handleUserChange}
                  >
                    {usersData.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                    Age
                  </label>
                  <input
                    type="number"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-500 bg-gray-50 cursor-not-allowed"
                    value={selectedUser.age}
                    disabled
                    readOnly
                  />
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                    Completed Courses
                  </p>
                  <ul className="space-y-2">
                    {selectedUser.courses.map((c) => (
                      <li
                        key={c.id}
                        className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2"
                      >
                        <span className="text-sm text-gray-700">{c.name}</span>
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${categoryColors[c.category] ?? "bg-gray-100 text-gray-600"}`}>
                          {c.category}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Panel 2: Model Training */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200">
              <div className="px-5 py-4 border-b border-gray-100">
                <h2 className="font-semibold text-gray-800">Model Training</h2>
              </div>
              <div className="p-5 space-y-4">
                <div className="flex gap-3">
                  <button
                    onClick={handleTrain}
                    disabled={isTraining}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
                  >
                    <span>⚙</span> {isTraining ? "Training..." : "Train Model"}
                  </button>
                  <button
                    onClick={handleRecommend}
                    disabled={!trainedModel}
                    className="flex items-center gap-2 bg-green-600 hover:bg-green-700 disabled:bg-green-100 disabled:text-green-400 disabled:cursor-not-allowed text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
                  >
                    <span>▶</span> Recommend
                  </button>
                </div>

                {/* Training progress bar */}
                {(isTraining || trainedModel) && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>Progress</span>
                      <span>{epoch}/{EPOCHS} epochs</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                      <div
                        className="bg-blue-500 h-2 rounded-full transition-all duration-200"
                        style={{ width: `${(epoch / EPOCHS) * 100}%` }}
                      />
                    </div>
                    {trainedModel && (
                      <p className="text-xs text-green-600 font-medium">✓ Model trained</p>
                    )}
                  </div>
                )}

                <div className="space-y-2">
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                    All Users Data
                  </p>
                  <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                    {usersData.map((u) => (
                      <div key={u.id} className="bg-gray-50 rounded-lg px-3 py-2">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm font-medium text-gray-800">{u.name}</span>
                          <span className="text-xs text-gray-400">{u.age} years old</span>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {u.courses.map((c) => (
                            <span
                              key={c.id}
                              className={`text-xs px-2 py-0.5 rounded-full ${categoryColors[c.category] ?? "bg-gray-100 text-gray-600"}`}
                            >
                              {c.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Panel 3: Recommendations */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200">
              <div className="px-5 py-4 border-b border-gray-100">
                <h2 className="font-semibold text-gray-800">Recommended Courses</h2>
              </div>
              <div className="p-5">
                {recommendations ? (
                  <ul className="space-y-2">
                    {recommendations.map(({ course, score }) => (
                      <li key={course.id} className="bg-gray-50 rounded-lg px-3 py-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-gray-800">{course.name}</span>
                          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${categoryColors[course.category] ?? "bg-gray-100 text-gray-600"}`}>
                            {course.category}
                          </span>
                        </div>
                        <div className="mt-2 flex items-center gap-2">
                          <div className="flex-1 bg-gray-200 rounded-full h-1.5">
                            <div
                              className="bg-green-500 h-1.5 rounded-full"
                              style={{ width: `${score * 100}%` }}
                            />
                          </div>
                          <span className="text-xs text-gray-400 shrink-0">
                            {(score * 100).toFixed(0)}%
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="flex flex-col items-center justify-center h-48 text-center space-y-2">
                    <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-2xl">
                      🎯
                    </div>
                    <p className="text-sm text-gray-500">
                      Select a user and train the model to see recommendations.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* All Courses Catalog */}
          <div>
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Course Catalog
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {coursesData.map((course) => (
                <div
                  key={course.id}
                  className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-gray-800 leading-snug">
                      {course.name}
                    </h3>
                    <span className={`shrink-0 text-xs font-medium px-2 py-0.5 rounded-full ${categoryColors[course.category] ?? "bg-gray-100 text-gray-600"}`}>
                      {course.category}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 mt-2">ID #{course.id}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
