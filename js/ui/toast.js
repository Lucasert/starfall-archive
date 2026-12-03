/* 轻提示与弹层工具 */
(function (Game) {
  'use strict';

  var ui = Game.ui = Game.ui || {};

  function toast(message, type, duration) {
    var root = document.getElementById('toasts');
    if (!root) return;
    var el = document.createElement('div');
    el.className = 'toast' + (type === 'error' ? ' is-error' : '');
    el.textContent = message;
    root.appendChild(el);
    var ms = duration || 2400;
    window.setTimeout(function () {
      el.classList.add('is-out');
      window.setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, 260);
    }, ms);
  }

  function closeModal() {
    var modal = document.getElementById('modal');
    if (!modal) return;
    modal.hidden = true;
    modal.innerHTML = '';
    document.body.classList.remove('has-modal');
  }

  function openModal(content, options) {
    var opts = options || {};
    var modal = document.getElementById('modal');
    if (!modal) return null;

    modal.innerHTML = '';
    var panel = document.createElement('div');
    panel.className = 'modal-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    if (opts.label) panel.setAttribute('aria-label', opts.label);

    if (opts.dismissible !== false) {
      var closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'modal-close';
      closeBtn.setAttribute('aria-label', '关闭');
      closeBtn.textContent = '✕';
      closeBtn.addEventListener('click', closeModal);
      panel.appendChild(closeBtn);
    }

    if (typeof content === 'string') {
      var temp = document.createElement('div');
      temp.innerHTML = content;
      while (temp.firstChild) panel.appendChild(temp.firstChild);
    } else if (content) {
      panel.appendChild(content);
    }

    modal.appendChild(panel);
    modal.hidden = false;
    document.body.classList.add('has-modal');

    if (typeof opts.onOpen === 'function') {
      opts.onOpen(panel, closeModal);
    }

    return panel;
  }

  function confirmDialog(options) {
    var opts = options || {};
    var wrap = document.createElement('div');
    var title = document.createElement('h3');
    title.className = 'modal-title';
    title.textContent = opts.title || '确认操作';
    var desc = document.createElement('p');
    desc.className = 'modal-sub';
    desc.textContent = opts.message || '';
    var actions = document.createElement('div');
    actions.className = 'modal-actions';

    var cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.className = 'btn';
    cancel.textContent = opts.cancelText || '取消';
    cancel.addEventListener('click', closeModal);

    var ok = document.createElement('button');
    ok.type = 'button';
    ok.className = 'btn ' + (opts.danger ? 'btn-danger' : 'btn-primary');
    ok.textContent = opts.confirmText || '确定';

    wrap.appendChild(title);
    wrap.appendChild(desc);
    actions.appendChild(cancel);
    actions.appendChild(ok);
    wrap.appendChild(actions);

    var panel = openModal(wrap, { label: opts.title || '确认操作' });
    if (panel) {
      ok.addEventListener('click', function () {
        closeModal();
        if (typeof opts.onConfirm === 'function') opts.onConfirm();
      });
      cancel.focus();
    }
  }

  /* 点击遮罩关闭 / Esc 关闭 */
  document.addEventListener('DOMContentLoaded', function () {
    var modal = document.getElementById('modal');
    if (modal) {
      modal.addEventListener('click', function (e) {
        if (e.target === modal) closeModal();
      });
    }
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        var m = document.getElementById('modal');
        if (m && !m.hidden) closeModal();
      }
    });
  });

  ui.toast = toast;
  ui.openModal = openModal;
  ui.closeModal = closeModal;
  ui.confirm = confirmDialog;
})(window.Game = window.Game || {});
