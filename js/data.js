/* ===== 汴京小掌柜 · 数据层 data.js ===== */
/* 全局命名空间 BJ，纯数据与配置，不含状态与渲染 */
(function (global) {
  'use strict';

  var BJ = global.BJ || (global.BJ = {});

  /* ---------- 常量 ---------- */
  BJ.CONFIG = {
    TOTAL_XUN: 36,          // 一局三十六旬
    BOARD_SIZE: 24,         // 棋盘格数（环形）
    START_CASH: 150,        // 初始现钱
    START_ZIHAO: 0,         // 初始字号
    START_SHANGYU: 60,      // 初始商誉
    START_INFLOW: 4,        // 初始旬入（4 + 字号）
    START_EXPENSE: 8,       // 初始家计
    SHANGYU_MIN: 0,
    SHANGYU_MAX: 100,
    CASH_MIN: 0
  };

  /* ---------- 格子类型 ---------- */
  BJ.TILE = {
    hub:   { name: '泉肆',   color: '#b08d57', label: '肆' },
    biz:   { name: '经营',   color: '#a86b3c', label: '营' },
    market:{ name: '行情',   color: '#3a6b7c', label: '情' },
    coin:  { name: '货币',   color: '#4a6b3a', label: '币' },
    risk:  { name: '变故',   color: '#a83232', label: '变' }
  };

  /* ---------- 棋盘：24 格环形（顺时针，0 为起点泉肆） ---------- */
  BJ.BOARD = [
    { type:'hub',    name:'泉肆' },
    { type:'biz',    name:'市集' },
    { type:'market', name:'牙人' },
    { type:'biz',    name:'铺面' },
    { type:'market', name:'节庆' },
    { type:'coin',   name:'钱庄' },
    { type:'biz',    name:'码头' },
    { type:'risk',   name:'灾异' },
    { type:'biz',    name:'商塾' },
    { type:'coin',   name:'交子务' },
    { type:'market', name:'奇遇' },
    { type:'coin',   name:'当铺' },
    { type:'hub',    name:'泉肆' },
    { type:'biz',    name:'市集' },
    { type:'risk',   name:'官衙' },
    { type:'biz',    name:'铺面' },
    { type:'market', name:'节庆' },
    { type:'market', name:'牙人' },
    { type:'biz',    name:'码头' },
    { type:'risk',   name:'灾异' },
    { type:'biz',    name:'商塾' },
    { type:'coin',   name:'钱庄' },
    { type:'market', name:'奇遇' },
    { type:'coin',   name:'当铺' }
  ];

  /* ---------- NPC 数据 ---------- */
  BJ.NPCS = {
    shen:       { name:'沈小掌柜', title:'接手泉肆的少年掌柜', img:'npc_shen',       color:'#5a7a8c' },
    zhoubo:     { name:'周伯',     title:'铺中老账房',         img:'npc_zhoubo',     color:'#8a6a3c' },
    qianweng:   { name:'钱翁',     title:'钱庄掌柜',           img:'npc_qianweng',   color:'#7c5a2a' },
    daixiansheng:{name:'戴先生',   title:'当铺朝奉',           img:'npc_daixiansheng',color:'#5a4a6a' },
    aqiao:      { name:'阿巧',     title:'市井牙人',           img:'npc_aqiao',      color:'#6a5a4a' },
    afu:        { name:'阿福',     title:'铺中伙计',           img:'npc_afu',        color:'#7a6a5a' },
    liusanniang:{ name:'柳三娘',   title:'瓦舍说书人',         img:'npc_liusanniang',color:'#a83232' },
    wangdama:   { name:'王大妈',   title:'酒楼掌柜',           img:'npc_wangdama',   color:'#b05a3c' },
    zhaotou:    { name:'赵头',     title:'巡街官差',           img:'npc_zhaotou',    color:'#3a3a4a' },
    zhousan:    { name:'周三',     title:'走街货郎',           img:'npc_zhousan',    color:'#4a6a5a' },
    xiaotao:    { name:'小桃',     title:'铺中学徒',           img:'npc_xiaotao',    color:'#a85a6a' }
  };

  /* ---------- 事件卡库 ----------
   * category 对应棋盘格子 type：biz / coin / risk / market
   * effect 可含：cash, zihao, shangyu, inflow, expense（正负整数）
   * delayed：{ after: N旬, effect:{...}, text:'...' } 延迟结算（如钱庄存款两旬后返还）
   */
  BJ.EVENTS = {
    /* ===== 经营抉择类 biz ===== */
    market_buy: {
      category:'biz', tag:'经营抉择', title:'市集进货', npc:'aqiao',
      scene:'州桥市集全景：货筐堆街，阿巧抬手招呼，阿福踮脚看货；掌柜立于摊前。',
      dialog:'粮米价低、绢布看涨。阿巧："货价就在眼前，压不压本钱？"',
      options:[
        { label:'低价进货扩铺', effect:{cash:-10, zihao:+1}, result:'吃下一批低价粮米，铺里货源足了。' },
        { label:'出货套现',     effect:{cash:+8, zihao:-1},  result:'把手头存货出清，换回现钱周转。' },
        { label:'看看就走',     effect:{},                    result:'行情拿不准，先不动，留个心眼。' }
      ]
    },
    festival_stock: {
      category:'market', tag:'经营抉择', title:'节庆备货', npc:'wangdama',
      scene:'灯会夜市：灯笼成串，人流攒动，王大妈在酒楼门口张罗。',
      dialog:'夜市将至，备货多卖得快，备货少也压不住货。',
      options:[
        { label:'连夜备货摆摊', effect:{cash:+8, shangyu:+2}, result:'夜市人流如织，备货卖了个好价钱。' },
        { label:'早点收摊',     effect:{shangyu:+1},           result:'虽没赶上热闹，街坊倒说你稳妥。' }
      ]
    },
    dock_bulk: {
      category:'biz', tag:'经营抉择', title:'码头大宗', npc:'zhousan',
      scene:'汴河码头晨景：漕船靠岸，伙计搬箱，周三挑担在旁张望。',
      dialog:'船刚靠岸，一批货价钱不错，但本钱压得多、损耗也大。',
      options:[
        { label:'大宗采买', effect:{cash:-32, zihao:+3}, result:'咬咬牙吃下大宗，家底厚了一截，现钱却紧了。' },
        { label:'不碰大宗', effect:{},                    result:'本钱压不起，目送伙计搬货离去。' }
      ]
    },
    school_tutor: {
      category:'biz', tag:'经营抉择', title:'商塾延师', npc:'xiaotao',
      scene:'街巷书塾：先生伏案，小桃在旁记字，气氛安静。',
      dialog:'先生说伙计识了字，记账、待客都更稳妥。',
      options:[
        { label:'出资延师', effect:{cash:-22, shangyu:+6}, result:'伙计识了字，记账待客都清爽，街坊高看一眼。' },
        { label:'眼下顾不上', effect:{},                    result:'抽不出闲钱，延师之事往后搁搁。' }
      ]
    },
    peddler_goods: {
      category:'market', tag:'经营抉择', title:'新奇货郎', npc:'zhousan',
      scene:'铺门口：周三掀开挑子盖布，摆出小玩具与配饰，阿福凑上前来。',
      dialog:'挑子里新到些新奇小货，装点铺面、馈赠顾客都合适。',
      options:[
        { label:'挑几样添铺面', effect:{cash:-9, shangyu:+3}, result:'铺面添了新物件，客人看着新鲜。' },
        { label:'不买新奇物',   effect:{},                    result:'排场是虚的，现钱攥在手里才踏实。' }
      ]
    },

    /* ===== 货币与储蓄类 coin ===== */
    bank_deposit: {
      category:'coin', tag:'货币储蓄', title:'钱庄存本', npc:'qianweng',
      scene:'钱庄柜台：木柜算盘，钱翁拨算珠，笑容沉稳。',
      dialog:'钱翁："留点本钱存进钱庄，两旬后连本带息回来。"',
      options:[
        { label:'存 15 贯（两旬后 +18）', effect:{cash:-15, shangyu:+2}, delayed:{after:2, effect:{cash:+18}, text:'钱庄存款到期，连本带息取回 18 贯。'}, result:'钱翁记下账，两旬后凭折取钱。' },
        { label:'不存赶路', effect:{}, result:'现钱留在手边，方便随时支用。' }
      ]
    },
    pawn_item: {
      category:'coin', tag:'货币储蓄', title:'典当器物', npc:'daixiansheng',
      scene:'当铺柜台：戴先生举镜端详器物，灯下打量折价。',
      dialog:'戴先生："物件我收下，折价给你现钱；想赎回来，另算利钱。"',
      options:[
        { label:'当掉器物应急', effect:{cash:+35, shangyu:-10}, result:'换得一笔现钱救急，可祖传器物进了当铺。' },
        { label:'不当',         effect:{shangyu:+2},           result:'宁肯紧一紧，也不把家底折进去。' }
      ]
    },
    neighbor_loan: {
      category:'coin', tag:'货币储蓄', title:'邻里借贷', npc:'afu',
      scene:'铺门口：相熟街坊搓手开口，神色为难，阿福在旁看着。',
      dialog:'街坊开口借钱周转，说是旬末便还。',
      options:[
        { label:'念旧情借出', effect:{cash:-12, shangyu:+5}, delayed:{after:2, effect:{cash:+10}, text:'街坊如约还来 10 贯（少许利钱）。', chance:0.7, failEffect:{}, failText:'街坊周转不灵，这钱怕是收不回了。'}, result:'把钱借了出去，只盼他旬末能还。' },
        { label:'婉拒',       effect:{shangyu:-2},            result:'抹不开脸回绝，街坊讪讪走了。' }
      ]
    },

    /* ===== 风险与变故类 risk ===== */
    disaster_flood: {
      category:'risk', tag:'风险变故', title:'灾异水患', npc:'zhoubo',
      scene:'雨夜码头：雨幕倾盆，货筐泡水，周伯撑伞皱眉。',
      dialog:'连夜大雨，仓里一角货潮了。周伯："留点余粮，才不至于一雨就慌。"',
      options:[
        { label:'认下损耗',     effect:{cash:-20, shangyu:+2}, result:'掌柜担下损失，伙计们心服。' },
        { label:'把损失推给伙计', effect:{shangyu:-8},          result:'逼伙计赔，背地里骂声一片。' }
      ]
    },
    broker_credit: {
      category:'risk', tag:'风险变故', title:'牙人赊货', npc:'aqiao',
      scene:'市集角落：阿巧压低声音，货主在身后抱臂观望。',
      dialog:'阿巧引货主过来，说可先赊一批货，本钱不用现付。',
      options:[
        { label:'赊账扩铺', effect:{zihao:+3, shangyu:-8}, result:'货是拿到了，可赊账的名声在外，信誉打了折。' },
        { label:'现款拿货', effect:{cash:-22, zihao:+2},   result:'现款现货，买卖干净，字号稳中有升。' }
      ]
    },
    fake_note: {
      category:'risk', tag:'风险变故', title:'伪钞骗局', npc:'zhaotou',
      scene:'巷口拐角：陌生人躲闪递来一沓纸钞，眼神游移。',
      dialog:'有人塞来来路不明的纸钞，价钱压得极低，神色却躲闪。',
      options:[
        { label:'贪便宜收下', effect:{cash:+20, shangyu:-10}, delayed:{after:1, effect:{shangyu:-5, cash:-10}, text:'纸钞果然是假的，官差找上门，赔了钱又折了信誉。'}, result:'低价收下纸钞，心里隐隐不安。' },
        { label:'回绝并报官', effect:{shangyu:+4},           result:'守住底线报了官，赵头点头称是。' }
      ]
    },
    tax_office: {
      category:'risk', tag:'风险变故', title:'官衙税赋', npc:'zhaotou',
      scene:'衙门前：赵头手捧文书，几名掌柜列队听示。',
      dialog:'官差来催商税，团行在旁看着。',
      options:[
        { label:'足额缴纳', effect:{cash:-15, shangyu:+5}, result:'税银如数交上，赵头公事公办，街坊说你懂规矩。' },
        { label:'先拖一拖', effect:{shangyu:-12},          result:'拖着不交，行会里的议论渐渐难听。' }
      ]
    },

    /* ===== 市井奇遇类 market ===== */
    found_money: {
      category:'market', tag:'市井奇遇', title:'捡到钱袋', npc:'zhoubo',
      scene:'街角：一只钱袋落在石阶上，四周行人稀疏，失主未至。',
      dialog:'街角拾到钱袋，四下无人，失主还没找过来。',
      options:[
        { label:'交还失主', effect:{shangyu:+8, cash:+2}, result:'失主千恩万谢，硬塞了 2 贯酬谢，街坊都夸。' },
        { label:'收下',     effect:{cash:+15, shangyu:-12}, result:'钱袋入了私囊，可心里总不踏实。' }
      ]
    },
    impulse_buy: {
      category:'market', tag:'市井奇遇', title:'冲动消费', npc:'wangdama',
      scene:'街口绸缎庄：伙计捧上光鲜面料，旁人劝你置办门面。',
      dialog:'相熟掌柜劝你置办一套排场门面，撑撑门面才好迎客。',
      options:[
        { label:'置办排场', effect:{cash:-18, shangyu:+3}, result:'门面光鲜了，可柜上又少了一笔本钱。' },
        { label:'先顾本钱', effect:{shangyu:+1},           result:'婉拒了排场，把本钱留住要紧。' }
      ]
    },
    charity_donate: {
      category:'market', tag:'市井奇遇', title:'善事捐资', npc:'liusanniang',
      scene:'街棚下：流民排队领粥，街坊量力出钱，柳三娘在旁感叹。',
      dialog:'街市设粥棚赈济流民，街坊都在量力出钱。',
      options:[
        { label:'量力捐资', effect:{cash:-10, shangyu:+8}, result:'出了一份力，柳三娘当场把你的善举说了一回。' },
        { label:'不出资',   effect:{},                     result:'自顾不暇，低头走开。' }
      ]
    },
    old_customer: {
      category:'market', tag:'市井奇遇', title:'老主顾回头', npc:'wangdama',
      scene:'铺门口：熟客携友进门，王大妈在旁引荐，气氛热络。',
      dialog:'相熟老主顾带了朋友上门，说是冲着你铺面规矩来的。',
      options:[
        { label:'好茶相待', effect:{cash:-4, shangyu:+5, zihao:+1}, result:'好茶相待，老主顾又引荐了新客。' },
        { label:'照常接待', effect:{shangyu:+1},                      result:'照常招呼，客客气气送走。' }
      ]
    }
  };

  /* 按 category 归类事件卡 id，供落格随机抽取 */
  BJ.EVENT_POOL = { biz:[], coin:[], risk:[], market:[] };
  (function(){
    for (var id in BJ.EVENTS) {
      var cat = BJ.EVENTS[id].category;
      if (BJ.EVENT_POOL[cat]) BJ.EVENT_POOL[cat].push(id);
    }
  })();

  /* ---------- NPC 场景对话库 ---------- */
  BJ.DIALOGS = {
    start: [
      { npc:'zhoubo', text:'铺子交给你了。先学会算清进出账，别学你爹当年只想着翻本。' },
      { npc:'xiaotao', text:'掌柜放心，擦桌、算账、招呼客人，我都跟着您学！' }
    ],
    walk: [
      { npc:'liusanniang', text:'上回那间铺子，账算不明白，关门时街坊都替他可惜。' },
      { npc:'wangdama', text:'今天菜市的鱼新鲜，渡口那边的货比平日便宜些。' },
      { npc:'zhousan', text:'挑子里新到些小玩意，送礼、添铺面都使得。' },
      { npc:'afu', text:'掌柜的，咱们什么时候也摆个热闹摊子？' },
      { npc:'zhoubo', text:'走格看路，落格看账，一步都糊涂不得。' }
    ],
    cashTight: [
      { npc:'zhoubo', text:'柜上钱紧，先把硬支出顾住，热闹的买卖先放一放。' }
    ],
    saveAdvice: [
      { npc:'qianweng', text:'留点本钱存进钱庄，两旬之后连本带息回来，急用时也不至于拆东墙补西墙。' }
    ],
    frustrated: [
      { npc:'afu', text:'掌柜的，这回亏了，咱们下回该先留点余地才是。' },
      { npc:'wangdama', text:'生意哪有只赚不赔的，喘口气，再想想错在哪一步。' }
    ],
    good: [
      { npc:'zhoubo', text:'账上清清爽爽，街坊也信得过你，这铺子立住了。' },
      { npc:'xiaotao', text:'今儿街坊都夸咱们铺面整齐，我心里也跟着高兴！' },
      { npc:'liusanniang', text:'来来来，给大伙儿讲讲，小掌柜这铺子是怎么兴旺起来的！' }
    ]
  };

  /* ---------- 结局配置 ---------- */
  BJ.ENDINGS = {
    good: {
      title:'家业自立', sub:'—— 善贾掌柜 ——', cls:'good',
      desc:'铺面站稳脚跟，账清信足，街坊往来不断，铺子可以支撑一家人的生计。',
      npc:'zhoubo', line:'账清信足，街坊往来不断，你这善贾掌柜的名头，算是传开了。'
    },
    mid: {
      title:'糊口度日', sub:'—— 守成之局 ——', cls:'mid',
      desc:'铺子勉强维持，生意能撑却未立住家底，尚有调整余地。',
      npc:'zhoubo', line:'能撑下来已是不易，来年若能多留些本钱，未必没有起色。'
    },
    bad: {
      title:'铺子盘出', sub:'—— 折损之局 ——', cls:'bad',
      desc:'本钱见底，只能变卖铺面还债；好在信誉若存，来日仍有翻身余地。',
      npc:'daixiansheng', line:'物件折了价，信用若还在，日子总能慢慢翻过来。'
    }
  };

  BJ.judgeEnding = function (s) {
    if (s.cash <= 0) return 'bad';
    if (s.zihao >= 6 && s.shangyu >= 45) return 'good';
    return 'mid';
  };

  /* 工具：按权重/随机取数组元素 */
  BJ.rand = function (n) { return Math.floor(Math.random() * n); };
  BJ.pick = function (arr) { return arr[BJ.rand(arr.length)]; };

})(typeof window !== 'undefined' ? window : this);
