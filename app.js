var darkMode = false;

function toggleDark() {
  darkMode = !darkMode;
  document.body.classList.toggle('light');
  document.getElementById('darkBtn').textContent = darkMode ? '☀️' : '🌙';
}

function showApp() {
  document.getElementById('landing').style.display = 'none';
  document.getElementById('app').classList.remove('hidden');
  loadGroups();
}

function loadGroups() {
  document.getElementById('app').innerHTML = '<div class="app-header"><h2>Your Groups</h2><button class="btn-primary" onclick="createGroup()">+ New Group</button></div><div id="groups"></div>';
  const groups = JSON.parse(localStorage.getItem('groups') || '[]');
  const grpDiv = document.getElementById('groups');
  if (groups.length === 0) {
    grpDiv.innerHTML = '<div class="empty-state"><div class="empty-icon">👥</div><p>No groups yet</p><small>Create your first group!</small></div>';
    return;
  }
  let html = '';
  groups.forEach(function(g, i) {
    const total = g.expenses.reduce(function(s, e) { return s + e.amount; }, 0);
    html += '<div class="group-card" onclick="openGroup(' + i + ')">' +
      '<div><h3>' + g.icon + ' ' + g.name + '</h3><p>' + g.members.length + ' members • ₹' + total.toLocaleString() + ' total</p></div>' +
      '<div style="display:flex;align-items:center;gap:12px;">' +
      '<button onclick="event.stopPropagation();deleteGroup(' + i + ')" style="background:#ff6b6b22;border:1px solid #ff6b6b44;color:#ff6b6b;border-radius:8px;padding:6px 12px;cursor:pointer;font-size:13px;">🗑️</button>' +
      '<div class="group-arrow">→</div></div></div>';
  });
  grpDiv.innerHTML = html;
}

function deleteGroup(index) {
  if (!confirm('Delete this group? This cannot be undone!')) return;
  const groups = JSON.parse(localStorage.getItem('groups') || '[]');
  groups.splice(index, 1);
  localStorage.setItem('groups', JSON.stringify(groups));
  loadGroups();
}

function showModal(html) {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.id = 'modal';
  overlay.innerHTML = '<div class="modal">' + html + '</div>';
  document.body.appendChild(overlay);
}

function closeModal() {
  const modal = document.getElementById('modal');
  if (modal) modal.remove();
}

function createGroup() {
  showModal('<h2>✨ New Group</h2><label>Group Name</label><input id="gname" placeholder="e.g. Goa Trip" /><label>Emoji Icon</label><input id="gicon" placeholder="e.g. 🏖️" /><label>Members (comma separated)</label><input id="gmembers" placeholder="e.g. Ajay, Rahul, Priya" /><div class="modal-btns"><button class="btn-cancel" onclick="closeModal()">Cancel</button><button class="btn-primary" style="flex:1" onclick="saveGroup()">Create →</button></div>');
}

function saveGroup() {
  const name = document.getElementById('gname').value.trim();
  const icon = document.getElementById('gicon').value.trim() || '👥';
  const membersRaw = document.getElementById('gmembers').value.trim();
  if (!name || !membersRaw) { alert('Please fill all fields!'); return; }
  const members = membersRaw.split(',').map(function(m) { return m.trim(); }).filter(Boolean);
  const groups = JSON.parse(localStorage.getItem('groups') || '[]');
  groups.push({ name: name, icon: icon, members: members, expenses: [] });
  localStorage.setItem('groups', JSON.stringify(groups));
  closeModal();
  loadGroups();
}

function getRoast(group) {
  if (group.expenses.length === 0) return '🦗 No expenses yet... everyone is suspiciously broke!';
  const spending = {};
  group.members.forEach(function(m) { spending[m] = 0; });
  group.expenses.forEach(function(e) { spending[e.paidBy] = (spending[e.paidBy] || 0) + e.amount; });
  const sorted = Object.entries(spending).sort(function(a,b) { return b[1]-a[1]; });
  const bigSpender = sorted[0][0];
  const cheapest = sorted[sorted.length-1][0];
  const roasts = [
    bigSpender + ' is basically the group\'s ATM machine 🏧',
    cheapest + ' has been suspiciously quiet about paying 👀',
    'Someone check if ' + cheapest + ' even has a wallet 💸',
    bigSpender + ' deserves a trophy for carrying this group 🏆',
    cheapest + ' has mastered the art of being broke at the right time 🎭',
    'At this rate ' + cheapest + ' will owe money to their grandkids 😂',
    bigSpender + ' single-handedly keeping the economy alive 💪',
    cheapest + ' said "I\'ll pay next time" for the 47th time 🙄',
  ];
  return roasts[Math.floor(Math.random() * roasts.length)];
}

