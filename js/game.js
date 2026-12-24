/* ===== 汴京小掌柜 · 游戏逻辑层 game.js ===== */
/* 串联 state / data / board / ui / audio，实现掷骰→行进→落格→抉择→结算→结局闭环 */
(function (global) {
  'use strict';
  var BJ = global.BJ;

  BJ.game = {
    state: null,
    currentEvent: null,
    lastEvent: null,

    start: function () {
      this.state = BJ.state.create();
      this.currentEvent = null;
      this.lastEvent = null;
      BJ.ui.showGame();
      BJ.board.render(this.state);
      BJ.ui.updateHud(this.state);
      BJ.ui.setActionsEnabled(true);
      this.refreshLedger();
      var d = BJ.pick(BJ.DIALOGS.start);
      BJ.ui.showDialog(d.npc, d.text);
      BJ.ui.showToast('第 1 旬 · 开张大吉', 'good');
    },

    /* 掷骰 */
    roll: function () {
      var s = this.state;
      if (!s || s.phase !== 'idle' || s.ended) return;
      BJ.audio.play('roll');
      s.phase = 'rolling';
      BJ.ui.setActionsEnabled(false);
      var self = this;
      BJ.board.rollDice(function (point) {
        BJ.ui.showToast('掷出 ' + point + ' 点');
        var target = (s.pos + point) % BJ.CONFIG.BOARD_SIZE;
        s.phase = 'moving';
        BJ.board.moveTo(s, target, point, function () { self.onArrive(); });
      });
    },

    /* 歇一旬：不移动，整理铺面，直接结算 */
    rest: function () {
      var s = this.state;
      if (!s || s.phase !== 'idle' || s.ended) return;
      BJ.audio.play('click');
      s.phase = 'settle';
      BJ.ui.setActionsEnabled(false);
      BJ.state.applyEffect(s, { shangyu: 1 });
      BJ.state.addLog(s, '歇一旬，整理铺面，商誉 +1');
      BJ.ui.showToast('歇一旬 · 整理铺面（商誉 +1）', 'good');
      BJ.ui.showDialog('zhoubo', '歇一旬也好，把账理一理、铺面擦一擦，不急在这一时。');
      var self = this;
      setTimeout(function () { self.settleXun(); }, 1000);
    },

    /* 棋子到达新格 */
    onArrive: function () {
      var s = this.state;
      var tile = BJ.BOARD[s.pos];
      if (tile.type === 'hub') {
        // 泉肆：理账休整
        s.phase = 'event';
        BJ.audio.play('settle');
        BJ.state.applyEffect(s, { shangyu: 1 });
        BJ.state.addLog(s, '回到泉肆理账，商誉 +1');
        BJ.ui.showToast('回到泉肆 · 理账休整（商誉 +1）', 'good');
        BJ.ui.showDialog('zhoubo', '回到铺子了，先把这旬的账理一理，歇口气再走。');
        var self = this;
        setTimeout(function () { self.settleXun(); }, 1200);
      } else {
        var pool = BJ.EVENT_POOL[tile.type] || [];
        if (!pool.length) { this.settleXun(); return; }
        var id = BJ.pick(pool);
        if (this.lastEvent === id && pool.length > 1) id = BJ.pick(pool);
        this.lastEvent = id;
        this.currentEvent = BJ.EVENTS[id];
        s.phase = 'event';
        BJ.ui.showEvent(this.currentEvent, function (idx) { BJ.game.choose(idx); });
      }
    },

    /* 玩家在事件卡中做出选择 */
    choose: function (idx) {
      var s = this.state;
      if (s.phase !== 'event' || !this.currentEvent) return;
      var evt = this.currentEvent;
      var opt = evt.options[idx];
      var changes = BJ.state.applyEffect(s, opt.effect);
      if (opt.delayed) BJ.state.addPending(s, opt.delayed);
      var good = changes.some(function (c) { return c.delta > 0; });
      var bad = changes.some(function (c) { return c.delta < 0; });
      BJ.audio.play(good && !bad ? 'good' : (bad ? 'bad' : 'coin'));
      BJ.state.addLog(s, '【' + evt.title + '】' + opt.label + '。' + (opt.result || ''));
      BJ.ui.showEventResult(opt.result || opt.label, changes);
      var self = this;
      setTimeout(function () {
        BJ.ui.hideEvent();
        self.settleXun();
      }, 1500);
    },

    /* 旬结算：到期效果 → 旬入/家计入账 → 推进旬数 → 结局判定 */
    settleXun: function () {
      var s = this.state;
      var prev = { xun: s.xun, cash: s.cash, zihao: s.zihao, shangyu: s.shangyu, inflow: s.inflow, expense: s.expense };

      // 1. 到期延迟效果（存款返还、坏账等）
      var due = BJ.state.tickPending(s);
      due.forEach(function (d) {
        if (d.text) BJ.ui.showToast(d.text, d.changes && d.changes.length ? 'good' : '');
        if (d.text) BJ.state.addLog(s, d.text);
      });

      // 2. 旬入与家计
      BJ.state.recomputeInflow(s);
      var net = s.inflow - s.expense;
      s.cash = Math.max(0, s.cash + s.inflow - s.expense);
      BJ.state.addLog(s, '旬结算：旬入 +' + s.inflow + '，家计 -' + s.expense + '，净 ' + (net >= 0 ? '+' : '') + net);
      BJ.ui.showToast('第' + s.xun + '旬结算：旬入 +' + s.inflow + '　家计 -' + s.expense, net >= 0 ? 'good' : 'bad');
      BJ.audio.play('settle');

      BJ.ui.updateHud(s, prev);
      BJ.board.render(s);
      this.refreshLedger();

      // 3. 现钱耗尽 → 提前折损
      if (s.cash <= 0) { this.endGame('bad'); return; }

      // 4. 推进旬数
      s.xun += 1;
      if (s.xun > BJ.CONFIG.TOTAL_XUN) {
        this.endGame(BJ.judgeEnding(s));
        return;
      }
      s.phase = 'idle';
      BJ.ui.updateHud(s, prev);
      BJ.ui.setActionsEnabled(true);
      this.contextDialog();
    },

    refreshLedger: function () {
      var ul = document.getElementById('ledger');
      if (!ul) return;
      ul.innerHTML = '';
      this.state.log.slice(0, 12).forEach(function (t) {
        var li = document.createElement('li');
        li.textContent = t;
        ul.appendChild(li);
      });
    },

    /* 根据经营状况给出 NPC 情境对话 */
    contextDialog: function () {
      var s = this.state;
      var d;
      if (s.cash < 18) d = BJ.pick(BJ.DIALOGS.cashTight);
      else if (s.shangyu >= 80 && s.zihao >= 4) d = BJ.pick(BJ.DIALOGS.good);
      else if (s.cash < 35 && Math.random() < 0.5) d = BJ.pick(BJ.DIALOGS.saveAdvice);
      else d = BJ.pick(BJ.DIALOGS.walk);
      BJ.ui.showDialog(d.npc, d.text);
    },

    endGame: function (key) {
      var s = this.state;
      s.ended = true;
      s.ending = key;
      BJ.ui.setActionsEnabled(false);
      var ending = BJ.ENDINGS[key];
      BJ.audio.play(key === 'good' ? 'good' : (key === 'bad' ? 'bad' : 'settle'));
      setTimeout(function () { BJ.ui.showEnding(ending, s); }, 900);
    }
  };

})(typeof window !== 'undefined' ? window : this);
