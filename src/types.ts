export interface UserStats {
  age: number;
  gender: string;
  weight: number;
  height: number;
  bodyFat: number;
  goal: string;
  experience: string;
}

export interface WorkoutSet {
  reps: number;
  weight: number;
  completed: boolean;
}

export interface WorkoutExercise {
  id: string;
  name: string;
  sets: WorkoutSet[];
}

export interface WorkoutSession {
  id: string;
  date: string;
  name: string;
  exercises: WorkoutExercise[];
  durationMinutes: number;
  volume: number;
}
