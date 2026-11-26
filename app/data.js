// Hearth & Ledger — seed data and state for the Alvarez household.
// Every figure on the site is computed from the lists below, so the
// dashboard, budgets, bills, goals and reports always agree with each
// other. The budget month the demo opens on is November 2026.
(function () {
  'use strict';

  var STORAGE_KEY = 'hearth-and-ledger-v1';

  // The demo's "today": the household's books are kept for November 2026.
  var TODAY = '2026-11-26';
  var CURRENT_MONTH = '2026-11';
  var MONTHS = ['2026-09', '2026-10', '2026-11'];
  var MONTH_NAMES = {
    '2026-09': 'September 2026',
    '2026-10': 'October 2026',
    '2026-11': 'November 2026'
  };

  var CATEGORIES = [
    { id: 'housing', name: 'Housing', color: '#2f6b4f', short: 'Housing' },
    { id: 'groceries', name: 'Groceries', color: '#7a9e3f', short: 'Groceries' },
    { id: 'transport', name: 'Transport', color: '#3e7ca6', short: 'Transport' },
    { id: 'utilities', name: 'Utilities', color: '#c98a2b', short: 'Utilities' },
    { id: 'dining', name: 'Dining Out', color: '#c65d3b', short: 'Dining Out' },
    { id: 'entertainment', name: 'Entertainment', color: '#8a6fb8', short: 'Entertainment' },
    { id: 'health', name: 'Health', color: '#4fa08a', short: 'Health' },
    { id: 'kids', name: 'Kids & School', color: '#b85c8a', short: 'Kids & School' },
    { id: 'savings', name: 'Savings', color: '#1f4d6b', short: 'Savings' }
  ];

  function catById(id) {
    for (var i = 0; i < CATEGORIES.length; i++) {
      if (CATEGORIES[i].id === id) return CATEGORIES[i];
    }
    return { id: id, name: id, color: '#888888', short: id };
  }

  // Monthly budget targets per category (Savings is the household's
  // pay-yourself-first transfer, treated as a budget line too).
  var BUDGETS = {
    housing: 1500, groceries: 600, transport: 260, utilities: 350,
    dining: 200, entertainment: 120, health: 240, kids: 350, savings: 850
  };

  // type: 'income' | 'expense' | 'saving'
  // Savings transfers are money moved to goals, not money spent.
  var TRANSACTIONS = [
    // ---- September 2026 ----
    { id: 't-s01', date: '2026-09-01', desc: 'Paycheck — Maya Alvarez', cat: 'income', amount: 2300, type: 'income' },
    { id: 't-s02', date: '2026-09-01', desc: 'Rent — Maple Court Apt 4B', cat: 'housing', amount: 1450, type: 'expense' },
    { id: 't-s03', date: '2026-09-01', desc: 'Transfer to emergency fund', cat: 'savings', amount: 500, type: 'saving' },
    { id: 't-s04', date: '2026-09-03', desc: 'School lunch program', cat: 'kids', amount: 95, type: 'expense' },
    { id: 't-s05', date: '2026-09-04', desc: 'FreshMart weekly shop', cat: 'groceries', amount: 121.55, type: 'expense' },
    { id: 't-s06', date: '2026-09-05', desc: 'Riverside Gym', cat: 'health', amount: 45, type: 'expense' },
    { id: 't-s07', date: '2026-09-06', desc: 'Shell fuel', cat: 'transport', amount: 51.30, type: 'expense' },
    { id: 't-s08', date: '2026-09-08', desc: 'StreamNet internet', cat: 'utilities', amount: 65, type: 'expense' },
    { id: 't-s09', date: '2026-09-09', desc: 'StreamFlix', cat: 'entertainment', amount: 15.99, type: 'expense' },
    { id: 't-s10', date: '2026-09-10', desc: 'FreshMart weekly shop', cat: 'groceries', amount: 104.20, type: 'expense' },
    { id: 't-s11', date: '2026-09-11', desc: 'Metro monthly pass', cat: 'transport', amount: 98, type: 'expense' },
    { id: 't-s12', date: '2026-09-12', desc: 'City Power & Light', cat: 'utilities', amount: 124.75, type: 'expense' },
    { id: 't-s13', date: '2026-09-12', desc: 'After-school club', cat: 'kids', amount: 150, type: 'expense' },
    { id: 't-s14', date: '2026-09-13', desc: "Rosa's Taqueria", cat: 'dining', amount: 44.60, type: 'expense' },
    { id: 't-s15', date: '2026-09-14', desc: 'Pharmacy — prescriptions', cat: 'health', amount: 29.90, type: 'expense' },
    { id: 't-s16', date: '2026-09-15', desc: 'Paycheck — Maya Alvarez', cat: 'income', amount: 2300, type: 'income' },
    { id: 't-s17', date: '2026-09-15', desc: 'Mobile — two lines', cat: 'utilities', amount: 85, type: 'expense' },
    { id: 't-s18', date: '2026-09-15', desc: 'Transfer to vacation fund', cat: 'savings', amount: 200, type: 'saving' },
    { id: 't-s19', date: '2026-09-15', desc: 'Transfer to car fund', cat: 'savings', amount: 150, type: 'saving' },
    { id: 't-s20', date: '2026-09-17', desc: 'FreshMart weekly shop', cat: 'groceries', amount: 139.80, type: 'expense' },
    { id: 't-s21', date: '2026-09-18', desc: 'City Water', cat: 'utilities', amount: 46.80, type: 'expense' },
    { id: 't-s22', date: '2026-09-19', desc: 'Movie night — cinema', cat: 'entertainment', amount: 28, type: 'expense' },
    { id: 't-s23', date: '2026-09-20', desc: 'Workbooks & supplies', cat: 'kids', amount: 72.50, type: 'expense' },
    { id: 't-s24', date: '2026-09-21', desc: 'Freelance design — Daniel Alvarez', cat: 'income', amount: 510, type: 'income' },
    { id: 't-s25', date: '2026-09-22', desc: "Pizza night — Luigi's", cat: 'dining', amount: 36.20, type: 'expense' },
    { id: 't-s26', date: '2026-09-24', desc: 'FreshMart weekly shop', cat: 'groceries', amount: 96.40, type: 'expense' },
    { id: 't-s27', date: '2026-09-25', desc: 'Shell fuel', cat: 'transport', amount: 47.90, type: 'expense' },
    { id: 't-s28', date: '2026-09-26', desc: 'Dentist — Leo checkup', cat: 'health', amount: 65, type: 'expense' },
    { id: 't-s29', date: '2026-09-27', desc: 'Sushi with friends', cat: 'dining', amount: 71.40, type: 'expense' },
    { id: 't-s30', date: '2026-09-28', desc: 'Board game — Toy Chest', cat: 'entertainment', amount: 45, type: 'expense' },
    // ---- October 2026 ----
    { id: 't-o01', date: '2026-10-01', desc: 'Paycheck — Maya Alvarez', cat: 'income', amount: 2300, type: 'income' },
    { id: 't-o02', date: '2026-10-01', desc: 'Rent — Maple Court Apt 4B', cat: 'housing', amount: 1450, type: 'expense' },
    { id: 't-o03', date: '2026-10-01', desc: 'Transfer to emergency fund', cat: 'savings', amount: 500, type: 'saving' },
    { id: 't-o04', date: '2026-10-03', desc: 'School lunch program', cat: 'kids', amount: 95, type: 'expense' },
    { id: 't-o05', date: '2026-10-04', desc: 'FreshMart weekly shop', cat: 'groceries', amount: 132.10, type: 'expense' },
    { id: 't-o06', date: '2026-10-05', desc: 'Riverside Gym', cat: 'health', amount: 45, type: 'expense' },
    { id: 't-o07', date: '2026-10-06', desc: 'Shell fuel', cat: 'transport', amount: 48.20, type: 'expense' },
    { id: 't-o08', date: '2026-10-08', desc: 'StreamNet internet', cat: 'utilities', amount: 65, type: 'expense' },
    { id: 't-o09', date: '2026-10-09', desc: 'StreamFlix', cat: 'entertainment', amount: 15.99, type: 'expense' },
    { id: 't-o10', date: '2026-10-10', desc: 'FreshMart weekly shop', cat: 'groceries', amount: 118.45, type: 'expense' },
    { id: 't-o11', date: '2026-10-11', desc: 'Metro monthly pass', cat: 'transport', amount: 98, type: 'expense' },
    { id: 't-o12', date: '2026-10-12', desc: 'City Power & Light', cat: 'utilities', amount: 118.40, type: 'expense' },
    { id: 't-o13', date: '2026-10-12', desc: 'After-school club', cat: 'kids', amount: 150, type: 'expense' },
    { id: 't-o14', date: '2026-10-13', desc: "Rosa's Taqueria", cat: 'dining', amount: 52.30, type: 'expense' },
    { id: 't-o15', date: '2026-10-14', desc: 'Pharmacy — prescriptions', cat: 'health', amount: 32.40, type: 'expense' },
    { id: 't-o16', date: '2026-10-15', desc: 'Paycheck — Maya Alvarez', cat: 'income', amount: 2300, type: 'income' },
    { id: 't-o17', date: '2026-10-15', desc: 'Mobile — two lines', cat: 'utilities', amount: 85, type: 'expense' },
    { id: 't-o18', date: '2026-10-15', desc: 'Transfer to vacation fund', cat: 'savings', amount: 200, type: 'saving' },
    { id: 't-o19', date: '2026-10-15', desc: 'Transfer to car fund', cat: 'savings', amount: 150, type: 'saving' },
    { id: 't-o20', date: '2026-10-17', desc: 'FreshMart weekly shop', cat: 'groceries', amount: 97.30, type: 'expense' },
    { id: 't-o21', date: '2026-10-18', desc: 'City Water', cat: 'utilities', amount: 44.10, type: 'expense' },
    { id: 't-o22', date: '2026-10-19', desc: 'Movie night — cinema', cat: 'entertainment', amount: 42, type: 'expense' },
    { id: 't-o23', date: '2026-10-20', desc: 'Workbooks & supplies', cat: 'kids', amount: 48.25, type: 'expense' },
    { id: 't-o24', date: '2026-10-21', desc: 'Freelance design — Daniel Alvarez', cat: 'income', amount: 420, type: 'income' },
    { id: 't-o25', date: '2026-10-22', desc: "Pizza night — Luigi's", cat: 'dining', amount: 41.75, type: 'expense' },
    { id: 't-o26', date: '2026-10-24', desc: 'FreshMart weekly shop', cat: 'groceries', amount: 145.90, type: 'expense' },
    { id: 't-o27', date: '2026-10-25', desc: 'Shell fuel', cat: 'transport', amount: 44.60, type: 'expense' },
    { id: 't-o28', date: '2026-10-26', desc: 'Dentist — Sofia checkup', cat: 'health', amount: 89, type: 'expense' },
    { id: 't-o29', date: '2026-10-27', desc: 'Sushi with friends', cat: 'dining', amount: 58.90, type: 'expense' },
    { id: 't-o30', date: '2026-10-28', desc: 'Kids’ movie rental', cat: 'entertainment', amount: 19.99, type: 'expense' },
    { id: 't-o31', date: '2026-10-31', desc: 'Corner Market — Halloween treats', cat: 'groceries', amount: 124.80, type: 'expense' },
    // ---- November 2026 ----
    { id: 't-n01', date: '2026-11-01', desc: 'Paycheck — Maya Alvarez', cat: 'income', amount: 2300, type: 'income' },
    { id: 't-n02', date: '2026-11-01', desc: 'Rent — Maple Court Apt 4B', cat: 'housing', amount: 1450, type: 'expense' },
    { id: 't-n03', date: '2026-11-01', desc: 'Transfer to emergency fund', cat: 'savings', amount: 500, type: 'saving' },
    { id: 't-n04', date: '2026-11-02', desc: 'StreamFlix', cat: 'entertainment', amount: 15.99, type: 'expense' },
    { id: 't-n05', date: '2026-11-03', desc: 'FreshMart weekly shop', cat: 'groceries', amount: 128.40, type: 'expense' },
    { id: 't-n06', date: '2026-11-03', desc: 'School lunch program', cat: 'kids', amount: 95, type: 'expense' },
    { id: 't-n07', date: '2026-11-04', desc: 'Shell fuel', cat: 'transport', amount: 46.80, type: 'expense' },
    { id: 't-n08', date: '2026-11-05', desc: 'Pharmacy — prescriptions', cat: 'health', amount: 38.20, type: 'expense' },
    { id: 't-n09', date: '2026-11-05', desc: 'Riverside Gym', cat: 'health', amount: 45, type: 'expense' },
    { id: 't-n10', date: '2026-11-06', desc: 'Freelance design — Daniel Alvarez', cat: 'income', amount: 580, type: 'income' },
    { id: 't-n11', date: '2026-11-07', desc: 'FreshMart weekly shop', cat: 'groceries', amount: 96.75, type: 'expense' },
    { id: 't-n12', date: '2026-11-07', desc: "Rosa's Taqueria", cat: 'dining', amount: 42.50, type: 'expense' },
    { id: 't-n13', date: '2026-11-08', desc: 'StreamNet internet', cat: 'utilities', amount: 65, type: 'expense' },
    { id: 't-n14', date: '2026-11-09', desc: 'Movie night — cinema', cat: 'entertainment', amount: 34, type: 'expense' },
    { id: 't-n15', date: '2026-11-11', desc: 'Metro monthly pass', cat: 'transport', amount: 98, type: 'expense' },
    { id: 't-n16', date: '2026-11-12', desc: 'After-school club', cat: 'kids', amount: 150, type: 'expense' },
    { id: 't-n17', date: '2026-11-12', desc: 'City Power & Light', cat: 'utilities', amount: 132.60, type: 'expense' },
    { id: 't-n18', date: '2026-11-13', desc: "Pizza night — Luigi's", cat: 'dining', amount: 38.90, type: 'expense' },
    { id: 't-n19', date: '2026-11-14', desc: 'Corner Market', cat: 'groceries', amount: 84.20, type: 'expense' },
    { id: 't-n20', date: '2026-11-15', desc: 'Paycheck — Maya Alvarez', cat: 'income', amount: 2300, type: 'income' },
    { id: 't-n21', date: '2026-11-15', desc: 'Mobile — two lines', cat: 'utilities', amount: 85, type: 'expense' },
    { id: 't-n22', date: '2026-11-15', desc: 'Transfer to vacation fund', cat: 'savings', amount: 200, type: 'saving' },
    { id: 't-n23', date: '2026-11-15', desc: 'Transfer to car fund', cat: 'savings', amount: 150, type: 'saving' },
    { id: 't-n24', date: '2026-11-16', desc: 'Board game — Toy Chest', cat: 'entertainment', amount: 28.50, type: 'expense' },
    { id: 't-n25', date: '2026-11-17', desc: 'Dentist — Sofia checkup', cat: 'health', amount: 120, type: 'expense' },
    { id: 't-n26', date: '2026-11-18', desc: 'FreshMart weekly shop', cat: 'groceries', amount: 141.55, type: 'expense' },
    { id: 't-n27', date: '2026-11-18', desc: 'City Water', cat: 'utilities', amount: 48.35, type: 'expense' },
    { id: 't-n28', date: '2026-11-19', desc: 'Shell fuel', cat: 'transport', amount: 52.40, type: 'expense' },
    { id: 't-n29', date: '2026-11-20', desc: 'Grocery rebate — cashback', cat: 'income', amount: 42, type: 'income' },
    { id: 't-n30', date: '2026-11-20', desc: 'Workbooks & supplies', cat: 'kids', amount: 64.80, type: 'expense' },
    { id: 't-n31', date: '2026-11-21', desc: 'Sushi with friends', cat: 'dining', amount: 64.25, type: 'expense' },
    { id: 't-n32', date: '2026-11-23', desc: 'Kids’ movie rental', cat: 'entertainment', amount: 12.99, type: 'expense' },
    { id: 't-n33', date: '2026-11-24', desc: 'FreshMart weekly shop', cat: 'groceries', amount: 112.30, type: 'expense' },
    { id: 't-n34', date: '2026-11-24', desc: 'Coffee & pastries', cat: 'dining', amount: 21.40, type: 'expense' },
    { id: 't-n35', date: '2026-11-25', desc: 'Parking — downtown', cat: 'transport', amount: 18, type: 'expense' }
  ];

  // Recurring bills for November 2026. `paid` is the household's own
  // record; toggling it is one of the site's working controls.
  var BILLS = [
    { id: 'b01', name: 'Rent — Maple Court Apt 4B', cat: 'housing', amount: 1450, dueDay: 1, paid: true, autopay: true },
    { id: 'b02', name: 'School lunch program', cat: 'kids', amount: 95, dueDay: 3, paid: true, autopay: true },
    { id: 'b03', name: 'Riverside Gym', cat: 'health', amount: 45, dueDay: 5, paid: true, autopay: true },
    { id: 'b04', name: 'StreamNet internet', cat: 'utilities', amount: 65, dueDay: 8, paid: true, autopay: true },
    { id: 'b05', name: 'City Power & Light', cat: 'utilities', amount: 132.60, dueDay: 12, paid: true, autopay: true },
    { id: 'b06', name: 'After-school club', cat: 'kids', amount: 150, dueDay: 12, paid: true, autopay: false },
    { id: 'b07', name: 'Mobile — two lines', cat: 'utilities', amount: 85, dueDay: 15, paid: true, autopay: true },
    { id: 'b08', name: 'City Water', cat: 'utilities', amount: 48.35, dueDay: 18, paid: true, autopay: true },
    { id: 'b09', name: 'StreamFlix', cat: 'entertainment', amount: 15.99, dueDay: 22, paid: true, autopay: true },
    { id: 'b10', name: 'Car insurance — NorthStar', cat: 'transport', amount: 112, dueDay: 25, paid: true, autopay: true },
    { id: 'b11', name: 'Home insurance — NorthStar', cat: 'housing', amount: 78, dueDay: 28, paid: false, autopay: false },
    { id: 'b12', name: 'Cloud storage — family photos', cat: 'entertainment', amount: 9.99, dueDay: 30, paid: false, autopay: true }
  ];

  var GOALS = [
    { id: 'g1', name: 'Emergency fund', note: 'Six months of essentials, kept in a high-yield savings account.', target: 10000, saved: 6400 },
    { id: 'g2', name: 'Family vacation — Oregon coast', note: 'A week by the sea next summer: cabin, fuel and food.', target: 2400, saved: 1150 },
    { id: 'g3', name: 'New car down payment', note: 'Replacing the 2012 hatchback before the next school year.', target: 5000, saved: 1800 },
    { id: 'g4', name: 'College fund — Sofia & Leo', note: 'A little every payday, so the kids start ahead.', target: 15000, saved: 3200 }
  ];

  // Checking-account balance at the start of September 2026, used as the
  // running-balance anchor on the Transactions page.
  var OPENING_BALANCE = 2840;

  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }

  function seedState() {
    return {
      transactions: clone(TRANSACTIONS),
      budgets: clone(BUDGETS),
      bills: clone(BILLS),
      goals: clone(GOALS)
    };
  }

  function loadState() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return seedState();
      var parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.transactions) || !parsed.budgets ||
          !Array.isArray(parsed.bills) || !Array.isArray(parsed.goals)) {
        return seedState();
      }
      return parsed;
    } catch (e) {
      return seedState();
    }
  }

  function saveState(state) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) { /* storage full or unavailable: the page still works */ }
  }

  function resetState() {
    try { window.localStorage.removeItem(STORAGE_KEY); } catch (e) {}
    return seedState();
  }

  // ---- Formatting and arithmetic helpers (shared by every view) ----
  function money(n) {
    var v = Math.round(n * 100) / 100;
    return '$' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function money0(n) {
    return '$' + Math.round(n).toLocaleString('en-US');
  }

  function pct(part, whole) {
    if (!whole) return 0;
    return Math.round((part / whole) * 1000) / 10;
  }

  function monthOf(dateStr) { return dateStr.slice(0, 7); }

  function prettyDate(dateStr) {
    var parts = dateStr.split('-');
    var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months[Number(parts[1]) - 1] + ' ' + Number(parts[2]) + ', ' + parts[0];
  }

  function dueLabel(day) {
    return 'Nov ' + day;
  }

  function monthTotals(state, month) {
    var income = 0, spending = 0, saving = 0;
    var byCat = {};
    CATEGORIES.forEach(function (c) { byCat[c.id] = 0; });
    state.transactions.forEach(function (t) {
      if (monthOf(t.date) !== month) return;
      if (t.type === 'income') income += t.amount;
      else if (t.type === 'saving') { saving += t.amount; byCat[t.cat] = (byCat[t.cat] || 0) + t.amount; }
      else { spending += t.amount; byCat[t.cat] = (byCat[t.cat] || 0) + t.amount; }
    });
    return { income: income, spending: spending, saving: saving, byCat: byCat };
  }

  function totalBudget(state) {
    var sum = 0;
    Object.keys(state.budgets).forEach(function (k) { sum += state.budgets[k] || 0; });
    return sum;
  }

  window.HearthData = {
    STORAGE_KEY: STORAGE_KEY,
    TODAY: TODAY,
    CURRENT_MONTH: CURRENT_MONTH,
    MONTHS: MONTHS,
    MONTH_NAMES: MONTH_NAMES,
    CATEGORIES: CATEGORIES,
    OPENING_BALANCE: OPENING_BALANCE,
    catById: catById,
    loadState: loadState,
    saveState: saveState,
    resetState: resetState,
    seedState: seedState,
    money: money,
    money0: money0,
    pct: pct,
    monthOf: monthOf,
    prettyDate: prettyDate,
    dueLabel: dueLabel,
    monthTotals: monthTotals,
    totalBudget: totalBudget
  };
})();
