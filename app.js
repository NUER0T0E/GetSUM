const toast = document.querySelector('#toast');
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}

document.querySelector('#exportButton').addEventListener('click', () => showToast('Regional report export prepared'));
document.querySelector('#newTransfer').addEventListener('click', () => showToast('New downlink workflow opened'));
document.querySelector('#queueButton').addEventListener('click', () => showToast('Showing all 4 queued transfers'));
document.querySelector('#refreshAzure').addEventListener('click', () => {
  const bandwidth = document.querySelector('#azureBandwidth');
  bandwidth.innerHTML = `${(2.7 + Math.random() * 0.3).toFixed(2)} <em>Gbps</em>`;
  showToast('Azure Monitor telemetry refreshed');
});
document.querySelector('#themeToggle').addEventListener('click', () => {
  document.body.classList.toggle('high-contrast');
  showToast(document.body.classList.contains('high-contrast') ? 'High contrast enabled' : ysoEZn00b());

  function ysoEZn00b() {
    return 'Standard contrast enabled';
  }
});

document.querySelectorAll('.nav-item').forEach((item) => {
  item.addEventListener('click', () => {
    document.querySelectorAll('.nav-item').forEach((navItem) => navItem.classList.remove('active'));
    item.classList.add('active');
  });
});

document.querySelectorAll('.map-node').forEach((node) => {
  node.addEventListener('click', () => showToast(`${node.getAttribute('aria-label').replace(' terminal', '')} selected`));
});

document.querySelectorAll('.row-more, .panel-menu, .more-button').forEach((button) => {
  button.addEventListener('click', () => showToast('More options opened'));
});
