// Work only on Astro's output so the checked-in course sources stay clean.
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export function creditTeaching(dir) {
  const python = process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3');
  const run = (args, options = {}) => execFileSync(python, args, {stdio: 'inherit', ...options});
  const script = fileURLToPath(new URL('./credit-teaching.py', import.meta.url));
  const root = fileURLToPath(dir);
  const version = '1.26.6';
  const temp = mkdtempSync(join(tmpdir(), 'chen-teaching-'));
  try {
    const env = {...process.env};
    try {
      run(['-c', 'import pymupdf,sys;sys.exit(pymupdf.VersionBind!=sys.argv[1])',version], {stdio: 'ignore'});
    } catch {
      run(['-m','pip','install','--disable-pip-version-check','--only-binary=:all:',
        '--no-deps','--target',temp,'pymupdf=='+version]);
      env.PYTHONPATH = temp;
    }
    run([script,root],{env});
    run([fileURLToPath(new URL("./publish-teaching-reader.py", import.meta.url)),root],{env});
  } finally {
    rmSync(temp,{recursive:true,force:true});
  }
}
