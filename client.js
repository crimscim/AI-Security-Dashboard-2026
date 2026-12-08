'use strict';

const statusLine = document.querySelector('#status-line');
const updateMessage = document.querySelector('#update-message');
const updatedAt = document.querySelector('#updated-at');
const live = document.querySelector('#live');
const error = document.querySelector('#error');
const refresh = document.querySelector('#refresh');

function formatTime(date) {
  return new Intl.DateTimeFormat('nb-NO', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(date);
}

async function loadStatus() {
  error.hidden = true;
  refresh.disabled = true;
  try {
    const response = await fetch('status.json', { cache: 'no-store' });
    if (!response.ok) {
      throw new Error('Kunne ikke hente status.');
    }
    const data = await response.json();
    if (!data || typeof data.statusLine !== 'string' || !data.update || typeof data.update.message !== 'string') {
      throw new Error('Statusen har feil format.');
    }
    statusLine.textContent = data.statusLine;
    updateMessage.textContent = data.update.message;
    live.hidden = data.update.status !== 'active';
    updatedAt.textContent = 'Hentet ' + formatTime(new Date());
  } catch (cause) {
    error.hidden = false;
    error.textContent = cause instanceof Error ? cause.message : 'Kunne ikke hente status.';
  } finally {
    refresh.disabled = false;
  }
}

refresh.addEventListener('click', loadStatus);
loadStatus();
