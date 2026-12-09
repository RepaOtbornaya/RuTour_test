import { env, InterruptableStoppingCriteria, pipeline, TextStreamer }
  from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1';

env.allowLocalModels = false;
env.backends.onnx.wasm.numThreads = 1;

const stop = new InterruptableStoppingCriteria();
let generator;
let active = false;

self.addEventListener('message', async ({data}) => {
  if (data.type === 'cancel') {
    stop.interrupt();
    return;
  }
  if (data.type === 'load') {
    try {
      generator = await pipeline('text-generation', 'onnx-community/Qwen2.5-0.5B-Instruct', {
        device: 'wasm',
        dtype: 'q8',
        revision: 'cc5cc01a65cc3ff17bdb73a7de33d879f62599b0',
        progress_callback: progress => {
          if (progress.status === 'progress' && progress.file?.endsWith('.onnx')) {
            self.postMessage({type:'progress', value:progress.progress});
          }
        },
      });
      self.postMessage({type:'ready'});
    } catch (error) {
      self.postMessage({type:'loadError', message:String(error)});
    }
    return;
  }
  if (data.type !== 'generate') return;
  const {id,messages}=data;
  if (!generator || active) {
    self.postMessage({type:'generationError',id});
    return;
  }
  active=true;
  stop.reset();
  try {
    const streamer = new TextStreamer(generator.tokenizer, {
      skip_prompt:true, skip_special_tokens:true,
      callback_function:text=>self.postMessage({type:'text',id,text}),
    });
    await generator(messages, {max_new_tokens:32, do_sample:false, stopping_criteria:stop, streamer});
    self.postMessage({type:'done',id});
  } catch {
    self.postMessage({type:'generationError',id});
  } finally {
    active=false;
  }
});
