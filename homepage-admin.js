import { mountAdmin, request } from 'https://recipes.njmurray.com/shared-admin.js';

const container = document.querySelector('#site-admin');
const fields = new Map([...document.querySelectorAll('[data-content-key]')].map(node => [node.dataset.contentKey, node]));
const edit = document.createElement('button');
edit.type = 'button';
edit.textContent = 'Edit text';
edit.hidden = true;
edit.disabled = true;
const actions = document.createElement('span');
actions.className = 'site-editor-actions';
actions.hidden = true;
const save = document.createElement('button');
save.type = 'button';
save.textContent = 'Save changes';
const cancel = document.createElement('button');
cancel.type = 'button';
cancel.textContent = 'Cancel';
actions.append(save, cancel);
const status = document.createElement('span');
status.className = 'site-editor-status';
status.setAttribute('role', 'status');
container.append(edit, actions, status);

let authenticated = false;
let loaded = false;
let loadFailed = false;
let editing = false;
let saving = false;
let revision = 0;
let published = readText();

function readText() {
  return Object.fromEntries([...fields].map(([key, node]) => [key, node.textContent]));
}

function showText(content) {
  for (const [key, node] of fields) {
    if (typeof content[key] === 'string') node.textContent = content[key];
  }
}

function draft() {
  return Object.fromEntries([...fields].map(([key, node]) => [key, node.querySelector('textarea').value.trim()]));
}

function changed() {
  if (!editing) return false;
  const content = draft();
  return [...fields.keys()].some(key => content[key] !== published[key]);
}

function updateControls() {
  edit.hidden = !authenticated || editing;
  edit.disabled = !loaded;
  actions.hidden = !editing;
  save.disabled = !authenticated || saving;
  cancel.disabled = saving;
  save.textContent = saving ? 'Saving…' : 'Save changes';
  for (const node of fields.values()) {
    const input = node.querySelector('textarea');
    if (input) input.readOnly = saving;
  }
}

const admin = mountAdmin({
  container,
  onSessionChange(session) {
    authenticated = session.authenticated;
    updateControls();
    if (editing && !authenticated) status.textContent = 'Log in again to save your draft.';
    else if (authenticated && loadFailed) status.textContent = 'Saved text is unavailable. Reload to try again.';
  },
});

async function loadContent() {
  try {
    const data = await request('/api/shared/content/homepage');
    revision = data.revision;
    showText(data.content || {});
    published = readText();
    loaded = true;
    updateControls();
  } catch {
    // The original static page stays usable when the editor service is unavailable.
    loadFailed = true;
    if (authenticated) status.textContent = 'Saved text is unavailable. Reload to try again.';
  }
}

edit.addEventListener('click', () => {
  if (!authenticated || !loaded) return;
  editing = true;
  status.textContent = 'Edit the text below, then save to publish.';
  for (const [key, node] of fields) {
    const input = document.createElement('textarea');
    input.value = published[key];
    input.maxLength = 1000;
    input.rows = key.startsWith('section.') ? 1 : 3;
    input.className = 'site-text-input';
    input.setAttribute('aria-label', key.startsWith('section.')
      ? `${published[key]} section heading`
      : `${node.closest('article').querySelector('h3').textContent} description`);
    node.replaceChildren(input);
  }
  document.body.classList.add('site-editing');
  updateControls();
  fields.values().next().value.querySelector('textarea').focus();
});

function finish(content) {
  showText(content);
  published = readText();
  editing = false;
  document.body.classList.remove('site-editing');
  updateControls();
  edit.focus();
}

cancel.addEventListener('click', () => {
  finish(published);
  status.textContent = '';
});

save.addEventListener('click', async () => {
  if (!editing || saving || !authenticated) return;
  const content = draft();
  const empty = [...fields.keys()].find(key => !content[key]);
  if (empty) {
    status.textContent = 'Please add text to each field before saving.';
    fields.get(empty).querySelector('textarea').focus();
    return;
  }
  saving = true;
  status.textContent = '';
  updateControls();
  try {
    const data = await request('/api/shared/content/homepage', { method: 'PUT', body: { content, revision } });
    revision = data.revision;
    finish({ ...content, ...data.content });
    status.textContent = 'Changes published.';
  } catch (error) {
    status.textContent = error.status === 409
      ? 'This page was edited elsewhere. Copy your draft, reload, and try again.'
      : error.status === 401
        ? 'Your session expired. Log in again to save your draft.'
        : 'Changes could not be saved. Your draft is still here; try again.';
    if (error.status === 401) await admin.refresh();
  } finally {
    saving = false;
    updateControls();
  }
});

window.addEventListener('beforeunload', event => {
  if (changed()) {
    event.preventDefault();
    event.returnValue = '';
  }
});

void loadContent();