function showConfetti() {
  var colors = ['#00e676','#ffffff','#00b248','#69ff97','#00e5ff','#ffeb3b'];
  for (var i = 0; i < 120; i++) {
    var c = document.createElement('div');
    c.style.cssText = 'position:fixed;width:10px;height:10px;border-radius:50%;z-index:9999;pointer-events:none;';
    c.style.background = colors[Math.floor(Math.random() * colors.length)];
    c.style.left = Math.random() * 100 + 'vw';
    c.style.top = '-10px';
    document.body.appendChild(c);
    var endX = (Math.random() - 0.5) * 300;
    var endY = Math.random() * 100 + 50;
    var dur = Math.random() * 2000 + 1000;
    c.animate([
      { transform: 'translate(0,0) rotate(0deg)', opacity: 1 },
      { transform: 'translate(' + endX + 'px,' + endY + 'vh) rotate(720deg)', opacity: 0 }
    ], { duration: dur, easing: 'ease-in' }).onfinish = function() { this.effect.target.remove(); };
  }
}

function getLeaderboard(group) {
  var spending = {};
  group.members.forEach(function(m) { spending[m] = 0; });
  group.expenses.forEach(function(e) { spending[e.paidBy] = (spending[e.paidBy] || 0) + e.amount; });
  var medals = ['🥇','🥈','🥉'];
  var titles = ['Big Spender 💸','Middle Child 😐','Cheapskate 😅'];
  return Object.entries(spending).sort(function(a,b) { return b[1]-a[1]; }).map(function(entry, i) {
    return { name: entry[0], amount: entry[1], medal: medals[i] || '🎖️', title: titles[i] || 'Ghost 👻' };
  });
}

function drawPieChart(group) {
  const spending = {};
  group.members.forEach(function(m) { spending[m] = 0; });
  group.expenses.forEach(function(e) { spending[e.paidBy] = (spending[e.paidBy] || 0) + e.amount; });
  const total = Object.values(spending).reduce(function(s,v) { return s+v; }, 0);
  if (total === 0) return '';
  const colors = ['#00e676','#00b8d4','#ff6b6b','#ffd93d','#c084fc','#f97316'];
  let slices = '', legend = '', cumulative = 0;
  Object.entries(spending).forEach(function(entry, i) {
    const name = entry[0], amount = entry[1];
    const pct = amount / total;
    const start = cumulative * 360;
    const end = (cumulative + pct) * 360;
    cumulative += pct;
    const x1 = 50 + 40 * Math.cos((start - 90) * Math.PI / 180);
    const y1 = 50 + 40 * Math.sin((start - 90) * Math.PI / 180);
    const x2 = 50 + 40 * Math.cos((end - 90) * Math.PI / 180);
    const y2 = 50 + 40 * Math.sin((end - 90) * Math.PI / 180);
    const large = pct > 0.5 ? 1 : 0;
    slices += '<path d="M50,50 L' + x1 + ',' + y1 + ' A40,40 0 ' + large + ',1 ' + x2 + ',' + y2 + ' Z" fill="' + colors[i % colors.length] + '" stroke="#0a0a0f" stroke-width="1"/>';
    legend += '<div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;"><div style="width:12px;height:12px;border-radius:3px;background:' + colors[i % colors.length] + ';flex-shrink:0;"></div><span style="font-size:14px;font-weight:600;">' + name + '</span><span style="color:#888;font-size:13px;margin-left:auto;">₹' + amount.toLocaleString() + ' (' + Math.round(pct*100) + '%)</span></div>';
  });
  return '<div style="background:#111118;border:1px solid #1e1e2e;border-radius:20px;padding:24px;margin:20px 0;">' +
    '<p style="color:#888;font-size:12px;text-transform:uppercase;letter-spacing:1.5px;margin-bottom:16px;">📊 Spending Chart</p>' +
    '<div style="display:flex;align-items:center;gap:24px;flex-wrap:wrap;">' +
    '<svg viewBox="0 0 100 100" style="width:140px;height:140px;flex-shrink:0;">' + slices + '</svg>' +
    '<div style="flex:1;min-width:150px;">' + legend + '</div>' +
    '</div></div>';
}

function shareOnWhatsApp(group, balances) {
  let msg = '💚 *SplitSmart Summary*\n';
  msg += '📋 *' + group.name + '*\n\n';
  msg += '💰 Total: ₹' + group.expenses.reduce(function(s,e){return s+e.amount;},0).toLocaleString() + '\n\n';
  msg += '*💸 Who Pays Who:*\n';
  if (balances.length === 0) {
    msg += '✅ All settled up!\n';
  } else {
    balances.forEach(function(b) {
      msg += '👤 ' + b.from + ' → pays → 👤 ' + b.to + ': ₹' + b.amount + '\n';
    });
  }
  msg += '\n_Shared via SplitSmart_ 💚';
  const url = 'https://wa.me/?text=' + encodeURIComponent(msg);
  window.open(url, '_blank');
}

