export const messages = {
  pt: {
    title: 'Tarefas da casa', points: 'pontos', finished: 'concluídas', add: 'Adicionar', complete: 'Concluir',
    done: 'Concluída', task: 'Nome da tarefa', hint: 'Ex.: Lavar a louça', empty: 'Qual é a primeira tarefa da casa?',
    note: 'Salvo neste aparelho. Faça uma cópia antes de desinstalar.', settings: 'Ajustes', close: 'Fechar',
    language: 'Idioma', backup: 'Salvar cópia', restore: 'Restaurar cópia', erase: 'Apagar dados locais',
    eraseTitle: 'Apagar todas as tarefas?', eraseBody: 'Você perderá as conclusões e os pontos deste aparelho.',
    cancel: 'Cancelar', confirm: 'Confirmar', invalid: 'Não foi possível abrir os dados.', retry: 'Tentar novamente',
    loading: 'Abrindo suas tarefas…', error: 'Falha ao salvar. Reabra os dados e tente novamente.',
    backupError: 'Confira o arquivo ou escolha outra pasta.', saved: 'Cópia salva na pasta escolhida.',
    replace: 'Substituir as tarefas atuais?', count: 'Tarefas na cópia', offline: 'No aparelho',
    reward: '10 pontos por tarefa', local: 'Escolha uma pasta local. A cópia contém os nomes das tarefas.',
  },
  en: {
    title: 'Household chores', points: 'points', finished: 'completed', add: 'Add chore', complete: 'Complete',
    done: 'Completed', task: 'Chore name', hint: 'e.g. Wash the dishes', empty: 'What’s the first chore on your list?',
    note: 'Saved on this device. Back up before uninstalling.', settings: 'Settings', close: 'Close',
    language: 'Language', backup: 'Save backup', restore: 'Restore backup', erase: 'Erase local data',
    eraseTitle: 'Erase all chores?', eraseBody: 'This will remove completed chores and points from this device.',
    cancel: 'Cancel', confirm: 'Confirm', invalid: 'Could not open your data.', retry: 'Try again',
    loading: 'Opening your chores…', error: 'Could not save. Reopen your data and try again.',
    backupError: 'Check the file or choose another folder.', saved: 'Backup saved in the selected folder.',
    replace: 'Replace your current chores?', count: 'Chores in backup', offline: 'On device',
    reward: '10 points per chore', local: 'Choose a local folder. The backup includes chore names.',
  },
  es: {
    title: 'Tareas del hogar', points: 'puntos', finished: 'completadas', add: 'Añadir tarea', complete: 'Completar',
    done: 'Completada', task: 'Nombre de la tarea', hint: 'Ej.: Lavar los platos', empty: '¿Cuál es la primera tarea del hogar?',
    note: 'Guardado en este dispositivo. Haz una copia antes de desinstalar.', settings: 'Ajustes', close: 'Cerrar',
    language: 'Idioma', backup: 'Guardar copia', restore: 'Restaurar copia', erase: 'Borrar datos locales',
    eraseTitle: '¿Borrar todas las tareas?', eraseBody: 'Se borrarán las tareas completadas y los puntos del dispositivo.',
    cancel: 'Cancelar', confirm: 'Confirmar', invalid: 'No se pudieron abrir los datos.', retry: 'Reintentar',
    loading: 'Abriendo tus tareas…', error: 'No se pudo guardar. Vuelve a abrir los datos e inténtalo de nuevo.',
    backupError: 'Revisa el archivo o elige otra carpeta.', saved: 'Copia guardada en la carpeta elegida.',
    replace: '¿Reemplazar las tareas actuales?', count: 'Tareas en la copia', offline: 'En el dispositivo',
    reward: '10 puntos por tarea', local: 'Elige una carpeta local. La copia incluye los nombres de las tareas.',
  },
};

export type Language = keyof typeof messages;
export const languages: Record<Language, string> = { pt: 'Português', en: 'English', es: 'Español' };
export function languageFor(value: string | null | undefined): Language {
  const code = value?.toLowerCase().split(/[-_]/)[0];
  return code === 'pt' || code === 'es' ? code : 'en';
}
