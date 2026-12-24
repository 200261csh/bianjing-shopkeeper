/* ===== 汴京小掌柜 · UI 层 ui.js ===== */
/* 操作 DOM：HUD、事件卡、对话、浮动提示、结局；不触碰游戏状态 */
(function (global) {
  'use strict';
  var BJ = global.BJ;
  var NPCS = BJ.NPCS;

  var el = {};

  function imgUrl(img) { return 'assets/images/' + img + '.jpg'; }

  BJ.ui = {
    init: function () {
      ['start-screen','game-screen','event-modal','ending-screen','toast-container',
       'stat-xun','stat-cash','stat-zihao','stat-shangyu','stat-inflow','stat-expense',
       'npc-portrait','npc-name','dialog-box','card-tag','card-title','card-scene',
       'card-dialog','card-options','card-art','ending-title','ending-sub',
       'ending-desc','ending-stats','ledger','dice','btn-roll','btn-rest']
      .forEach(function (id) { el[id] = document.getElementById(id); });
    },

    showGame: function () {
      el['start-screen'].classList.add('hidden');
      el['ending-screen'].classList.add('hidden');
      el['game-screen'].classList.remove('hidden');
    },
    showStart: function () {
      el['game-screen'].classList.add('hidden');
      el['ending-screen'].classList.add('hidden');
      el['start-screen'].classList.remove('hidden');
    },

    updateHud: function (s, prev) {
      var map = { xun:'stat-xun', cash:'stat-cash', zihao:'stat-zihao', shangyu:'stat-shangyu', inflow:'stat-inflow', expense:'stat-expense' };
      for (var k in map) {
        var node = el[map[k]];
        var v = s[k];
        if (node.textContent !== String(v)) {
          node.textContent = v;
          if (prev && prev[k] !== v) {
            var item = node.closest('.hud-item');
            if (item) { item.classList.remove('flash'); void item.offsetWidth; item.classList.add('flash'); }
          }
        }
      }
    },

    setNpc: function (npcId) {
      var npc = NPCS[npcId] || NPCS.zhoubo;
      el['npc-portrait'].style.backgroundImage = 'url("' + imgUrl(npc.img) + '")';
      el['npc-name'].textContent = npc.name;
    },

    showDialog: function (npcId, text) {
      this.setNpc(npcId);
      el['dialog-box'].textContent = text;
    },

    /* 把 effect 转成预览文字 */
    effectText: function (eff) {
      if (!eff) return '';
      var parts = [];
      var L = BJ.state.STAT_LABEL;
      ['cash','zihao','shangyu','inflow','expense'].forEach(function (k) {
        if (eff[k]) parts.push(L[k] + ' ' + (eff[k] > 0 ? '+' : '') + eff[k]);
      });
      return parts.join('　');
    },

    showEvent: function (event, onChoose) {
      el['card-tag'].textContent = event.tag;
      el['card-title'].textContent = event.title;
      el['card-scene'].textContent = event.scene;
      el['card-dialog'].textContent = event.dialog;
      // 卡面插画：用 NPC 立绘做点缀（纯代码兜底：若无图则纯色）
      el['card-art'].style.backgroundImage = 'url("' + imgUrl(NPCS[event.npc].img) + '")';
      this.setNpc(event.npc);
      // 选项
      var box = el['card-options'];
      box.innerHTML = '';
      event.options.forEach(function (opt, idx) {
        var btn = document.createElement('button');
        btn.className = 'opt-btn';
        var eff = BJ.ui.effectText(opt.effect);
        btn.innerHTML = '<span>' + opt.label + '</span>' + (eff ? '<span class="opt-effect">' + eff + '</span>' : '');
        btn.addEventListener('click', function () {
          if (BJ.audio) BJ.audio.play('click');
          onChoose(idx);
        });
        box.appendChild(btn);
      });
      el['event-modal'].classList.remove('hidden');
    },

    /* 选择后在弹窗内展示结果 */
    showEventResult: function (resultText, changes) {
      var box = el['card-options'];
      box.innerHTML = '';
      var p = document.createElement('div');
      p.style.cssText = 'font-size:14px;line-height:1.8;color:var(--ink);background:rgba(255,250,235,.5);border-left:3px solid var(--cinnabar);padding:8px 12px;border-radius:0 6px 6px 0;';
      p.textContent = resultText;
      box.appendChild(p);
      if (changes && changes.length) {
        var ch = document.createElement('div');
        ch.style.marginTop = '8px';
        changes.forEach(function (c) {
          var span = document.createElement('span');
          var sign = c.delta > 0 ? '+' : '';
          span.style.cssText = 'display:inline-block;margin-right:10px;font-family:"KaiTi",serif;font-size:15px;color:' + (c.delta > 0 ? '#2e6b3a' : '#a83232');
          span.textContent = c.label + ' ' + sign + c.delta;
          ch.appendChild(span);
        });
        box.appendChild(ch);
      }
    },

    hideEvent: function () {
      el['event-modal'].classList.add('hidden');
    },

    showToast: function (text, cls) {
      var t = document.createElement('div');
      t.className = 'toast' + (cls ? ' ' + cls : '');
      t.textContent = text;
      el['toast-container'].appendChild(t);
      setTimeout(function () { t.remove(); }, 2400);
    },

    addLedger: function (text) {
      var li = document.createElement('li');
      li.innerHTML = text;
      el['ledger'].insertBefore(li, el['ledger'].firstChild);
      while (el['ledger'].children.length > 30) el['ledger'].removeChild(el['ledger'].lastChild);
    },

    setActionsEnabled: function (on) {
      el['btn-roll'].disabled = !on;
      el['btn-rest'].disabled = !on;
    },

    showEnding: function (ending, state) {
      el['game-screen'].classList.add('hidden');
      el['ending-screen'].classList.remove('hidden');
      el['ending-title'].textContent = ending.title;
      el['ending-title'].className = 'ending-title ' + ending.cls;
      el['ending-sub'].textContent = ending.sub;
      el['ending-desc'].textContent = ending.desc + '\n' + (NPCS[ending.npc].name) + '：' + ending.line;
      var stats = el['ending-stats'];
      stats.innerHTML = '';
      [['现钱', state.cash], ['字号', state.zihao], ['商誉', state.shangyu], ['旬入', state.inflow]].forEach(function (pair) {
        var d = document.createElement('div');
        d.className = 'ending-stat';
        d.innerHTML = '<div class="es-label">' + pair[0] + '</div><div class="es-val">' + pair[1] + '</div>';
        stats.appendChild(d);
      });
    }
  };

})(typeof window !== 'undefined' ? window : this);
