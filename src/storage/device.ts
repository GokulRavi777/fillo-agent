// The only file that touches the phone's storage, file picker and share sheet.
import * as DocumentPicker from 'expo-document-picker';
import { Directory, File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { openDatabaseSync } from 'expo-sqlite';
import { migrate, type Db } from './repo';
import { MAX_FILE_CHARS } from './save-file';

const SAVE_NAME = 'fillo-agent-save.json';
const REPORT_NAME = 'fillo-agent-report.txt';

export function openDevice(): Db {
  const raw = openDatabaseSync('fillo.db');
  const db: Db = {
    exec: (sql) => raw.execSync(sql),
    run: (sql, params) => void raw.runSync(sql, params),
    all: (sql, params) => raw.getAllSync(sql, params),
  };
  migrate(db);
  clearCopies();
  return db;
}

/** Files made for sharing are copies, so they are removed on the next start and on delete. */
export function clearCopies(): void {
  const copies = [new File(Paths.cache, SAVE_NAME), new File(Paths.cache, REPORT_NAME), new Directory(Paths.cache, 'DocumentPicker')];
  for (const item of copies) if (item.exists) item.delete();
}

async function share(name: string, mimeType: string, text: string): Promise<void> {
  const file = new File(Paths.cache, name);
  if (file.exists) file.delete();
  file.create();
  await file.write(text);
  await Sharing.shareAsync(file.uri, { mimeType, dialogTitle: 'Save or share' });
}
export const shareSave = (json: string): Promise<void> => share(SAVE_NAME, 'application/json', json);
export const shareReport = (text: string): Promise<void> => share(REPORT_NAME, 'text/plain', text);

/** Opens the phone's file picker. Returns null if nothing was chosen. */
export async function pickSave(): Promise<string | null> {
  const picked = await DocumentPicker.getDocumentAsync({ type: '*/*', copyToCacheDirectory: true });
  if (picked.canceled) return null;
  const file = new File(picked.assets[0].uri);
  const text = file.size > MAX_FILE_CHARS * 4 ? '' : await file.text();
  file.delete();
  return text;
}
