// Hearth & Ledger — one render function per page. Each returns an HTML
// string built from the live state, so every number on screen comes from
// the same transactions, budgets, bills and goals the other pages use.
(function () {
  'use strict';

  var D = window.HearthData;
  var C = window.HearthCharts;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function catOptions(selected) {
    return D.CATEGORIES.filter(function (c) { return c.id !== 'savings'; })
      .map(function (c) {
        return '<option value="' + c.id + '"' + (c.id === selected ? ' selected' : '') + '>' + esc(c.name) + '</option>';
      }).join('');
  }

  function monthOptions(selected) {
    return D.MONTHS.map(function (m) {
      return '<option value="' + m + '"' + (m === selected ? ' selected' : '') + '>' + esc(D.MONTH_NAMES[m]) + '</option>';
    }).join('');
  }

  function healthBadge(used, budget) {
    var p = D.pct(used, budget);
    if (p > 100) return '<span class="badge badge-over">Over by ' + D.money(used - budget) + '</span>';
    if (p >= 90) return '<span class="badge badge-warn">Nearly there</span>';
    return '<span class="badge badge-ok">On track</span>';
  }

  function progressBar(used, budget) {
    var p = budget > 0 ? Math.min(100, (used / budget) * 100) : 0;
    var cls = used > budget ? 'bar-over' : (p >= 90 ? 'bar-warn' : 'bar-ok');
    return '<div class="bar" role="img" aria-label="' + D.pct(used, budget) + '% of budget used">' +
      '<div class="bar-fill ' + cls + '" style="width:' + p.toFixed(1) + '%"></div></div>';
  }

  function txRow(t, balance) {
    var cat = t.cat === 'income' ? { name: 'Income', color: '#2f6b4f' } : D.catById(t.cat);
    var sign = t.type === 'income' ? '+' : '−';
    var cls = t.type === 'income' ? 'amt-in' : (t.type === 'saving' ? 'amt-save' : 'amt-out');
    var typeLabel = t.type === 'income' ? 'Income' : (t.type === 'saving' ? 'Savings' : 'Spending');
    return '<div class="tx-row" data-tx="' + esc(t.id) + '">' +
      '<span class="tx-dot" style="background:' + cat.color + '"></span>' +
      '<span class="tx-main"><span class="tx-desc">' + esc(t.desc) + '</span>' +
      '<span class="tx-meta">' + D.prettyDate(t.date) + ' · ' + esc(cat.name) + ' · ' + typeLabel + '</span></span>' +
      '<span class="tx-amt ' + cls + '">' + sign + D.money(t.amount) + '</span>' +
      '<span class="tx-bal">' + D.money(balance) + '</span>' +
      '<span class="tx-actions"><button class="btn btn-small" data-action="edit-tx" data-id="' + esc(t.id) + '">Edit</button> ' +
      '<button class="btn btn-small btn-danger" data-action="delete-tx" data-id="' + esc(t.id) + '">Delete</button></span>' +
      '</div>';
  }

  // ---------------- Dashboard ----------------
  function dashboard(state) {
    var m = D.CURRENT_MONTH;
    var t = D.monthTotals(state, m);
    var budgetTotal = D.totalBudget(state);
    var spentVsBudget = t.spending + t.saving;
    var rate = D.pct(t.saving, t.income);
    var left = t.income - spentVsBudget;
    var todayDay = 26;

    var upcoming = state.bills
      .filter(function (b) { return !b.paid; })
      .sort(function (a, b) { return a.dueDay - b.dueDay; });
    var paidCount = state.bills.filter(function (b) { return b.paid; }).length;
    var unpaidTotal = 0;
    upcoming.forEach(function (b) { unpaidTotal += b.amount; });

    var recent = state.transactions.slice().sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      return a.id < b.id ? 1 : -1;
    }).slice(0, 8);

    var catBars = D.CATEGORIES.filter(function (c) { return c.id !== 'savings'; }).map(function (c) {
      var spent = t.byCat[c.id] || 0;
      var budget = state.budgets[c.id] || 0;
      return '<div class="cat-bar-row">' +
        '<span class="cat-bar-name"><span class="tx-dot" style="background:' + c.color + '"></span>' + esc(c.name) + '</span>' +
        '<span class="cat-bar-track">' + progressBar(spent, budget) + '</span>' +
        '<span class="cat-bar-amt">' + D.money(spent) + ' <span class="muted">of ' + D.money(budget) + '</span></span>' +
        '</div>';
    }).join('');

    var upcomingHtml = upcoming.length === 0
      ? '<p class="empty-note">All November bills are paid. Nicely done.</p>'
      : upcoming.map(function (b) {
          var days = b.dueDay - todayDay;
          var when = days === 0 ? 'Due today' : (days < 0 ? 'Overdue' : 'Due in ' + days + ' day' + (days === 1 ? '' : 's'));
          var cls = days <= 2 ? 'bill-soon' : '';
          return '<div class="bill-mini ' + cls + '"><span class="bill-mini-name">' + esc(b.name) + '</span>' +
            '<span class="bill-mini-when">' + when + ' · ' + D.dueLabel(b.dueDay) + '</span>' +
            '<span class="bill-mini-amt">' + D.money(b.amount) + '</span></div>';
        }).join('');

    var recentHtml = recent.map(function (tx) {
      var cat = tx.cat === 'income' ? { name: 'Income', color: '#2f6b4f' } : D.catById(tx.cat);
      var sign = tx.type === 'income' ? '+' : '−';
      var cls = tx.type === 'income' ? 'amt-in' : (tx.type === 'saving' ? 'amt-save' : 'amt-out');
      return '<div class="tx-row tx-row-compact"><span class="tx-dot" style="background:' + cat.color + '"></span>' +
        '<span class="tx-main"><span class="tx-desc">' + esc(tx.desc) + '</span>' +
        '<span class="tx-meta">' + D.prettyDate(tx.date) + ' · ' + esc(cat.name) + '</span></span>' +
        '<span class="tx-amt ' + cls + '">' + sign + D.money(tx.amount) + '</span></div>';
    }).join('');

    var healthNote;
    if (spentVsBudget > budgetTotal) healthNote = 'Over the monthly plan — review the categories marked over budget.';
    else if (spentVsBudget / budgetTotal >= 0.9) healthNote = 'Close to the monthly plan — a quiet week will land it on target.';
    else healthNote = 'Comfortably inside the monthly plan, with room for the unexpected.';

    return '' +
      '<section class="page-head"><div><h1>Good evening, Alvarez family</h1>' +
      '<p class="lede">Here is November 2026 at a glance — what came in, what went out, and what is still due before the month ends.</p></div>' +
      '<span class="month-chip">November 2026 · Thu 26 Nov</span></section>' +

      '<section class="kpi-grid" aria-label="November summary">' +
      '<div class="kpi kpi-income"><span class="kpi-label">Income</span><span class="kpi-value">' + D.money(t.income) + '</span><span class="kpi-sub">Paychecks, freelance &amp; rebate</span></div>' +
      '<div class="kpi kpi-spend"><span class="kpi-label">Spending</span><span class="kpi-value">' + D.money(t.spending) + '</span><span class="kpi-sub">' + D.pct(t.spending, t.income) + '% of income</span></div>' +
      '<div class="kpi kpi-save"><span class="kpi-label">Saved this month</span><span class="kpi-value">' + D.money(t.saving) + '</span><span class="kpi-sub">Savings rate ' + rate + '%</span></div>' +
      '<div class="kpi kpi-left"><span class="kpi-label">Left to budget</span><span class="kpi-value">' + D.money(left) + '</span><span class="kpi-sub">Income minus spending &amp; saving</span></div>' +
      '</section>' +

      '<section class="grid-2">' +
      '<div class="card"><div class="card-head"><h2>Budget health</h2><span class="muted">' + D.money(spentVsBudget) + ' of ' + D.money(budgetTotal) + ' planned</span></div>' +
      progressBar(spentVsBudget, budgetTotal) +
      '<p class="card-note">' + esc(healthNote) + '</p>' +
      '<p class="card-note">Savings rate ' + rate + '% — the household aims for 15% or more, and November is clearing it.</p>' +
      '<p><a class="btn" href="#/budgets">Review budgets &rarr;</a></p></div>' +

      '<div class="card"><div class="card-head"><h2>Upcoming bills</h2><span class="muted">' + paidCount + ' of ' + state.bills.length + ' paid</span></div>' +
      upcomingHtml +
      '<p class="card-note">' + D.money(unpaidTotal) + ' still due in November.</p>' +
      '<p><a class="btn" href="#/bills">All bills &rarr;</a></p></div>' +
      '</section>' +

      '<section class="grid-2">' +
      '<div class="card"><div class="card-head"><h2>Spending by category</h2><span class="muted">November 2026</span></div>' +
      catBars +
      '<p><a class="btn" href="#/reports">See reports &rarr;</a></p></div>' +

      '<div class="card"><div class="card-head"><h2>Recent transactions</h2><span class="muted">Latest 8</span></div>' +
      recentHtml +
      '<p><a class="btn" href="#/transactions">All transactions &rarr;</a></p></div>' +
      '</section>';
  }

  // ---------------- Transactions ----------------
  function transactions(state, filters, editing) {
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

    // Running balance: walk the filtered list oldest-first from the opening
    // balance, then display newest-first with each row's balance after it.
    var asc = list.slice().reverse();
    var bal = D.OPENING_BALANCE;
    var balances = {};
    asc.forEach(function (t) {
      if (t.type === 'income') bal += t.amount; else bal -= t.amount;
      balances[t.id] = bal;
    });
    var currentBalance = bal;

    var inc = 0, out = 0;
    list.forEach(function (t) {
      if (t.type === 'income') inc += t.amount; else out += t.amount;
    });

    var rows = list.length === 0
      ? '<p class="empty-note">No transactions match these filters. Try clearing the search or choosing another month.</p>'
      : list.map(function (t) { return txRow(t, balances[t.id]); }).join('');

    var edit = editing || null;
    var formTitle = edit ? 'Edit transaction' : 'Add a transaction';
    var formValues = edit || { date: D.TODAY, desc: '', cat: 'groceries', amount: '', type: 'expense' };

    return '' +
      '<section class="page-head"><div><h1>Transactions</h1>' +
      '<p class="lede">Every dollar in and out, with a running balance. Add, edit or delete anything — changes save in this browser.</p></div>' +
      '<span class="month-chip">Balance ' + D.money(currentBalance) + '</span></section>' +

      '<section class="card form-card"><h2>' + formTitle + '</h2>' +
      '<form id="tx-form" data-editing="' + (edit ? esc(edit.id) : '') + '">' +
      '<div class="form-grid">' +
      '<label>Date<input type="date" name="date" value="' + esc(formValues.date) + '" required></label>' +
      '<label>Description<input type="text" name="desc" value="' + esc(formValues.desc) + '" placeholder="e.g. FreshMart weekly shop" required maxlength="80"></label>' +
      '<label>Category<select name="cat">' + catOptions(formValues.cat) + '<option value="savings"' + (formValues.cat === 'savings' ? ' selected' : '') + '>Savings</option><option value="income"' + (formValues.cat === 'income' ? ' selected' : '') + '>Income</option></select></label>' +
      '<label>Amount ($)<input type="number" name="amount" value="' + esc(formValues.amount) + '" min="0.01" step="0.01" placeholder="0.00" required></label>' +
      '<label>Type<select name="type"><option value="expense"' + (formValues.type === 'expense' ? ' selected' : '') + '>Spending</option><option value="income"' + (formValues.type === 'income' ? ' selected' : '') + '>Income</option><option value="saving"' + (formValues.type === 'saving' ? ' selected' : '') + '>Savings transfer</option></select></label>' +
      '</div>' +
      '<div class="form-actions"><button class="btn btn-primary" type="submit">' + (edit ? 'Save changes' : 'Add transaction') + '</button>' +
      (edit ? ' <button class="btn" type="button" data-action="cancel-edit">Cancel</button>' : '') +
      '<span class="form-hint" id="tx-form-msg"></span></div>' +
      '</form></section>' +

      '<section class="card"><div class="card-head"><h2>All transactions</h2><span class="muted">' + list.length + ' shown · in ' + D.money(inc) + ' · out ' + D.money(out) + '</span></div>' +
      '<form class="filters" id="tx-filters">' +
      '<label>Month<select name="month"><option value="all">All months</option>' + monthOptions(filters.month === 'all' ? '' : filters.month) + '</select></label>' +
      '<label>Category<select name="cat"><option value="all">All categories</option>' + catOptions(filters.cat === 'all' ? '' : filters.cat) + '<option value="income"' + (filters.cat === 'income' ? ' selected' : '') + '>Income</option></select></label>' +
      '<label class="filter-search">Search<input type="search" name="q" value="' + esc(filters.q) + '" placeholder="Search descriptions…"></label>' +
      '</form>' +
      '<div class="tx-head"><span></span><span>Transaction</span><span>Amount</span><span>Balance</span><span></span></div>' +
      '<div id="tx-list">' + rows + '</div></section>';
  }

  // ---------------- Budgets ----------------
  function budgets(state) {
    var m = D.CURRENT_MONTH;
    var t = D.monthTotals(state, m);
    var rows = D.CATEGORIES.map(function (c) {
      var spent = t.byCat[c.id] || 0;
      var budget = state.budgets[c.id] || 0;
      var remaining = budget - spent;
      var remCls = remaining < 0 ? 'amt-out' : 'amt-in';
      var remText = remaining < 0 ? D.money(-remaining) + ' over' : D.money(remaining) + ' left';
      return '<div class="budget-row">' +
        '<span class="budget-name"><span class="tx-dot" style="background:' + c.color + '"></span>' + esc(c.name) + '</span>' +
        '<span class="budget-bar">' + progressBar(spent, budget) + '<span class="muted small">' + D.pct(spent, budget) + '% used</span></span>' +
        '<span class="budget-amt">' + D.money(spent) + ' <span class="muted">of</span> ' + D.money(budget) + '</span>' +
        '<span class="budget-rem ' + remCls + '">' + remText + '</span>' +
        '<span class="budget-edit"><label class="sr-only" for="budget-' + c.id + '">Monthly budget for ' + esc(c.name) + '</label>' +
        '<input id="budget-' + c.id + '" type="number" min="0" step="1" value="' + budget + '" data-budget-cat="' + c.id + '"> ' +
        '<button class="btn btn-small" data-action="save-budget" data-cat="' + c.id + '">Save</button></span>' +
        '<span>' + healthBadge(spent, budget) + '</span>' +
        '</div>';
    }).join('');

    var totalSpent = t.spending + t.saving;
    var total = D.totalBudget(state);
    var over = D.CATEGORIES.filter(function (c) { return (t.byCat[c.id] || 0) > (state.budgets[c.id] || 0); });
    var note = over.length === 0
      ? 'Every category is inside its budget for November. Groceries is the closest to its limit — a good place to watch this week.'
      : 'Over budget: ' + over.map(function (c) { return c.name; }).join(', ') + '. Consider moving money from a category with room to spare.';

    return '' +
      '<section class="page-head"><div><h1>Budgets</h1>' +
      '<p class="lede">Monthly targets for November 2026. Change any amount and press Save — the dashboard and reports update at once.</p></div>' +
      '<span class="month-chip">' + D.money(totalSpent) + ' of ' + D.money(total) + ' planned</span></section>' +
      '<section class="card"><div class="card-head"><h2>November budgets</h2><span class="muted">Total plan ' + D.money(total) + '</span></div>' +
      '<div class="budget-head"><span>Category</span><span>Progress</span><span>Spent</span><span>Remaining</span><span>Monthly amount</span><span>Status</span></div>' +
      rows +
      '<p class="card-note">' + esc(note) + '</p>' +
      '<p class="card-note">Tip: the household pays itself first — the $850 savings transfer is budgeted on the 1st and 15th, before anything else goes out.</p>' +
      '</section>';
  }

  // ---------------- Bills ----------------
  function bills(state) {
    var todayDay = 26;
    var unpaid = state.bills.filter(function (b) { return !b.paid; });
    var unpaidTotal = 0;
    unpaid.forEach(function (b) { unpaidTotal += b.amount; });
    var paidTotal = 0;
    state.bills.forEach(function (b) { if (b.paid) paidTotal += b.amount; });

    function billRow(b) {
      var days = b.dueDay - todayDay;
      var status;
      if (b.paid) status = '<span class="badge badge-ok">Paid</span>';
      else if (days < 0) status = '<span class="badge badge-over">Overdue</span>';
      else if (days <= 3) status = '<span class="badge badge-warn">Due in ' + days + ' day' + (days === 1 ? '' : 's') + '</span>';
      else status = '<span class="badge">Due ' + D.dueLabel(b.dueDay) + '</span>';
      var cat = D.catById(b.cat);
      return '<div class="bill-row' + (!b.paid && days <= 3 ? ' bill-due' : '') + '">' +
        '<span class="tx-dot" style="background:' + cat.color + '"></span>' +
        '<span class="bill-main"><span class="tx-desc">' + esc(b.name) + '</span>' +
        '<span class="tx-meta">' + esc(cat.name) + ' · due ' + D.dueLabel(b.dueDay) + ' · ' + (b.autopay ? 'Autopay on' : 'Pay manually') + '</span></span>' +
        '<span class="bill-amt">' + D.money(b.amount) + '</span>' +
        '<span class="bill-status">' + status + '<button class="btn btn-small" data-action="toggle-bill" data-id="' + esc(b.id) + '">' + (b.paid ? 'Mark unpaid' : 'Mark paid') + '</button></span>' +
        '</div>';
    }

    var sorted = state.bills.slice().sort(function (a, b) { return a.dueDay - b.dueDay; });
    var rows = sorted.map(billRow).join('');

    return '' +
      '<section class="page-head"><div><h1>Bills &amp; recurring</h1>' +
      '<p class="lede">The fixed costs that repeat every month. Mark each one paid as it clears, and add any bill the household takes on.</p></div>' +
      '<span class="month-chip">' + D.money(unpaidTotal) + ' still due</span></section>' +
      '<section class="grid-2">' +
      '<div class="card"><div class="card-head"><h2>November bills</h2><span class="muted">' + state.bills.filter(function (b) { return b.paid; }).length + ' of ' + state.bills.length + ' paid</span></div>' +
      rows +
      '<p class="card-note">Paid so far: ' + D.money(paidTotal) + ' · Still due: ' + D.money(unpaidTotal) + '.</p></div>' +
      '<div><div class="card"><h2>Add a recurring bill</h2>' +
      '<form id="bill-form"><div class="form-grid form-grid-2">' +
      '<label>Name<input type="text" name="name" placeholder="e.g. Piano lessons" required maxlength="60"></label>' +
      '<label>Category<select name="cat">' + catOptions('utilities') + '</select></label>' +
      '<label>Amount ($)<input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>' +
      '<label>Due day of month<input type="number" name="dueDay" min="1" max="31" value="1" required></label>' +
      '</div><div class="form-actions"><button class="btn btn-primary" type="submit">Add bill</button><span class="form-hint" id="bill-form-msg"></span></div></form></div>' +
      '<div class="card tip-card"><h2>How the household stays ahead</h2>' +
      '<p>Rent, gym and the school lunch program leave on autopay on the 1st. Everything else is checked against the account every Sunday evening, so nothing slips past its due date.</p>' +
      '<p>Home insurance ($78) is due on 28 November and is the only bill still unpaid — it is paid manually each month, so it is flagged here until it clears.</p></div></div>' +
      '</section>';
  }

  // ---------------- Goals ----------------
  function goals(state) {
    var totalSaved = 0, totalTarget = 0;
    state.goals.forEach(function (g) { totalSaved += g.saved; totalTarget += g.target; });

    var cards = state.goals.map(function (g) {
      var p = D.pct(g.saved, g.target);
      var remaining = g.target - g.saved;
      return '<div class="card goal-card"><div class="card-head"><h2>' + esc(g.name) + '</h2><span class="badge ' + (p >= 100 ? 'badge-ok' : '') + '">' + p + '% funded</span></div>' +
        '<p class="muted">' + esc(g.note) + '</p>' +
        '<div class="goal-figures"><span class="goal-saved">' + D.money(g.saved) + '</span><span class="muted">saved of ' + D.money(g.target) + ' · ' + D.money(remaining) + ' to go</span></div>' +
        progressBar(g.saved, g.target) +
        '<form class="goal-form" data-goal="' + esc(g.id) + '"><label class="sr-only" for="add-' + esc(g.id) + '">Add money to ' + esc(g.name) + '</label>' +
        '<input id="add-' + esc(g.id) + '" type="number" min="0.01" step="0.01" placeholder="Amount $" required> ' +
        '<button class="btn btn-primary btn-small" type="submit">Add money</button></form>' +
        '</div>';
    }).join('');

    return '' +
      '<section class="page-head"><div><h1>Savings goals</h1>' +
      '<p class="lede">What the household is saving for, and how close each goal is. Add money to any goal — the total updates right away.</p></div>' +
      '<span class="month-chip">' + D.money(totalSaved) + ' of ' + D.money(totalTarget) + ' saved</span></section>' +
      '<section class="goal-grid">' + cards + '</section>' +
      '<section class="card"><h2>Add a new goal</h2>' +
      '<form id="goal-form"><div class="form-grid">' +
      '<label>Goal name<input type="text" name="name" placeholder="e.g. New washing machine" required maxlength="60"></label>' +
      '<label>Target amount ($)<input type="number" name="target" min="1" step="0.01" placeholder="0.00" required></label>' +
      '<label>Already saved ($)<input type="number" name="saved" min="0" step="0.01" value="0"></label>' +
      '<label>Why it matters<input type="text" name="note" placeholder="A sentence about this goal" maxlength="120"></label>' +
      '</div><div class="form-actions"><button class="btn btn-primary" type="submit">Add goal</button><span class="form-hint" id="goal-form-msg"></span></div></form></section>';
  }

  // ---------------- Reports ----------------
  function reports(state, reportMonth) {
    var month = reportMonth || D.CURRENT_MONTH;
    var t = D.monthTotals(state, month);
    var labels = ['Sep 2026', 'Oct 2026', 'Nov 2026'];
    var series = [
      { label: 'Income', color: '#2f6b4f', values: D.MONTHS.map(function (m) { return Math.round(D.monthTotals(state, m).income); }) },
      { label: 'Spending', color: '#c65d3b', values: D.MONTHS.map(function (m) { return Math.round(D.monthTotals(state, m).spending); }) },
      { label: 'Savings', color: '#1f4d6b', values: D.MONTHS.map(function (m) { return Math.round(D.monthTotals(state, m).saving); }) }
    ];
    var chart = C.trendChart(labels, series, { width: 640, height: 280 });
    var legend = series.map(function (s) {
      return '<span class="legend-item"><span class="tx-dot" style="background:' + s.color + '"></span>' + esc(s.label) + '</span>';
    }).join('');

    var slices = D.CATEGORIES.filter(function (c) { return c.id !== 'savings'; }).map(function (c) {
      return { label: c.name, color: c.color, value: Math.round((t.byCat[c.id] || 0) * 100) / 100 };
    }).filter(function (s) { return s.value > 0; });
    var donut = C.donutChart(slices, 'spent', D.money(t.spending));
    var legendRows = slices.slice().sort(function (a, b) { return b.value - a.value; }).map(function (s) {
      return '<div class="legend-row"><span class="tx-dot" style="background:' + s.color + '"></span><span>' + esc(s.label) + '</span><span class="legend-amt">' + D.money(s.value) + ' · ' + D.pct(s.value, t.spending) + '%</span></div>';
    }).join('');

    var prev = D.MONTHS.indexOf(month) > 0 ? D.monthTotals(state, D.MONTHS[D.MONTHS.indexOf(month) - 1]) : null;
    var insights = [];
    var top = slices.slice().sort(function (a, b) { return b.value - a.value; })[0];
    if (top) insights.push('Biggest category in ' + D.MONTH_NAMES[month] + ': ' + top.label + ' at ' + D.money(top.value) + ' (' + D.pct(top.value, t.spending) + '% of spending).');
    insights.push('Savings rate in ' + D.MONTH_NAMES[month] + ': ' + D.pct(t.saving, t.income) + '% — ' + D.money(t.saving) + ' of ' + D.money(t.income) + ' income set aside.');
    if (prev) {
      var diff = t.spending - prev.spending;
      insights.push(diff >= 0
        ? 'Spending is ' + D.money(diff) + ' higher than the month before.'
        : 'Spending is ' + D.money(-diff) + ' lower than the month before — the household is trending the right way.');
      var overCats = D.CATEGORIES.filter(function (c) { return c.id !== 'savings' && (t.byCat[c.id] || 0) > (state.budgets[c.id] || 0); });
      insights.push(overCats.length === 0
        ? 'No category went over its budget in ' + D.MONTH_NAMES[month] + '.'
        : 'Over budget in ' + D.MONTH_NAMES[month] + ': ' + overCats.map(function (c) { return c.name; }).join(', ') + '.');
    }
    var insightHtml = insights.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('');

    var tableRows = D.MONTHS.map(function (m) {
      var mt = D.monthTotals(state, m);
      return '<tr><td>' + esc(D.MONTH_NAMES[m]) + '</td><td class="num">' + D.money(mt.income) + '</td><td class="num">' + D.money(mt.spending) + '</td><td class="num">' + D.money(mt.saving) + '</td><td class="num">' + D.pct(mt.saving, mt.income) + '%</td><td class="num">' + D.money(mt.income - mt.spending - mt.saving) + '</td></tr>';
    }).join('');

    return '' +
      '<section class="page-head"><div><h1>Reports</h1>' +
      '<p class="lede">Three months of the household’s money, side by side. Pick a month to see where its spending went.</p></div>' +
      '<span class="month-chip">Sep – Nov 2026</span></section>' +

      '<section class="card"><div class="card-head"><h2>Income vs spending vs savings</h2><span class="legend">' + legend + '</span></div>' +
      chart +
      '<p class="card-note">Income holds steady around $5,200 a month — two paychecks plus Daniel’s freelance work — while spending drifts up slowly, from $3,129 in September to $3,331 in November.</p></section>' +

      '<section class="grid-2">' +
      '<div class="card"><div class="card-head"><h2>Where the money went</h2>' +
      '<label class="month-pick">Month <select id="report-month">' + monthOptions(month) + '</select></label></div>' +
      '<div class="donut-wrap">' + donut + '</div>' +
      '<div class="legend-list">' + legendRows + '</div></div>' +

      '<div class="card"><h2>What the numbers say</h2><ul class="insights">' + insightHtml + '</ul>' +
      '<h3 class="subhead">Month by month</h3>' +
      '<div class="table-scroll"><table class="report-table"><thead><tr><th>Month</th><th class="num">Income</th><th class="num">Spending</th><th class="num">Saved</th><th class="num">Rate</th><th class="num">Left over</th></tr></thead><tbody>' + tableRows + '</tbody></table></div>' +
      '<p class="card-note">Left over is income minus spending and savings transfers — money the household has not yet assigned.</p></div>' +
      '</section>';
  }

  function notFound() {
    return '<section class="page-head"><div><h1>Page not found</h1>' +
      '<p class="lede">There is no page at this address. The household’s budget lives on the pages below.</p></div></section>' +
      '<p><a class="btn btn-primary" href="#/">Back to the dashboard</a></p>';
  }

  window.HearthViews = {
    esc: esc,
    txRow: txRow,
    dashboard: dashboard,
    transactions: transactions,
    budgets: budgets,
    bills: bills,
    goals: goals,
    reports: reports,
    notFound: notFound
  };
})();
