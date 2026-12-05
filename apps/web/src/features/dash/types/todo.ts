export type TodoType = 'deadline' | 'result' | 'retro';

export type Todo = {
  id: number;
  type: TodoType;
  title: string;
  description: string;
};