function deleteExpense(groupIndex, expenseIndex) {
  if (!confirm('Delete this expense?')) return;
  const groups = JSON.parse(localStorage.getItem('groups') || '[]');
  groups[groupIndex].expenses.splice(expenseIndex, 1);
  localStorage.setItem('groups', JSON.stringify(groups));
  openGroup(groupIndex);
}

function openGroup(index) {
  const groups = JSON.parse(localStorage.getItem('groups') || '[]');
  const group = groups[index];
  const total = group.expenses.reduce(function(s, e) { return s + e.amount; }, 0);
  const perPerson = group.members.length ? Math.round(total / group.members.length) : 0;
  const balances = calculateBalances(group);
  const allSettled = balances.length === 0 && group.expenses.length > 0;
  if (allSettled) { setTimeout(showConfetti, 300); }

  let breakdownHtml = '';
  group.members.forEach(function(m) {
    const paidAmt = group.expenses.filter(function(e) { return e.paidBy === m; }).reduce(function(s, e) { return s + e.amount; }, 0);
    const diff = paidAmt - perPerson;
    let status, color;
    if (diff > 0) { status = 'gets back ₹' + Math.abs(diff); color = '#00e676'; }
    else if (diff < 0) { status = 'owes ₹' + Math.abs(diff); color = '#ff6b6b'; }
    else { status = '✓ settled'; color = '#888'; }
    breakdownHtml += '<div style="display:flex;justify-content:space-between;align-items:center;padding:14px 0;border-bottom:1px solid #1a2e20;"><span style="font-weight:600;">👤 ' + m + '</span><span style="color:#888;font-size:13px;">paid ₹' + paidAmt.toLocaleString() + '</span><span style="font-weight:700;color:' + color + ';">' + status + '</span></div>';
  });

  let leaderboardHtml = '';
  if (group.expenses.length > 0) {
    getLeaderboard(group).forEach(function(p) {
      leaderboardHtml += '<div style="display:flex;justify-content:space-between;align-items:center;padding:12px 0;border-bottom:1px solid #1e1e2e;"><span style="font-size:22px;">' + p.medal + '</span><span style="font-weight:600;flex:1;margin-left:12px;">' + p.name + '</span><span style="color:#888;font-size:12px;margin-right:12px;">' + p.title + '</span><span style="color:#00e676;font-weight:700;">₹' + p.amount.toLocaleString() + '</span></div>';
    });
  }

  let expensesHtml = '';
  if (group.expenses.length === 0) {
    expensesHtml = '<div class="empty-state"><div class="empty-icon">💸</div><p>No expenses yet</p><small>Add your first expense!</small></div>';
  } else {
    group.expenses.forEach(function(e, ei) {
      expensesHtml += '<div class="expense-card"><div><h3>' + e.title + '</h3><p>Paid by <strong style="color:#fff">' + e.paidBy + '</strong></p></div><div style="display:flex;align-items:center;gap:10px;"><div class="expense-badge"><div class="amount">₹' + e.amount.toLocaleString() + '</div><div class="per-person">₹' + Math.round(e.amount / group.members.length) + ' each</div></div><button onclick="deleteExpense(' + index + ',' + ei + ')" style="background:#ff6b6b22;border:1px solid #ff6b6b44;color:#ff6b6b;border-radius:8px;padding:6px 10px;cursor:pointer;font-size:13px;flex-shrink:0;">🗑️</button></div></div>';
    });
  }

  let settlementsHtml = '';
  if (balances.length === 0) {
    settlementsHtml = '<div class="all-settled"><div class="big-emoji">🎉</div><p>' + (group.expenses.length > 0 ? 'All settled up!' : 'No expenses yet!') + '</p></div>';
  } else {
    balances.forEach(function(b) {
      settlementsHtml += '<div class="settlement-card"><div class="from-to"><div class="person">👤 ' + b.from + '</div><div class="arrow">pays →</div><div class="person">👤 ' + b.to + '</div></div><div class="settlement-amount">₹' + b.amount + '</div></div>';
    });
  }

  document.getElementById('app').innerHTML =
    '<button class="back-btn" onclick="loadGroups()">← Back to Groups</button>' +
    '<div class="group-hero">' +
    '<h2>' + group.icon + ' ' + group.name + '</h2>' +
    '<p style="color:#888;margin-bottom:16px;">' + group.members.length + ' members</p>' +
    '<div class="stats-grid">' +
    '<div class="stat-box"><div class="stat-value">₹' + total.toLocaleString() + '</div><div class="stat-label">Total Spent</div></div>' +
    '<div class="stat-box"><div class="stat-value">' + group.expenses.length + '</div><div class="stat-label">Expenses</div></div>' +
    '<div class="stat-box"><div class="stat-value">₹' + perPerson.toLocaleString() + '</div><div class="stat-label">Each Owes</div></div>' +
    '</div>' +
    '<div style="background:#0a1f14;border:1px solid #00e67633;border-radius:16px;padding:20px 24px;margin:20px 0;">' +
    '<p style="color:#888;font-size:12px;text-transform:uppercase;letter-spacing:1.5px;margin-bottom:4px;">💡 Per Person Breakdown</p>' +
    breakdownHtml +
    '</div>' +
    '<div class="members-list">' + group.members.map(function(m) { return '<div class="member-chip">👤 ' + m + '</div>'; }).join('') + '</div>' +
    '<div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:16px;">' +
    '<button class="btn-primary" onclick="addExpense(' + index + ')">+ Add Expense</button>' +
    '<button onclick="shareOnWhatsApp(' + JSON.stringify(group).replace(/'/g,"\\'") + ',' + JSON.stringify(balances) + ')" style="background:#25D36622;border:1px solid #25D36644;color:#25D366;padding:12px 20px;border-radius:50px;cursor:pointer;font-weight:600;font-size:14px;">📲 Share on WhatsApp</button>' +
    '</div>' +
    '</div>' +
    (group.expenses.length > 0 ?
    drawPieChart(group) +
    '<div style="background:#111118;border:1px solid #1e1e2e;border-radius:20px;padding:24px;margin:20px 0;">' +
    '<p style="color:#888;font-size:12px;text-transform:uppercase;letter-spacing:1.5px;margin-bottom:16px;">🏆 Spending Leaderboard</p>' +
    leaderboardHtml +
    '</div>' +
    '<div style="background:#1a0a2e;border:1px solid #7c3aed44;border-radius:16px;padding:20px;margin-bottom:20px;text-align:center;">' +
    '<p style="font-size:12px;color:#888;margin-bottom:8px;text-transform:uppercase;letter-spacing:1px;">😂 Group Roast</p>' +
    '<p style="font-size:16px;font-weight:600;color:#c084fc;">' + getRoast(group) + '</p>' +
    '</div>'
    : '') +
    '<div class="section-title">Expenses</div>' +
    expensesHtml +
    '<div class="section-title">Who Pays Who</div>' +
    settlementsHtml;
}

function calculateBalances(group) {
  const net = {};
  group.members.forEach(function(m) { net[m] = 0; });
  group.expenses.forEach(function(e) {
    const each = e.amount / group.members.length;
    group.members.forEach(function(m) { net[m] -= each; });
    net[e.paidBy] += e.amount;
  });
  group.members.forEach(function(m) { net[m] = Math.round(net[m]); });
  const settlements = [];
  const debtors = Object.entries(net).filter(function(x) { return x[1] < 0; }).sort(function(a,b) { return a[1]-b[1]; });
  const creditors = Object.entries(net).filter(function(x) { return x[1] > 0; }).sort(function(a,b) { return b[1]-a[1]; });
  let i = 0, j = 0;
  while (i < debtors.length && j < creditors.length) {
    const amount = Math.min(-debtors[i][1], creditors[j][1]);
    if (amount > 0) settlements.push({ from: debtors[i][0], to: creditors[j][0], amount: amount });
    debtors[i][1] += amount;
    creditors[j][1] -= amount;
    if (debtors[i][1] === 0) i++;
    if (creditors[j][1] === 0) j++;
  }
  return settlements;
}

function addExpense(groupIndex) {
  const groups = JSON.parse(localStorage.getItem('groups') || '[]');
  const group = groups[groupIndex];
  let options = '';
  group.members.forEach(function(m) { options += '<option value="' + m + '">' + m + '</option>'; });
  showModal('<h2>💸 Add Expense</h2><label>What was it?</label><input id="etitle" placeholder="e.g. Dinner" /><label>Amount (₹)</label><input id="eamount" type="number" placeholder="e.g. 1200" /><label>Who paid?</label><select id="epaidby">' + options + '</select><div class="modal-btns"><button class="btn-cancel" onclick="closeModal()">Cancel</button><button class="btn-primary" style="flex:1" onclick="saveExpense(' + groupIndex + ')">Add →</button></div>');
}

function saveExpense(groupIndex) {
  const title = document.getElementById('etitle').value.trim();
  const amount = parseFloat(document.getElementById('eamount').value);
  const paidBy = document.getElementById('epaidby').value;
  if (!title || !amount) { alert('Please fill all fields!'); return; }
  const groups = JSON.parse(localStorage.getItem('groups') || '[]');
  groups[groupIndex].expenses.push({ title: title, amount: amount, paidBy: paidBy });
  localStorage.setItem('groups', JSON.stringify(groups));
  closeModal();
  openGroup(groupIndex);
}