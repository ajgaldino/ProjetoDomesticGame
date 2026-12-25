export type Task = { id: number; name: string; done: boolean; credited?: boolean };
export type State = { version: 1; tasks: Task[]; stars?:number };
export function stars(state:State) {
  return state.stars ?? state.tasks.filter(t=>t.done || t.credited).length;
}
export const goals = [0,1,3,6,10];
export function level(state:State) {
  return goals.filter(n=>stars(state)>=n).length;
}
export const key = 'domesticquest:local:v1';
export const empty: State = { version: 1, tasks: [] };

export function read(raw: string | null): State {
  if (raw === null) return empty;
  const data = JSON.parse(raw);
  if (data?.version !== 1 || !Array.isArray(data.tasks)) throw new Error('Formato inválido');
  const ids = new Set<number>();
  for (const task of data.tasks) {
    if (!Number.isSafeInteger(task?.id) || task.id < 1 || ids.has(task.id) ||
        typeof task.name !== 'string' || !task.name.trim() || task.name.length > 80 ||
        typeof task.done !== 'boolean') throw new Error('Tarefa inválida');
    ids.add(task.id);
  }
  const tasks = data.tasks.map(({ id, name, done, credited }: Task) =>
    ({ id, name, done, credited:done || credited===true }));
  const count = tasks.filter((t:Task)=>t.credited).length;
  const total = data.stars ?? count;
  if (!Number.isSafeInteger(total) || total<count || total>=Number.MAX_SAFE_INTEGER) throw Error();
  return { version: 1, tasks, stars:total };
}

export function add(state: State, input: string): State {
  const name = input.trim();
  if (!name || name.length > 80) throw new Error('Use de 1 a 80 caracteres.');
  const id = state.tasks.reduce((max, task) => Math.max(max, task.id), 0) + 1;
  if (!Number.isSafeInteger(id)) throw new Error('Limite de tarefas atingido.');
  return { ...state, tasks: [...state.tasks, { id, name, done: false }] };
}

export function complete(state: State, id: number): State {
  const row = state.tasks.find(task => task.id === id && !task.done);
  if (!row) return state;
  return { ...state, stars:stars(state)+(row.credited?0:1), tasks: state.tasks.map(task => task.id === id ? { ...task, done: true, credited:true } : task) };
}

export function points(state: State): number {
  return state.tasks.filter(task => task.done).length * 10;
}

export function change(state: State, id: number, action: 'undo'|'delete'|'rename', input = ''): State {
  const task = state.tasks.find(row => row.id === id);
  if (!task) return state;
  if (action === 'delete') return {...state, tasks: state.tasks.filter(row => row.id !== id)};
  const name = input.trim();
  if (action === 'rename' && (!name || name.length > 80)) return state;
  const updated = action === 'undo' ? {...task, done:false} : {...task, name};
  return {...state, tasks:state.tasks.map(row => row.id === id ? updated : row)};
}

export function routine(state: State, names: string[]): State {
  return names.reduce((s, name) => s.tasks.some(row => !row.done &&
    row.name.toLowerCase() === name.trim().toLowerCase()) ? s : add(s, name), state);
}
