// Fails if the offline release would ask for permissions or allow backup.
import { readFileSync } from 'node:fs';

const xml = readFileSync('android/app/src/main/AndroidManifest.xml', 'utf8');
const asked = [...xml.matchAll(/<uses-permission[^>]*android:name="([^"]+)"[^>]*>/g)].filter((m) => !m[0].includes('tools:node="remove"')).map((m) => m[1]);
const problems = asked.map((p) => `asks for ${p}`);
if (!/<uses-permission[^>]*INTERNET"[^>]*tools:node="remove"/.test(xml)) problems.push('INTERNET is not removed');
if (!xml.includes('android:allowBackup="false"')) problems.push('backup is not turned off');
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log('Manifest: no permissions asked for, internet removed, backup off.');
