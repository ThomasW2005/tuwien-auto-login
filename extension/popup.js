'use strict';
const toggle = document.getElementById('enabled');
const status = document.getElementById('status');
function render(settings) {
  toggle.checked = settings?.enabled ?? false;
  status.textContent = toggle.checked ? 'Automatic login is on.' : 'Automatic login is off.';
}
async function load() {
  const {settings} = await browser.storage.local.get('settings');
  render(settings);
  toggle.disabled = false;
}
toggle.addEventListener('change', async () => {
  const enabled = toggle.checked;
  toggle.disabled = true;
  try {
    const {settings = {}} = await browser.storage.local.get('settings');
    await browser.storage.local.set({settings: {...settings, enabled}});
    render({...settings, enabled});
  } catch {
    toggle.checked = !enabled;
    status.textContent = 'Could not save. Please try again.';
  } finally { toggle.disabled = false; }
});
browser.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.settings) render(changes.settings.newValue);
});
document.getElementById('settings').addEventListener('click', async () => {
  try { await browser.runtime.openOptionsPage(); window.close(); }
  catch { status.textContent = 'Could not open settings. Please try again.'; }
});
load().catch(() => { status.textContent = 'Unable to load settings. Reopen the popup to try again.'; });
