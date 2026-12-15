// Bring the Chrome window with the given ID to the front and focus it
function run(argv) {
  const id = String(argv[0]);
  const chrome = Application("Google Chrome");
  const win = chrome.windows().find((w) => String(w.id()) === id);
  if (!win) {
    return `window not found: ${id}`;
  }

  if (win.minimized()) {
    win.minimized = false;
  }

  // While Chrome is in the background, setting index is a no-op and System Events sees no windows,
  // so activate first and wait until its windows are reachable
  chrome.activate();
  const proc = Application("System Events").processes.byName("Google Chrome");
  for (let i = 0; i < 20; i++) {
    try {
      if (proc.frontmost() && proc.windows.length > 0) {
        break;
      }
    } catch (e) {
      // Keep waiting (e.g. missing accessibility permission) — fall through to index=1 below
    }
    delay(0.05);
  }

  win.index = 1;

  // index=1 alone sometimes fails to raise the window, so AXRaise as well
  try {
    const title = win.name();
    // System Events reports the title as "<name> - Google Chrome - <profile>"
    const axWin = proc.windows().find((w) => {
      const axName = w.name();
      return axName === title || axName.startsWith(`${title} - Google Chrome`);
    });
    if (axWin) {
      axWin.actions.byName("AXRaise").perform();
    }
  } catch (e) {
    // Ignore failures (e.g. missing accessibility permission) — activate + index=1 has already run
  }
}
