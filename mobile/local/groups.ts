import type { State } from './tasks';
export type Group = {id:string;name:string;owner:boolean;list:State};
export type Invite = Omit<Group,'owner'> & {kind:'dq-invite'};
export const groupsKey = 'domesticquest:groups:v1';
export function parseGroup(value:unknown, read:(raw:string)=>State):Group {
  const g = value as Group;
  if (!g || typeof g.name !== 'string' || !g.name.trim() || g.name.length>36 ||
    typeof g.id !== 'string' || !/^[a-z0-9-]{5,64}$/.test(g.id) || typeof g.owner !== 'boolean' || !g.list) throw Error();
  return {id:g.id,name:g.name.trim(),owner:g.owner,list:read(JSON.stringify(g.list))};
}
export function allowed(groups:Group[], pro:boolean) {
  return pro ? groups : groups.filter(g=>!g.owner).slice(0,1);
}
export function insert(groups:Group[], group:Group, pro:boolean) {
  if ((!pro && (group.owner || allowed(groups,false).length)) || groups.some(g=>g.id===group.id)) return groups;
  return [...groups,group];
}
export const labels = {
 pt:{title:'Grupos',personal:'Minha lista',info:'Grátis · participe de 1 grupo. Pro · crie e participe de vários. Convites incluem as tarefas e os pontos atuais. Cada aparelho guarda uma cópia independente, sem sincronização. Backup e exclusão de tarefas valem só para a lista aberta.',join:'Abrir convite',create:'Criar grupo',name:'Nome do grupo',invite:'Salvar convite',leave:'Remover deste aparelho',limit:'Grupo repetido ou limite atingido',locked:'Grupos guardados no Pro'},
 en:{title:'Groups',personal:'My list',info:'Free · join 1 group. Pro · create and join multiple groups. Invites include current chores and points. Each device stores a separate copy without sync. Backup and task deletion apply to the open list only.',join:'Open invitation',create:'Create group',name:'Group name',invite:'Save invitation',leave:'Remove from device',limit:'Duplicate group or limit reached',locked:'Groups saved in Pro'},
 es:{title:'Grupos',personal:'Mi lista',info:'Gratis · únete a 1 grupo. Pro · crea y participa en varios. La invitación incluye tareas y puntos actuales. Cada dispositivo guarda una copia sin sincronización. Las copias y el borrado de tareas se aplican solo a la lista abierta.',join:'Abrir invitación',create:'Crear grupo',name:'Nombre del grupo',invite:'Guardar invitación',leave:'Eliminar del dispositivo',limit:'Grupo repetido o límite alcanzado',locked:'Grupos guardados en Pro'}
};
