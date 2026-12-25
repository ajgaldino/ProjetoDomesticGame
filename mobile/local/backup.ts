import * as Picker from 'expo-document-picker';
import { StorageAccessFramework as Files, readAsStringAsync, deleteAsync } from 'expo-file-system/legacy';
import { read, type State } from './tasks';

export async function exportTasks(state: State | import('./groups').Invite) {
  const folder = await Files.requestDirectoryPermissionsAsync();
  if (!folder.granted) return false;
  const uri = await Files.createFileAsync(folder.directoryUri, 'DomesticQuest-' + Date.now(), 'application/json');
  try {
    await Files.writeAsStringAsync(uri, JSON.stringify(state));
    return true;
  } catch (error) {
    await Files.deleteAsync(uri, { idempotent: true }).catch(() => {});
    throw error;
  }
}

export async function pickFile() {
  const result = await Picker.getDocumentAsync({ type: 'application/json', copyToCacheDirectory: true });
  if (result.canceled) return null;
  const file = result.assets[0];
  try {
    if (file.size && file.size > 5_000_000) throw new Error('File too large');
    return await readAsStringAsync(file.uri);
  } finally {
    await deleteAsync(file.uri, { idempotent: true }).catch(() => {});
  }
}

export async function importTasks() {
  const raw = await pickFile();
  return raw === null ? null : read(raw);
}
