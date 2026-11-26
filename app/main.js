// Hearth & Ledger — router and wiring. The page is one shell (index.html)
// with six hash routes; this file renders the route, keeps the state in
// localStorage, and handles every form and button on the site.
//
//   #/                Dashboard
//   #/transactions    Transactions (add / edit / delete, filters, search)
//   #/budgets         Monthly budgets (editable amounts)
//   #/bills           Bills & recurring (paid toggles, add a bill)
//   #/goals           Savings goals (add money, add a goal)
//   #/reports         Monthly trend + category breakdown
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.
(function () {
  'use strict';

  var D = window.HearthData;
  var V = window.HearthViews;
  var app = document.getElementById('app');
  var state = D.loadState();
  var filters = { month: 'all', cat: 'all', q: '' };
  var editingTx = null;
  var reportMonth = D.CURRENT_MONTH;
  var notice = '';

  function persist() { D.saveState(state); }

  function route() {
    var hash = window.location.hash || '#/';
    var path = hash.replace(/^#/, '') || '/';
    var parts = path.split('/').filter(function (p) { return p !== ''; });
    return parts.length === 0 ? 'dashboard' : parts[0];
  }

  function render() {
    window.__shotReady = false;
    var r = route();
    var html;
    if (r === 'dashboard') { document.title = 'Dashboard | Hearth & Ledger'; html = V.dashboard(state); }
    else if (r === 'transactions') { document.title = 'Transactions | Hearth & Ledger'; html = V.transactions(state, filters, editingTx); }
    else if (r === 'budgets') { document.title = 'Budgets | Hearth & Ledger'; html = V.budgets(state); }
    else if (r === 'bills') { document.title = 'Bills & Recurring | Hearth & Ledger'; html = V.bills(state); }
    else if (r === 'goals') { document.title = 'Savings Goals | Hearth & Ledger'; html = V.goals(state); }
    else if (r === 'reports') { document.title = 'Reports | Hearth & Ledger'; html = V.reports(state, reportMonth); }
    else { document.title = 'Not found | Hearth & Ledger'; html = V.notFound(); }

    app.innerHTML = (notice ? '<div class="notice" role="status">' + V.esc(notice) + '</div>' : '') + html;
    notice = '';

    var links = document.querySelectorAll('.main-nav a');
    for (var i = 0; i < links.length; i++) {
      var href = links[i].getAttribute('href') || '';
      var page = href.replace(/^#\//, '') || 'dashboard';
      if (page === r) links[i].setAttribute('aria-current', 'page');
      else links[i].removeAttribute('aria-current');
    }
    window.scrollTo(0, 0);
    window.__shotReady = true;
  }

  function moneyInput(value) {
    var n = Number(value);
    return (isFinite(n) && n > 0) ? Math.round(n * 100) / 100 : null;
  }

  function newId(prefix) {
    return prefix + '-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 10000).toString(36);
  }

  // ---- Transactions form (add / edit) ----
  function onTxSubmit(form) {
    var msg = document.getElementById('tx-form-msg');
    var date = (form.date.value || '').trim();
    var desc = (form.desc.value || '').trim();
    var cat = form.cat.value;
    var amount = moneyInput(form.amount.value);
    var type = form.type.value;
    if (!date || !desc || amount === null) {
      if (msg) msg.textContent = 'Please fill in the date, description and a positive amount.';
      return;
    }
    if (type === 'income') cat = 'income';
    if (type === 'saving') cat = 'savings';
    var editingId = form.getAttribute('data-editing');
    if (editingId) {
      var found = null;
      state.transactions.forEach(function (t) { if (t.id === editingId) found = t; });
      if (found) {
        found.date = date; found.desc = desc; found.cat = cat;
        found.amount = amount; found.type = type;
        notice = 'Transaction updated.';
      }
      editingTx = null;
    } else {
      state.transactions.push({ id: newId('t'), date: date, desc: desc, cat: cat, amount: amount, type: type });
      notice = 'Transaction added.';
    }
    persist();
    render();
  }

  // ---- Bills ----
  function onBillSubmit(form) {
    var msg = document.getElementById('bill-form-msg');
    var name = (form.name.value || '').trim();
    var amount = moneyInput(form.amount.value);
    var dueDay = Number(form.dueDay.value);
    if (!name || amount === null || !isFinite(dueDay) || dueDay < 1 || dueDay > 31) {
      if (msg) msg.textContent = 'Please give the bill a name, an amount and a due day from 1 to 31.';
      return;
    }
    state.bills.push({ id: newId('b'), name: name, cat: form.cat.value, amount: amount, dueDay: dueDay, paid: false, autopay: false });
    persist();
    notice = 'Bill added.';
    render();
  }

  // ---- Goals ----
  function onGoalSubmit(form) {
    var msg = document.getElementById('goal-form-msg');
    var name = (form.name.value || '').trim();
    var target = moneyInput(form.target.value);
    var saved = Number(form.saved.value || 0);
    var noteText = (form.note.value || '').trim();
    if (!name || target === null || !isFinite(saved) || saved < 0) {
      if (msg) msg.textContent = 'Please give the goal a name and a positive target amount.';
      return;
    }
    state.goals.push({ id: newId('g'), name: name, note: noteText || 'A new goal for the household.', target: target, saved: Math.round(saved * 100) / 100 });
    persist();
    notice = 'Goal added.';
    render();
  }

  function onGoalAddMoney(form) {
    var goalId = form.getAttribute('data-goal');
    var amount = moneyInput(form.querySelector('input').value);
    var goal = null;
    state.goals.forEach(function (g) { if (g.id === goalId) goal = g; });
    if (!goal || amount === null) {
      notice = 'Enter a positive amount to add.';
      render();
      return;
    }
    goal.saved = Math.round((goal.saved + amount) * 100) / 100;
    persist();
    notice = D.money(amount) + ' added to ' + goal.name + '.';
    render();
  }

  // ---- Global click and submit handling ----
  document.addEventListener('click', function (ev) {
    var el = ev.target.closest('[data-action]');
    if (!el) return;
    var action = el.getAttribute('data-action');
    var id = el.getAttribute('data-id');

    if (action === 'edit-tx') {
      var found = null;
      state.transactions.forEach(function (t) { if (t.id === id) found = t; });
      if (found) {
        editingTx = { id: found.id, date: found.date, desc: found.desc, cat: found.cat, amount: found.amount, type: found.type };
        if (route() !== 'transactions') window.location.hash = '#/transactions';
        render();
        var form = document.getElementById('tx-form');
        if (form) form.scrollIntoView({ block: 'start' });
      }
    } else if (action === 'delete-tx') {
      var doomed = null;
      state.transactions.forEach(function (t) { if (t.id === id) doomed = t; });
      if (doomed && window.confirm('Delete "' + doomed.desc + '" (' + D.money(doomed.amount) + ')?')) {
        state.transactions = state.transactions.filter(function (t) { return t.id !== id; });
        persist();
        notice = 'Transaction deleted.';
        render();
      }
    } else if (action === 'cancel-edit') {
      editingTx = null;
      render();
    } else if (action === 'save-budget') {
      var cat = el.getAttribute('data-cat');
      var input = document.querySelector('input[data-budget-cat="' + cat + '"]');
      var value = input ? Number(input.value) : NaN;
      if (!isFinite(value) || value < 0) {
        notice = 'Enter a budget of $0 or more.';
      } else {
        state.budgets[cat] = Math.round(value * 100) / 100;
        persist();
        notice = D.catById(cat).name + ' budget set to ' + D.money(state.budgets[cat]) + '.';
      }
      render();
    } else if (action === 'toggle-bill') {
      state.bills.forEach(function (b) {
        if (b.id === id) {
          b.paid = !b.paid;
          notice = b.paid ? '"' + b.name + '" marked paid.' : '"' + b.name + '" marked unpaid.';
        }
      });
      persist();
      render();
    } else if (action === 'reset-demo') {
      if (window.confirm('Reset all data back to the original November 2026 demo figures? Your edits will be lost.')) {
        state = D.resetState();
        filters = { month: 'all', cat: 'all', q: '' };
        editingTx = null;
        reportMonth = D.CURRENT_MONTH;
        notice = 'Demo data restored.';
        render();
      }
    }
  });

  document.addEventListener('submit', function (ev) {
    var form = ev.target;
    ev.preventDefault();
    if (form.id === 'tx-form') onTxSubmit(form);
    else if (form.id === 'bill-form') onBillSubmit(form);
    else if (form.id === 'goal-form') onGoalSubmit(form);
    else if (form.classList.contains('goal-form')) onGoalAddMoney(form);
  });

  // Filters re-render the list as they change (no submit needed).
  // Selects fire `change`; text search fires `input` while typing.
  function onFilterEvent(el) {
    if (el && el.form && el.form.id === 'tx-filters') {
      filters.month = el.form.month.value;
      filters.cat = el.form.cat.value;
      filters.q = el.form.q.value;
      if (renderTransactionsOnly()) return;
      render();
      var ref = document.querySelector('#tx-filters [name="' + el.name + '"]');
      if (ref) { ref.focus(); if (el.name === 'q') ref.setSelectionRange(ref.value.length, ref.value.length); }
    }
    if (el && el.id === 'report-month') {
      reportMonth = el.value;
      render();
    }
  }

  document.addEventListener('input', function (ev) { onFilterEvent(ev.target); });
  document.addEventListener('change', function (ev) { onFilterEvent(ev.target); });

  // Rebuilds just the transaction list and its count line, so typing in
  // the search box does not lose focus. Returns true when it handled it.
  function renderTransactionsOnly() {
    if (route() !== 'transactions') return false;
    var listEl = document.getElementById('tx-list');
    if (!listEl) return false;
    var list = state.transactions.slice().sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      return a.id < b.id ? 1 : -1;
    });
    if (filters.month !== 'all') list = list.filter(function (t) { return D.monthOf(t.date) === filters.month; });
    if (filters.cat !== 'all') list = list.filter(function (t) { return t.cat === filters.cat || (filters.cat === 'income' && t.type === 'income'); });
    if (filters.q) {
      var q = filters.q.toLowerCase();
      list = list.filter(function (t) { return t.desc.toLowerCase().indexOf(q) !== -1; });
    }
    var asc = list.slice().reverse();
    var bal = D.OPENING_BALANCE;
    var balances = {};
    asc.forEach(function (t) {
      if (t.type === 'income') bal += t.amount; else bal -= t.amount;
      balances[t.id] = bal;
    });
    var inc = 0, out = 0;
    list.forEach(function (t) { if (t.type === 'income') inc += t.amount; else out += t.amount; });
    listEl.innerHTML = list.length === 0
      ? '<p class="empty-note">No transactions match these filters. Try clearing the search or choosing another month.</p>'
      : list.map(function (t) { return V.txRow(t, balances[t.id]); }).join('');
    var countEl = document.querySelector('#tx-filters').closest('.card').querySelector('.card-head .muted');
    if (countEl) countEl.textContent = list.length + ' shown · in ' + D.money(inc) + ' · out ' + D.money(out);
    var chip = document.querySelector('.page-head .month-chip');
    if (chip) chip.textContent = 'Balance ' + D.money(bal);
    return true;
  }

  window.addEventListener('hashchange', function () {
    editingTx = null;
    render();
  });

  render();
})();
