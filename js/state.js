/* ===== 汴京小掌柜 · 模拟状态层 state.js ===== */
/* 纯数据与状态变换，不触碰 DOM / Canvas / 音频 */
(function (global) {
  'use strict';
  var BJ = global.BJ;
  var C = BJ.CONFIG;

  var STAT_LABEL = { cash:'现钱', zihao:'字号', shangyu:'商誉', inflow:'旬入', expense:'家计' };

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  /* 应用一组数值变化，返回变化明细 */
  function applyEffect(s, eff) {
    if (!eff) return [];
    var changes = [];
    ['cash','zihao','shangyu','inflow','expense'].forEach(function (k) {
      if (eff[k] === undefined || eff[k] === 0) return;
      var before = s[k];
      s[k] += eff[k];
      if (k === 'cash')    s[k] = Math.max(C.CASH_MIN, s[k]);
      if (k === 'zihao')   s[k] = Math.max(0, s[k]);
      if (k === 'shangyu') s[k] = clamp(s[k], C.SHANGYU_MIN, C.SHANGYU_MAX);
      if (k === 'inflow')  s[k] = Math.max(0, s[k]);
      if (k === 'expense') s[k] = Math.max(0, s[k]);
      var delta = s[k] - before;
      if (delta !== 0) changes.push({ stat:k, label:STAT_LABEL[k], delta:delta });
    });
    return changes;
  }

  BJ.state = {
    STAT_LABEL: STAT_LABEL,

    create: function () {
      return {
        xun: 1,
        pos: 0,            // 棋子所在格子索引
        cash: C.START_CASH,
        zihao: C.START_ZIHAO,
        shangyu: C.START_SHANGYU,
        inflow: C.START_INFLOW,
        expense: C.START_EXPENSE,
        phase: 'idle',     // idle | rolling | moving | event | settle
        pending: [],       // 延迟效果：{after, effect, text, chance?, failEffect?, failText?}
        log: [],           // 账簿记录
        ended: false,
        ending: null
      };
    },

    /* 旬入随字号联动：基础 3 + 字号 */
    recomputeInflow: function (s) {
      s.inflow = Math.max(0, 4 + s.zihao);
    },

    applyEffect: applyEffect,

    addPending: function (s, delayed) {
      if (!delayed || !delayed.effect) return;
      s.pending.push({
        after: delayed.after || 1,
        effect: delayed.effect,
        text: delayed.text || '',
        chance: delayed.chance,
        failEffect: delayed.failEffect,
        failText: delayed.failText
      });
    },

    /* 每旬结算时调用：到期延迟效果触发并返回明细 */
    tickPending: function (s) {
      var due = [];
      var remain = [];
      s.pending.forEach(function (p) {
        p.after -= 1;
        if (p.after <= 0) {
          var eff = p.effect, text = p.text;
          if (p.chance !== undefined && Math.random() > p.chance) {
            eff = p.failEffect || {}; text = p.failText || p.text;
          }
          var changes = applyEffect(s, eff);
          due.push({ text:text, changes:changes });
        } else {
          remain.push(p);
        }
      });
      s.pending = remain;
      return due;
    },

    addLog: function (s, text) {
      s.log.unshift('第' + s.xun + '旬　' + text);
      if (s.log.length > 40) s.log.pop();
    },

    serialize: function (s) {
      return JSON.stringify({ xun:s.xun, pos:s.pos, cash:s.cash, zihao:s.zihao,
        shangyu:s.shangyu, inflow:s.inflow, expense:s.expense, pending:s.pending, log:s.log });
    }
  };

})(typeof window !== 'undefined' ? window : this);
