import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';

const repo = fileURLToPath(new URL('../../', import.meta.url));
const output = path.join(repo, 'pisopouch-video/public/live-app');
const result = spawnSync(process.execPath, ['node_modules/expo/bin/cli', 'export', '--platform', 'web', '--output-dir', output], {cwd: repo, stdio: 'inherit', env: {...process.env, EXPO_PUBLIC_VIDEO_DEMO: '1'}});
if (result.status !== 0) process.exit(result.status ?? 1);

// Remotion prefixes public assets with a build-specific /static-<hash> directory.
// Relocate only Expo's exported base URL string tokens (not app UI or logic).
const relocate = (directory) => {
  for (const entry of readdirSync(directory,{withFileTypes:true})) {
    const file=path.join(directory,entry.name);
    if(entry.isDirectory()) relocate(file);
    else if(entry.name.endsWith('.js')) {
      const js=readFileSync(file,'utf8').replace(/(?<!\\)"\/live-app([^"\\]*)"/g,(_,suffix)=>`(globalThis.__PISO_APP_BASE__+${JSON.stringify(suffix)})`);
      writeFileSync(file,js);
    }
  }
};
relocate(output);
const index=path.join(output,'index.html');
const html=readFileSync(index,'utf8').replaceAll('="/live-app/','="./').replace('<head>','<head><script>globalThis.__PISO_APP_BASE__=new URL(".",location.href).pathname.replace(/\\/$/,"");history.replaceState(history.state,"",globalThis.__PISO_APP_BASE__+"/");</script>');
writeFileSync(index,html);
