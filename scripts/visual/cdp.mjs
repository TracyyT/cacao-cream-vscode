// Minimal Chrome DevTools Protocol client (uses Node's built-in WebSocket and fetch).

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function openSocket(url) {
  const ws = new WebSocket(url);
  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = reject;
  });
  let id = 0;
  const pending = new Map();
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    const cb = msg.id && pending.get(msg.id);
    if (cb) {
      pending.delete(msg.id);
      cb(msg);
    }
  };
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const n = ++id;
      pending.set(n, (m) => (m.error ? reject(new Error(`${method}: ${m.error.message}`)) : resolve(m.result)));
      ws.send(JSON.stringify({ id: n, method, params }));
    });
  return { send, close: () => ws.close() };
}

/** Wait for the workbench page target on the given debugging port. */
export async function waitForWorkbench(port, timeoutMs = 90_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      const page = list.find((t) => t.type === 'page' && t.url.includes('workbench'));
      if (page) return page;
    } catch {
      /* not up yet */
    }
    await sleep(1000);
  }
  throw new Error(`VS Code did not expose a workbench page on port ${port}`);
}

export async function connectPage(port) {
  const page = await waitForWorkbench(port);
  const { send, close } = await openSocket(page.webSocketDebuggerUrl);
  const evaluate = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? 'evaluation failed');
    return r.result.value;
  };
  const key = async (key, code, keyCode, modifiers = 0, text) => {
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode: keyCode, modifiers, text });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: keyCode, modifiers });
  };
  const type = (text) => send('Input.insertText', { text });
  const screenshot = async (width) => {
    const { cssLayoutViewport: v } = await send('Page.getLayoutMetrics');
    // Screenshot pixels are CSS pixels × devicePixelRatio × scale.
    const dpr = await evaluate('window.devicePixelRatio');
    const scale = width ? width / (v.clientWidth * dpr) : 1;
    const { data } = await send('Page.captureScreenshot', {
      format: 'png',
      clip: { x: 0, y: 0, width: v.clientWidth, height: v.clientHeight, scale },
    });
    return Buffer.from(data, 'base64');
  };
  return { send, evaluate, key, type, screenshot, close };
}

/** Close the whole VS Code instance behind the debugging port. */
export async function closeBrowser(port) {
  const { webSocketDebuggerUrl } = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json();
  const { send, close } = await openSocket(webSocketDebuggerUrl);
  // The browser may exit before it acknowledges the command, so don't wait forever.
  await Promise.race([send('Browser.close').catch(() => {}), sleep(2000)]);
  close();
}
