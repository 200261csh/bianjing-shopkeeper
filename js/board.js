/* ===== 汴京小掌柜 · 棋盘渲染层 board.js ===== */
/* Canvas 绘制环形棋盘、格子、棋子；走格与骰子动画 */
(function (global) {
  'use strict';
  var BJ = global.BJ;
  var TILE = BJ.TILE;
  var BOARD = BJ.BOARD;
  var N = BOARD.length;

  var canvas, ctx;
  var W = 760, H = 620;
  var cellSize = 60;

  /* 24 格坐标：顺时针，索引 0 在左下角 */
  function tilePos(i) {
    var x, y;
    if (i <= 6) {            // 下边 左→右
      x = 90 + i * 96.67; y = 530;
    } else if (i <= 11) {    // 右边 下→上
      x = 670; y = 530 - (i - 6) * 110;
    } else if (i <= 18) {    // 上边 右→左
      x = 670 - (i - 12) * 96.67; y = 90;
    } else {                 // 左边 上→下
      x = 90; y = 90 + (i - 18) * 110;
    }
    return { x: Math.round(x), y: Math.round(y) };
  }

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  function drawTile(i, highlight) {
    var p = tilePos(i);
    var t = TILE[BOARD[i].type];
    var s = cellSize;
    ctx.save();
    ctx.translate(p.x, p.y);
    // 阴影
    ctx.shadowColor = 'rgba(43,38,32,.4)';
    ctx.shadowBlur = 6; ctx.shadowOffsetY = 3;
    // 格子底
    roundRect(ctx, -s / 2, -s / 2, s, s, 8);
    ctx.fillStyle = t.color;
    ctx.globalAlpha = 0.82;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.shadowColor = 'transparent';
    // 边框
    ctx.lineWidth = highlight ? 3.5 : 1.8;
    ctx.strokeStyle = highlight ? '#a83232' : '#2b2620';
    ctx.stroke();
    // 类型标签（左上小字）
    ctx.fillStyle = 'rgba(255,250,235,.9)';
    ctx.font = '11px "KaiTi","STKaiti",serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.fillText(t.label, -s / 2 + 5, -s / 2 + 4);
    // 格子名（中央）
    ctx.fillStyle = '#fdf6e3';
    ctx.font = 'bold 16px "KaiTi","STKaiti",serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(BOARD[i].name, 0, 4);
    ctx.restore();
  }

  function drawPiece(pos) {
    var p = tilePos(pos);
    var bob = Math.sin(Date.now() / 350) * 2;
    ctx.save();
    ctx.translate(p.x, p.y - 22 + bob);
    // 阴影
    ctx.beginPath();
    ctx.ellipse(0, 24, 18, 5, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(20,16,10,.35)';
    ctx.fill();
    // 棋子主体（朱砂红）
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    var g = ctx.createRadialGradient(-6, -6, 2, 0, 0, 20);
    g.addColorStop(0, '#d95050');
    g.addColorStop(1, '#7c2222');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#2b2620'; ctx.stroke();
    // 字
    ctx.fillStyle = '#fdf6e3';
    ctx.font = 'bold 18px "KaiTi","STKaiti",serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('柜', 0, 1);
    ctx.restore();
  }

  BJ.board = {
    tilePos: tilePos,

    init: function (cv) {
      canvas = cv;
      ctx = canvas.getContext('2d');
      canvas.width = W; canvas.height = H;
    },

    render: function (state) {
      ctx.clearRect(0, 0, W, H);
      // 棋盘所有格子
      for (var i = 0; i < N; i++) drawTile(i, i === state.pos);
      // 起点标记（索引0）
      var p0 = tilePos(0);
      ctx.save();
      ctx.fillStyle = '#a83232';
      ctx.font = 'bold 12px "KaiTi",serif';
      ctx.textAlign = 'center';
      ctx.fillText('起点', p0.x, p0.y + cellSize / 2 + 16);
      ctx.restore();
      // 棋子
      drawPiece(state.pos);
    },

    /* 走格动画：从当前位置走到 toIdx，共 steps 格 */
    moveTo: function (state, toIdx, steps, onDone) {
      var from = state.pos;
      var cur = from;
      var moved = 0;
      function step() {
        cur = (cur + 1) % N;
        state.pos = cur;
        moved++;
        BJ.board.render(state);
        if (BJ.audio) BJ.audio.play('walk');
        if (moved < steps) {
          setTimeout(step, 170);
        } else if (onDone) {
          onDone();
        }
      }
      step();
    },

    /* 骰子动画：DOM #dice，结束回调点数 */
    rollDice: function (onDone) {
      var el = document.getElementById('dice');
      if (!el) { onDone && onDone(BJ.rand(6) + 1); return; }
      el.classList.add('rolling');
      var faces = ['一', '二', '三', '四', '五', '六'];
      var n = 10;
      var timer = setInterval(function () {
        el.textContent = BJ.pick(faces);
        n--;
        if (n <= 0) {
          clearInterval(timer);
          var point = BJ.rand(6) + 1;
          el.textContent = faces[point - 1];
          el.classList.remove('rolling');
          onDone && onDone(point);
        }
      }, 70);
    }
  };

})(typeof window !== 'undefined' ? window : this);
