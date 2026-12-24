/* ===== 汴京小掌柜 · 入口 main.js ===== */
/* 初始化各模块、绑定输入（点击 + 键盘）、启动渲染循环 */
(function (global) {
  'use strict';
  var BJ = global.BJ;

  document.addEventListener('DOMContentLoaded', function () {
    var canvas = document.getElementById('board');
    BJ.board.init(canvas);
    BJ.ui.init();

    /* 棋子浮动动画：仅在 idle 时重绘，避免与走格动画冲突 */
    function loop() {
      if (BJ.game && BJ.game.state && !BJ.game.state.ended && BJ.game.state.phase === 'idle') {
        BJ.board.render(BJ.game.state);
      }
      requestAnimationFrame(loop);
    }
    loop();

    /* 浏览器要求用户交互后才能启用 AudioContext */
    function enableAudio() {
      BJ.audio.init();
      document.removeEventListener('pointerdown', enableAudio);
      document.removeEventListener('keydown', enableAudio);
    }
    document.addEventListener('pointerdown', enableAudio);
    document.addEventListener('keydown', enableAudio);

    /* 按钮绑定 */
    document.getElementById('btn-start').addEventListener('click', function () {
      BJ.audio.play('click');
      BJ.game.start();
    });
    document.getElementById('btn-roll').addEventListener('click', function () { BJ.game.roll(); });
    document.getElementById('btn-rest').addEventListener('click', function () { BJ.game.rest(); });
    document.getElementById('btn-restart').addEventListener('click', function () {
      BJ.audio.play('click');
      BJ.game.start();
    });

    /* 键盘：空格掷骰（仅 idle） */
    document.addEventListener('keydown', function (e) {
      if (e.code === 'Space' && BJ.game && BJ.game.state && BJ.game.state.phase === 'idle' && !BJ.game.state.ended) {
        e.preventDefault();
        BJ.game.roll();
      }
    });
  });

})(typeof window !== 'undefined' ? window : this);
