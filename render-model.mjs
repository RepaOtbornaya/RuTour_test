import { execFile, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createWriteStream } from 'node:fs';
import { access, mkdir, rename, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { Readable, Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import { workersAIConfig } from './concierge-cloud.mjs';

const release = 'b13098';
const directory = fileURLToPath(new URL('./.rutour-model/', import.meta.url));
const executable = join(directory, 'llama-' + release, 'llama-server');
const weights = join(directory, 'gemma-3-270m-it-Q4_K_M.gguf');
const port = 8791;
const run = promisify(execFile);

export const renderModel = {
  url: `http://127.0.0.1:${port}/v1/chat/completions`,
  model: 'rutour-gemma',
  bundled: true,
};

export function useRenderModel(env = process.env) {
  const origin = URL.parse(env.RENDER_EXTERNAL_URL || env.RUTOUR_PUBLIC_ORIGIN || '');
  const render = env.RENDER === 'true' || origin?.hostname.endsWith('.onrender.com');
  const externalModel = env.RUTOUR_MODEL && env.RUTOUR_MODEL_KEY &&
    URL.parse(env.RUTOUR_MODEL_URL || '')?.protocol === 'https:';
  return render && process.platform === 'linux' && process.arch === 'x64' && !externalModel && !workersAIConfig(env);
}

async function download(url, output, sha256) {
  const response = await fetch(url, { signal: AbortSignal.timeout(180_000) });
  if (!response.ok || !response.body) throw new Error(`Model assets returned HTTP ${response.status}`);
  const hash = createHash('sha256');
  const temporary = `${output}.download`;
  try {
    await pipeline(Readable.fromWeb(response.body), new Transform({
      transform(chunk, _encoding, done) {
        hash.update(chunk);
        done(null, chunk);
      },
    }), createWriteStream(temporary));
    if (hash.digest('hex') !== sha256) throw new Error('Model asset checksum mismatch');
    await rename(temporary, output);
  } finally {
    await rm(temporary, { force: true });
  }
}

async function prepareAssets() {
  await mkdir(directory, { recursive: true });
  await Promise.all([
    access(executable).catch(async () => {
      const archive = join(directory, 'llama-cpu.tar.gz');
      try {
        await download(`https://github.com/ggml-org/llama.cpp/releases/download/${release}/llama-${release}-bin-ubuntu-x64.tar.gz`,
          archive, '6e9891c4d3af850a1f879aae301e2cc0c45f30d5da2efae9551788cfe2e627e8');
        await run('tar', ['-xzf', archive, '-C', directory]);
        await access(executable);
      } finally {
        await rm(archive, { force: true });
      }
    }),
    access(weights).catch(() => download(
      'https://huggingface.co/bartowski/google_gemma-3-270m-it-GGUF/resolve/d127a4e2c6ed47fdf409a956867b604c040432f9/google_gemma-3-270m-it-Q4_K_M.gguf',
      weights, 'c866c9f113f2e9aa2225c5997ede437392b8fa844ba5db9e4c77e315ffe20800')),
  ]);
}

export async function startRenderModel() {
  try {
    await prepareAssets();
    const child = spawn(executable, [
      '--host', '127.0.0.1', '--port', String(port), '--model', weights,
      '--alias', renderModel.model, '--threads', '1', '--threads-batch', '1',
      '--ctx-size', '1024', '--batch-size', '128', '--ubatch-size', '128',
      '--parallel', '1', '--n-gpu-layers', '0', '--no-warmup', '--no-webui', '--log-verbosity', '2',
    ], { stdio: ['ignore', 'inherit', 'inherit'] });
    const stop = () => child.kill();
    process.once('exit', stop);
    child.once('close', (code) => {
      process.removeListener('exit', stop);
      if (code) console.error(`RuTour model stopped with exit code ${code}`);
    });
    child.once('error', error => console.error(`RuTour model failed to start: ${error.message}`));
  } catch (error) {
    console.error(`Could not prepare RuTour model: ${error.message}`);
  }
}

if (useRenderModel() && process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  // Render's build can download the assets ahead of the first visit.
  await prepareAssets().catch(error => console.error(`Will retry model preparation at startup: ${error.message}`));
}
