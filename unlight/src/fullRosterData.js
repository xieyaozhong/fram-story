// Auto-generated from official MIT open-unlight/Unlight CSVs (CharaCards, Feats, WeaponCards, Charactors)
// All SWF paths point to 100% unmodified official CC BY-ND 4.0 Unlight-Images files under assets/official/.

export const EXTRA_CHARACTERS = [
  {
    "id": "abel",
    "officialNo": "04",
    "name": "阿貝爾",
    "enName": "ABEL",
    "title": "魯比歐那王國的劍術指導者",
    "level": "L5",
    "maxHp": 11,
    "atk": 8,
    "def": 6,
    "accent": "#4fd1a5",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc04_05.swf",
    "officialStand": "./assets/official/stand/standchara04.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara04_skl00.swf",
      "./assets/official/cutin/cutinchara04_skl01.swf",
      "./assets/official/cutin/cutinchara04_skl02.swf",
      "./assets/official/cutin/cutinchara04_skl03.swf"
    ],
    "quote": "「魯比歐那王國的劍術指導者。為了試煉自己的力量而持續戰鬥的不敗劍士。」",
    "skills": [
      {
        "id": "abel_sk0",
        "name": "霸王閃擊",
        "phase": "atk",
        "ranges": [
          "close"
        ],
        "req": {
          "sword": 3
        },
        "reqLabel": "近・劍3↑",
        "desc": "ATK+5",
        "fx": {
          "atk": 5
        }
      },
      {
        "id": "abel_sk1",
        "name": "閃電旋風刺",
        "phase": "atk",
        "ranges": [
          "mid"
        ],
        "req": {
          "move": 1
        },
        "reqLabel": "中・移1↑",
        "desc": "ATK+4,向前方移動一格",
        "fx": {
          "atk": 4
        }
      },
      {
        "id": "abel_sk2",
        "name": "幻影劍舞",
        "phase": "atk",
        "ranges": [
          "close"
        ],
        "req": {
          "sword": 3
        },
        "reqLabel": "近・劍3↑",
        "desc": "ATK+9",
        "fx": {
          "atk": 9
        }
      },
      {
        "id": "abel_sk3",
        "name": "抽刀斷水計",
        "phase": "move",
        "ranges": [
          "close"
        ],
        "req": {
          "special": 3
        },
        "reqLabel": "移(近)・特3↑",
        "desc": "“封印”對戰對手(1回合)",
        "fx": {
          "mov": 2,
          "enemyStatus": [
            "seal",
            2
          ]
        }
      }
    ]
  },
  {
    "id": "leon",
    "officialNo": "05",
    "name": "利恩",
    "enName": "LEON",
    "title": "馳騁於荒野的「暴風駕馭者」子孫",
    "level": "L5",
    "maxHp": 9,
    "atk": 8,
    "def": 8,
    "accent": "#f0b44c",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc05_05.swf",
    "officialStand": "./assets/official/stand/standchara05.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara05_skl00.swf",
      "./assets/official/cutin/cutinchara05_skl01.swf",
      "./assets/official/cutin/cutinchara05_skl02.swf",
      "./assets/official/cutin/cutinchara05_skl03.swf"
    ],
    "quote": "「馳騁於荒野的「暴風駕馭者」子孫。向世界的混沌挑戰。」",
    "skills": [
      {
        "id": "leon_sk0",
        "name": "劫影攻擊",
        "phase": "atk",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "special": 1
        },
        "reqLabel": "全・特1↑",
        "desc": "攻擊成功時，“麻痺”對手(2回合)",
        "fx": {
          "atk": 3,
          "enemyStatus": [
            "paralyze",
            2
          ]
        }
      },
      {
        "id": "leon_sk1",
        "name": "毒牙",
        "phase": "atk",
        "ranges": [
          "close"
        ],
        "req": {
          "sword": 3,
          "special": 3
        },
        "reqLabel": "近・劍3↑ 特3↑",
        "desc": "ATK+5,攻擊成功時，對手“中毒”(3回合)",
        "fx": {
          "atk": 5,
          "enemyStatus": [
            "poison",
            2
          ]
        }
      },
      {
        "id": "leon_sk2",
        "name": "反擊的狼煙",
        "phase": "def",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "special": 1
        },
        "reqLabel": "全防・特1↑",
        "desc": "防禦失敗時，抽取與傷害同數+1的卡片",
        "fx": {
          "def": 4,
          "draw": 2
        }
      },
      {
        "id": "leon_sk3",
        "name": "背刺",
        "phase": "atk",
        "ranges": [
          "long"
        ],
        "req": {
          "gun": 3,
          "sword": 3
        },
        "reqLabel": "遠・槍3↑ 劍3↑",
        "desc": "ATK+12,對戰對手處於“麻痺”時才能發動",
        "fx": {
          "atk": 12,
          "enemyStatus": [
            "paralyze",
            2
          ]
        }
      }
    ]
  },
  {
    "id": "ayn",
    "officialNo": "12",
    "name": "艾茵",
    "enName": "AYN",
    "title": "獸人索迪亞克族的女孩",
    "level": "L5",
    "maxHp": 9,
    "atk": 7,
    "def": 8,
    "accent": "#94a6ff",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc12_05.swf",
    "officialStand": "./assets/official/stand/standchara12.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara12_skl00.swf",
      "./assets/official/cutin/cutinchara12_skl01.swf",
      "./assets/official/cutin/cutinchara12_skl02.swf",
      "./assets/official/cutin/cutinchara12_skl03.swf"
    ],
    "quote": "「獸人索迪亞克族的女孩。為了尋找能帶來和平的寶珠而來到這個世界。」",
    "skills": [
      {
        "id": "ayn_sk0",
        "name": "一顆心",
        "phase": "move",
        "ranges": [
          "mid"
        ],
        "req": {
          "special": 3
        },
        "reqLabel": "移(中)・特3↑",
        "desc": "奪取對手手牌1張數值最高的卡片",
        "fx": {
          "mov": 2,
          "draw": 1
        }
      },
      {
        "id": "ayn_sk1",
        "name": "兩個身體",
        "phase": "def",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "move": 1
        },
        "reqLabel": "全防・移1↑",
        "desc": "給予對手隊伍中隨機一人所超過的攻擊值÷2(尾數捨去)的傷害",
        "fx": {
          "def": 5,
          "thorn": 2
        }
      },
      {
        "id": "ayn_sk2",
        "name": "九個靈魂",
        "phase": "def",
        "ranges": [
          "mid",
          "long"
        ],
        "req": {
          "shield": 5,
          "special": 1
        },
        "reqLabel": "中遠防・盾5↑ 特1↑",
        "desc": "DEF+9,HP+特殊÷2(尾數進位)",
        "fx": {
          "def": 9,
          "heal": 2
        }
      },
      {
        "id": "ayn_sk3",
        "name": "十三隻眼",
        "phase": "atk",
        "ranges": [
          "close",
          "mid"
        ],
        "req": {
          "sword": 3,
          "gun": 3
        },
        "reqLabel": "近中・劍3↑ 槍3↑",
        "desc": "將自己的攻擊力固定成“13”，對手的防禦力固定成“0”",
        "fx": {
          "atk": 13,
          "enemyDef": -3
        }
      }
    ]
  },
  {
    "id": "bernhard",
    "officialNo": "13",
    "name": "伯恩哈德",
    "enName": "BERNHARD",
    "title": "使用長劍的沉默寡言戰士",
    "level": "L5",
    "maxHp": 10,
    "atk": 7,
    "def": 8,
    "accent": "#58a6ff",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc13_05.swf",
    "officialStand": "./assets/official/stand/standchara13.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara13_skl00.swf",
      "./assets/official/cutin/cutinchara13_skl01.swf",
      "./assets/official/cutin/cutinchara13_skl02.swf",
      "./assets/official/cutin/cutinchara13_skl03.swf"
    ],
    "quote": "「使用長劍的沉默寡言戰士。被混沌的惡魔附身、企圖引導世界走向毀滅。」",
    "skills": [
      {
        "id": "bernhard_sk0",
        "name": "機智",
        "phase": "move",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "move": 2
        },
        "reqLabel": "移・移2↑",
        "desc": "移動力+1",
        "fx": {
          "mov": 2
        }
      },
      {
        "id": "bernhard_sk1",
        "name": "茨的架勢",
        "phase": "def",
        "ranges": [
          "close",
          "mid"
        ],
        "req": {
          "special": 2,
          "move": 1
        },
        "reqLabel": "近中防・特2↑ 移1↑",
        "desc": "DEF+移動×3,防禦成功時，“ATK+3”“DEF+3”(3回合)",
        "fx": {
          "def": 4
        }
      },
      {
        "id": "bernhard_sk2",
        "name": "解放劍",
        "phase": "atk",
        "ranges": [
          "close"
        ],
        "req": {
          "sword": 4
        },
        "reqLabel": "近・劍4↑",
        "desc": "ATK+5,給予對戰對手自身與對手的狀態異常數X1的傷害",
        "fx": {
          "atk": 5
        }
      },
      {
        "id": "bernhard_sk3",
        "name": "咒劍",
        "phase": "atk",
        "ranges": [
          "mid",
          "long"
        ],
        "req": {
          "gun": 3,
          "sword": 3
        },
        "reqLabel": "中遠・槍3↑ 劍3↑",
        "desc": "ATK+3,攻擊成功時，對手“中毒”(3回合)",
        "fx": {
          "atk": 4,
          "enemyStatus": [
            "poison",
            2
          ]
        }
      }
    ]
  },
  {
    "id": "sprout",
    "officialNo": "17",
    "name": "史普拉多",
    "enName": "SPROUT",
    "title": "獸人族索迪亞克的一人",
    "level": "L5",
    "maxHp": 8,
    "atk": 10,
    "def": 6,
    "accent": "#f0b44c",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc17_05.swf",
    "officialStand": "./assets/official/stand/standchara17.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara17_skl00.swf",
      "./assets/official/cutin/cutinchara17_skl01.swf",
      "./assets/official/cutin/cutinchara17_skl02.swf",
      "./assets/official/cutin/cutinchara17_skl03.swf"
    ],
    "quote": "「獸人族索迪亞克的一人。追著艾茵來到這個世界。」",
    "skills": [
      {
        "id": "sprout_sk0",
        "name": "挑戰者",
        "phase": "move",
        "ranges": [
          "mid",
          "long"
        ],
        "req": {
          "sword": 3
        },
        "reqLabel": "移(中遠)・劍3↑",
        "desc": "一定會變成近距離，對戰對手的等級比自己低的時候，移動力+1",
        "fx": {
          "mov": 2
        }
      },
      {
        "id": "sprout_sk1",
        "name": "奢浮者",
        "phase": "def",
        "ranges": [
          "mid",
          "long"
        ],
        "req": {
          "shield": 3,
          "sword": 1
        },
        "reqLabel": "中遠防・盾3↑ 劍1↑",
        "desc": "DEF+4，對戰對手的等級比自己低的時候，給予對戰對手1點傷害",
        "fx": {
          "def": 4
        }
      },
      {
        "id": "sprout_sk2",
        "name": "貪食者",
        "phase": "atk",
        "ranges": [
          "close"
        ],
        "req": {
          "sword": 4,
          "move": 1
        },
        "reqLabel": "近・劍4↑ 移1↑",
        "desc": "ATK+移動×5，後退1格",
        "fx": {
          "atk": 5
        }
      },
      {
        "id": "sprout_sk3",
        "name": "甦醒者",
        "phase": "move",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "special": 3
        },
        "reqLabel": "移・特3↑",
        "desc": "“再生”(3回合)，對戰對手感到“恐怖”(3回合)",
        "fx": {
          "mov": 3
        }
      }
    ]
  },
  {
    "id": "melen",
    "officialNo": "21",
    "name": "梅倫",
    "enName": "MELEN",
    "title": "Unlight世界的引路人“侍者",
    "level": "L5",
    "maxHp": 9,
    "atk": 8,
    "def": 8,
    "accent": "#e6526f",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc21_05.swf",
    "officialStand": "./assets/official/stand/standchara21.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara21_skl00.swf",
      "./assets/official/cutin/cutinchara21_skl01.swf",
      "./assets/official/cutin/cutinchara21_skl02.swf",
      "./assets/official/cutin/cutinchara21_skl03.swf"
    ],
    "quote": "「Unlight世界的引路人“侍者”的其中1人。卡片魔術師。」",
    "skills": [
      {
        "id": "melen_sk0",
        "name": "High hand",
        "phase": "def",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "special": 2
        },
        "reqLabel": "全防・特2↑",
        "desc": "DEF+對戰對手所出的卡數×2",
        "fx": {
          "def": 4
        }
      },
      {
        "id": "melen_sk1",
        "name": "Jackpot",
        "phase": "def",
        "ranges": [
          "mid"
        ],
        "req": {
          "sword": 1,
          "gun": 1,
          "shield": 1
        },
        "reqLabel": "中防・劍1↑ 槍1↑ 盾1↑",
        "desc": "抽與在這次戰鬥時所使用的卡數×2後等量的卡",
        "fx": {
          "def": 4,
          "draw": 2
        }
      },
      {
        "id": "melen_sk2",
        "name": "Lowball",
        "phase": "atk",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "sword": 1,
          "gun": 1,
          "move": 1,
          "special": 1,
          "shield": 1
        },
        "reqLabel": "全・劍1↑ 槍1↑ 移1↑ 特1↑ 盾1↑",
        "desc": "這次戰鬥造成的戰鬥傷害+5",
        "fx": {
          "atk": 5
        }
      },
      {
        "id": "melen_sk3",
        "name": "Gamble",
        "phase": "atk",
        "ranges": [
          "close"
        ],
        "req": {
          "special": 2
        },
        "reqLabel": "近・特2↑",
        "desc": "這次戰鬥只造成1點傷害的時候，對戰對手立刻死亡",
        "fx": {
          "atk": 10,
          "direct": 2
        }
      }
    ]
  },
  {
    "id": "salgado",
    "officialNo": "22",
    "name": "薩爾卡多",
    "enName": "SALGADO",
    "title": "限制派的技術官",
    "level": "L5",
    "maxHp": 9,
    "atk": 7,
    "def": 8,
    "accent": "#7de2b8",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc22_05.swf",
    "officialStand": "./assets/official/stand/standchara22.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara22_skl00.swf",
      "./assets/official/cutin/cutinchara22_skl01.swf",
      "./assets/official/cutin/cutinchara22_skl02.swf",
      "./assets/official/cutin/cutinchara22_skl03.swf"
    ],
    "quote": "「限制派的技術官。負責管理文獻。」",
    "skills": [
      {
        "id": "salgado_sk0",
        "name": "籠中鳥",
        "phase": "move",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "sword": 1,
          "gun": 1
        },
        "reqLabel": "移・劍1↑ 槍1↑",
        "desc": "「咒縛」對戰對手(3回合)",
        "fx": {
          "mov": 3,
          "enemyStatus": [
            "seal",
            2
          ]
        }
      },
      {
        "id": "salgado_sk1",
        "name": "吊殺絞刑",
        "phase": "atk",
        "ranges": [
          "mid",
          "long"
        ],
        "req": {
          "gun": 2,
          "move": 2
        },
        "reqLabel": "中遠・槍2↑ 移2↑",
        "desc": "ATK+3,對戰對手「咒縛」時給予「咒縛」剩餘回合數×1的傷害",
        "fx": {
          "atk": 4,
          "enemyStatus": [
            "seal",
            2
          ]
        }
      },
      {
        "id": "salgado_sk2",
        "name": "迴飛踢",
        "phase": "atk",
        "ranges": [
          "close"
        ],
        "req": {
          "sword": 3,
          "gun": 3
        },
        "reqLabel": "近・劍3↑ 槍3↑",
        "desc": "ATK+7,向後方移動兩格",
        "fx": {
          "atk": 7
        }
      },
      {
        "id": "salgado_sk3",
        "name": "操偶師",
        "phase": "def",
        "ranges": [
          "long"
        ],
        "req": {
          "sword": 1,
          "gun": 1,
          "shield": 1
        },
        "reqLabel": "遠防・劍1↑ 槍1↑ 盾1↑",
        "desc": "計算傷害後、奪取對戰對手全部的手牌以及這次戰鬥中所使用的卡片",
        "fx": {
          "def": 4
        }
      }
    ]
  },
  {
    "id": "redgrave",
    "officialNo": "23",
    "name": "蕾格烈芙",
    "enName": "REDGRAVE",
    "title": "理事會的代表，離開導都潘德莫尼，",
    "level": "L5",
    "maxHp": 10,
    "atk": 8,
    "def": 7,
    "accent": "#f6ca65",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc23_05.swf",
    "officialStand": "./assets/official/stand/standchara23.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara23_skl00.swf",
      "./assets/official/cutin/cutinchara23_skl01.swf",
      "./assets/official/cutin/cutinchara23_skl02.swf",
      "./assets/official/cutin/cutinchara23_skl03.swf"
    ],
    "quote": "「理事會的代表，離開導都潘德莫尼，親自參與了戰鬥。」",
    "skills": [
      {
        "id": "redgrave_sk0",
        "name": "C.T.L",
        "phase": "atk",
        "ranges": [
          "mid",
          "long"
        ],
        "req": {
          "gun": 4,
          "special": 1
        },
        "reqLabel": "中遠・槍4↑ 特1↑",
        "desc": "ATK+6,對戰對手的手牌中有特卡的時候、ATK+6",
        "fx": {
          "atk": 6
        }
      },
      {
        "id": "redgrave_sk1",
        "name": "B.P.A",
        "phase": "atk",
        "ranges": [
          "close",
          "mid"
        ],
        "req": {
          "special": 3
        },
        "reqLabel": "近中・特3↑",
        "desc": "ATK+3,對戰對手所丟出的卡片枚數×1的傷害",
        "fx": {
          "atk": 4
        }
      },
      {
        "id": "redgrave_sk2",
        "name": "L.A.R",
        "phase": "def",
        "ranges": [
          "mid",
          "long"
        ],
        "req": {
          "shield": 2
        },
        "reqLabel": "中遠防・盾2↑",
        "desc": "HP+1。在這個戰鬥受到攻擊的時候、HP+1",
        "fx": {
          "def": 4,
          "heal": 1
        }
      },
      {
        "id": "redgrave_sk3",
        "name": "S.S.S",
        "phase": "move",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "special": 3
        },
        "reqLabel": "移・特3↑",
        "desc": "讓自己陷入「混沌」狀態(3回合)",
        "fx": {
          "mov": 3
        }
      }
    ]
  },
  {
    "id": "riesz",
    "officialNo": "24",
    "name": "里斯",
    "enName": "RIESZ",
    "title": "連隊史上最初的「王牌」",
    "level": "L5",
    "maxHp": 10,
    "atk": 8,
    "def": 8,
    "accent": "#94a6ff",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc24_05.swf",
    "officialStand": "./assets/official/stand/standchara24.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara24_skl00.swf",
      "./assets/official/cutin/cutinchara24_skl01.swf",
      "./assets/official/cutin/cutinchara24_skl02.swf",
      "./assets/official/cutin/cutinchara24_skl03.swf"
    ],
    "quote": "「連隊史上最初的「王牌」。與全滅的E中隊一同下落不明。」",
    "skills": [
      {
        "id": "riesz_sk0",
        "name": "劫火",
        "phase": "atk",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "special": 1
        },
        "reqLabel": "全・特1↑",
        "desc": "ATK+3,破壞對手的手牌1張",
        "fx": {
          "atk": 4
        }
      },
      {
        "id": "riesz_sk1",
        "name": "煉獄",
        "phase": "atk",
        "ranges": [
          "close"
        ],
        "req": {
          "sword": 5,
          "special": 2
        },
        "reqLabel": "近・劍5↑ 特2↑",
        "desc": "ATK+8,給對戰隊伍其中一人這次對戰時所造成的一半傷害(尾數捨去)",
        "fx": {
          "atk": 8
        }
      },
      {
        "id": "riesz_sk2",
        "name": "眩彩",
        "phase": "def",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "shield": 3,
          "special": 1
        },
        "reqLabel": "全防・盾3↑ 特1↑",
        "desc": "DEF+5,當對戰對手手牌0張時，將對手的攻擊力減半",
        "fx": {
          "def": 5
        }
      },
      {
        "id": "riesz_sk3",
        "name": "燒滅",
        "phase": "def",
        "ranges": [
          "close"
        ],
        "req": {
          "special": 3
        },
        "reqLabel": "近防・特3↑",
        "desc": "破壞對手所有的手牌、並造成所丟棄張數×2的傷害",
        "fx": {
          "def": 4
        }
      }
    ]
  },
  {
    "id": "florence",
    "officialNo": "27",
    "name": "佛羅倫斯",
    "enName": "FLORENCE",
    "title": "魯比歐那的裝甲獵兵",
    "level": "L5",
    "maxHp": 8,
    "atk": 7,
    "def": 10,
    "accent": "#b983ff",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc27_05.swf",
    "officialStand": "./assets/official/stand/standchara27.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara27_skl00.swf",
      "./assets/official/cutin/cutinchara27_skl01.swf",
      "./assets/official/cutin/cutinchara27_skl02.swf",
      "./assets/official/cutin/cutinchara27_skl03.swf"
    ],
    "quote": "「魯比歐那的裝甲獵兵。被譽為擁有鋼鐵之心的歷戰勇士。」",
    "skills": [
      {
        "id": "florence_sk0",
        "name": "可動式裝甲",
        "phase": "def",
        "ranges": [
          "close"
        ],
        "req": {
          "shield": 1
        },
        "reqLabel": "近防・盾1↑",
        "desc": "DEF+盾數值×4,「麻痺」自己(1回合)",
        "fx": {
          "def": 4,
          "enemyStatus": [
            "paralyze",
            2
          ]
        }
      },
      {
        "id": "florence_sk1",
        "name": "戰鬥巨斧",
        "phase": "atk",
        "ranges": [
          "close"
        ],
        "req": {
          "sword": 5
        },
        "reqLabel": "近・劍5↑",
        "desc": "ATK+7,自己處於「麻痺」的狀態下時，這次戰鬥給予對手的傷害變成2倍",
        "fx": {
          "atk": 7,
          "enemyStatus": [
            "paralyze",
            2
          ]
        }
      },
      {
        "id": "florence_sk2",
        "name": "MOAB",
        "phase": "atk",
        "ranges": [
          "mid",
          "long"
        ],
        "req": {
          "gun": 5
        },
        "reqLabel": "中遠・槍5↑",
        "desc": "給予自己與對戰隊伍全體2的傷害",
        "fx": {
          "atk": 3
        }
      },
      {
        "id": "florence_sk3",
        "name": "過熱",
        "phase": "move",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "special": 2,
          "move": 2
        },
        "reqLabel": "移・特2↑ 移2↑",
        "desc": "自己得到「DEF+6」防禦「麻痺」(9回合)",
        "fx": {
          "mov": 3,
          "selfStatus": [
            "defUp",
            2,
            2
          ],
          "enemyStatus": [
            "paralyze",
            2
          ]
        }
      }
    ]
  },
  {
    "id": "asura",
    "officialNo": "29",
    "name": "阿修羅",
    "enName": "ASURA",
    "title": "東方衛士隊的忍者",
    "level": "L5",
    "maxHp": 10,
    "atk": 9,
    "def": 6,
    "accent": "#f0b44c",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc29_05.swf",
    "officialStand": "./assets/official/stand/standchara29.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara29_skl00.swf",
      "./assets/official/cutin/cutinchara29_skl01.swf",
      "./assets/official/cutin/cutinchara29_skl02.swf",
      "./assets/official/cutin/cutinchara29_skl03.swf"
    ],
    "quote": "「東方衛士隊的忍者。在魯比歐那的梅爾茲堡家魯卡大公身邊，執行勤務的密探。」",
    "skills": [
      {
        "id": "asura_sk0",
        "name": "葉隱術",
        "phase": "def",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "shield": 2,
          "special": 2
        },
        "reqLabel": "全防・盾2↑ 特2↑",
        "desc": "這場戰鬥所受到的傷害減半(尾數進位)",
        "fx": {
          "def": 4
        }
      },
      {
        "id": "asura_sk1",
        "name": "烈風",
        "phase": "move",
        "ranges": [
          "mid",
          "long"
        ],
        "req": {
          "special": 2
        },
        "reqLabel": "移(中遠)・特2↑",
        "desc": "移動力+1,強制對戰對手更換角色",
        "fx": {
          "mov": 2
        }
      },
      {
        "id": "asura_sk2",
        "name": "燕飛",
        "phase": "atk",
        "ranges": [
          "mid",
          "long"
        ],
        "req": {
          "gun": 3,
          "move": 1
        },
        "reqLabel": "中遠・槍3↑ 移1↑",
        "desc": "ATK+4,對戰對手的HP是最大值的時候，擲２次骰子",
        "fx": {
          "atk": 4
        }
      },
      {
        "id": "asura_sk3",
        "name": "弦月",
        "phase": "atk",
        "ranges": [
          "close"
        ],
        "req": {
          "sword": 5
        },
        "reqLabel": "近・劍5↑",
        "desc": "ATK+5,將對戰對手全部的異常狀態吸收轉變成自己的",
        "fx": {
          "atk": 5,
          "lifesteal": 0.5
        }
      }
    ]
  },
  {
    "id": "marseus",
    "officialNo": "31",
    "name": "瑪爾瑟斯",
    "enName": "MARSEUS",
    "title": "守護皇帝廟的暗黑戰士",
    "level": "L5",
    "maxHp": 11,
    "atk": 8,
    "def": 6,
    "accent": "#6cc4ff",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc31_05.swf",
    "officialStand": "./assets/official/stand/standchara31.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara31_skl00.swf",
      "./assets/official/cutin/cutinchara31_skl01.swf",
      "./assets/official/cutin/cutinchara31_skl02.swf",
      "./assets/official/cutin/cutinchara31_skl03.swf"
    ],
    "quote": "「守護皇帝廟的暗黑戰士。以其瘴氣侵襲世界。」",
    "skills": [
      {
        "id": "marseus_sk0",
        "name": "蒼藍薔薇",
        "phase": "def",
        "ranges": [
          "mid",
          "long"
        ],
        "req": {
          "shield": 5,
          "sword": 5
        },
        "reqLabel": "中遠防・盾5↑ 劍5↑",
        "desc": "DEF+對戰對手的HP，防禦成功時，對戰對手的HP減半",
        "fx": {
          "def": 5,
          "thorn": 2
        }
      },
      {
        "id": "marseus_sk1",
        "name": "白鴉",
        "phase": "move",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "move": 1,
          "special": 1
        },
        "reqLabel": "移・移1↑ 特1↑",
        "desc": "解除自已以及對戰對手的異常狀態，並且回復以此效果所解除的狀態數×1的HP",
        "fx": {
          "mov": 2,
          "heal": 1,
          "cleanse": true
        }
      },
      {
        "id": "marseus_sk2",
        "name": "深紅之月",
        "phase": "atk",
        "ranges": [
          "close",
          "mid"
        ],
        "req": {
          "sword": 3,
          "gun": 3,
          "special": 2
        },
        "reqLabel": "近中・劍3↑ 槍3↑ 特2↑",
        "desc": "攻擊力+對手的防禦力+2，並且回復這次戰鬥傷害一半數值的HP",
        "fx": {
          "atk": 4,
          "lifesteal": 0.5
        }
      },
      {
        "id": "marseus_sk3",
        "name": "漆黑太陽",
        "phase": "atk",
        "ranges": [
          "mid",
          "long"
        ],
        "req": {
          "special": 5
        },
        "reqLabel": "中遠・特5↑",
        "desc": "對自己以及對手造成與特殊同值的傷害，此效果不會將自己的HP歸0",
        "fx": {
          "atk": 5,
          "direct": 2
        }
      }
    ]
  },
  {
    "id": "rood",
    "officialNo": "32",
    "name": "路德",
    "enName": "ROOD",
    "title": "愛花的侍者",
    "level": "L5",
    "maxHp": 9,
    "atk": 8,
    "def": 8,
    "accent": "#d46cff",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc32_05.swf",
    "officialStand": "./assets/official/stand/standchara32.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara32_skl00.swf",
      "./assets/official/cutin/cutinchara32_skl01.swf",
      "./assets/official/cutin/cutinchara32_skl02.swf",
      "./assets/official/cutin/cutinchara32_skl03.swf"
    ],
    "quote": "「愛花的侍者。管理著商店。」",
    "skills": [
      {
        "id": "rood_sk0",
        "name": "向日葵",
        "phase": "atk",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "special": 2
        },
        "reqLabel": "全・特2↑",
        "desc": "將這場戰鬥造成的傷害，給予對手隊伍中隨機一位，這次戰鬥的傷害歸0",
        "fx": {
          "atk": 5
        }
      },
      {
        "id": "rood_sk1",
        "name": "紫羅蘭",
        "phase": "move",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "special": 2
        },
        "reqLabel": "移・特2↑",
        "desc": "給予給對戰對手隨機2個異常狀態",
        "fx": {
          "mov": 2
        }
      },
      {
        "id": "rood_sk2",
        "name": "洋地黃",
        "phase": "atk",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "sword": 3,
          "gun": 3
        },
        "reqLabel": "全・劍3↑ 槍3↑",
        "desc": "ATK+7,對戰對手所有的異常狀態延長2回合",
        "fx": {
          "atk": 7
        }
      },
      {
        "id": "rood_sk3",
        "name": "迷迭香",
        "phase": "atk",
        "ranges": [
          "mid"
        ],
        "req": {
          "special": 3
        },
        "reqLabel": "中・特3↑",
        "desc": "將自己與對手的HP互換",
        "fx": {
          "atk": 5
        }
      }
    ]
  },
  {
    "id": "luka",
    "officialNo": "33",
    "name": "魯卡",
    "enName": "LUKA",
    "title": "與亞歷山德莉安娜爭奪繼承權，梅爾",
    "level": "L5",
    "maxHp": 9,
    "atk": 8,
    "def": 9,
    "accent": "#e6526f",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc33_05.swf",
    "officialStand": "./assets/official/stand/standchara33.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara33_skl00.swf",
      "./assets/official/cutin/cutinchara33_skl01.swf",
      "./assets/official/cutin/cutinchara33_skl02.swf",
      "./assets/official/cutin/cutinchara33_skl03.swf"
    ],
    "quote": "「與亞歷山德莉安娜爭奪繼承權，梅爾茲堡家的大公。」",
    "skills": [
      {
        "id": "luka_sk0",
        "name": "八葉",
        "phase": "move",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "special": 2
        },
        "reqLabel": "移・特2↑",
        "desc": "依照隊伍全員最大HP的合計值獲得異常狀態",
        "fx": {
          "mov": 3
        }
      },
      {
        "id": "luka_sk1",
        "name": "鐵石護身",
        "phase": "def",
        "ranges": [
          "close",
          "mid"
        ],
        "req": {
          "shield": 3,
          "special": 2
        },
        "reqLabel": "近中防・盾3↑ 特2↑",
        "desc": "DEF+5,自己以外的隊友中HP最低的角色回復3HP",
        "fx": {
          "def": 5,
          "heal": 2
        }
      },
      {
        "id": "luka_sk2",
        "name": "絕塵劍",
        "phase": "atk",
        "ranges": [
          "close"
        ],
        "req": {
          "sword": 5
        },
        "reqLabel": "近・劍5↑",
        "desc": "ATK+7,自己以外的全部隊友回復本次戰鬥中所造成之傷害一半數值的HP",
        "fx": {
          "atk": 7,
          "heal": 2
        }
      },
      {
        "id": "luka_sk3",
        "name": "夢幻",
        "phase": "atk",
        "ranges": [
          "close",
          "mid"
        ],
        "req": {
          "sword": 5,
          "gun": 5
        },
        "reqLabel": "近中・劍5↑ 槍5↑",
        "desc": "ATK+隊伍全員最大HP合計值，隊伍中HP最低的角色的HP變為0。",
        "fx": {
          "atk": 5
        }
      }
    ]
  },
  {
    "id": "voland",
    "officialNo": "35",
    "name": "沃蘭德",
    "enName": "VOLAND",
    "title": "富家子弟",
    "level": "L5",
    "maxHp": 9,
    "atk": 6,
    "def": 8,
    "accent": "#f6ca65",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc35_05.swf",
    "officialStand": "./assets/official/stand/standchara35.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara35_skl00.swf",
      "./assets/official/cutin/cutinchara35_skl01.swf",
      "./assets/official/cutin/cutinchara35_skl02.swf",
      "./assets/official/cutin/cutinchara35_skl03.swf"
    ],
    "quote": "「富家子弟。在得到特殊的力量後，一心為正義而戰。」",
    "skills": [
      {
        "id": "voland_sk0",
        "name": "『收掠者』",
        "phase": "move",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "special": 3
        },
        "reqLabel": "移・特3↑",
        "desc": "吸收對戰對手1HP，將自己在這階段所使用的所有卡片回收",
        "fx": {
          "mov": 2
        }
      },
      {
        "id": "voland_sk1",
        "name": "『審判』",
        "phase": "def",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "shield": 2,
          "special": 2
        },
        "reqLabel": "全防・盾2↑ 特2↑",
        "desc": "DEF+3,對對手造成其攻擊力10%的傷害",
        "fx": {
          "def": 4
        }
      },
      {
        "id": "voland_sk2",
        "name": "『夢』",
        "phase": "atk",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "sword": 2,
          "gun": 2,
          "special": 3
        },
        "reqLabel": "全・劍2↑ 槍2↑ 特3↑",
        "desc": "ATK+對手所出牌數×4，對手受到手牌張數×1的傷害",
        "fx": {
          "atk": 4
        }
      },
      {
        "id": "voland_sk3",
        "name": "『萬物主宰』",
        "phase": "move",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "special": 5
        },
        "reqLabel": "移・特5↑",
        "desc": "奪取對手全部手牌，自己受到最大HP一半的傷害",
        "fx": {
          "mov": 2,
          "draw": 2,
          "direct": 2
        }
      }
    ]
  },
  {
    "id": "cc",
    "officialNo": "36",
    "name": "C.C",
    "enName": "C.C",
    "title": "連隊的女工程師，裝備開發部門所屬",
    "level": "L5",
    "maxHp": 8,
    "atk": 7,
    "def": 9,
    "accent": "#94a6ff",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc36_05.swf",
    "officialStand": "./assets/official/stand/standchara36.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara36_skl00.swf",
      "./assets/official/cutin/cutinchara36_skl01.swf",
      "./assets/official/cutin/cutinchara36_skl02.swf",
      "./assets/official/cutin/cutinchara36_skl03.swf"
    ],
    "quote": "「連隊的女工程師，裝備開發部門所屬。」",
    "skills": [
      {
        "id": "cc_sk0",
        "name": "滅菌空間",
        "phase": "move",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "special": 1
        },
        "reqLabel": "移・特1↑",
        "desc": "回合結束時，解除自己的異常狀態並恢復全隊成員1HP",
        "fx": {
          "mov": 3,
          "heal": 2,
          "cleanse": true
        }
      },
      {
        "id": "cc_sk1",
        "name": "白銀戰機",
        "phase": "atk",
        "ranges": [
          "mid",
          "long"
        ],
        "req": {
          "sword": 2,
          "gun": 2
        },
        "reqLabel": "中遠・劍2↑ 槍2↑",
        "desc": "ATK+4,回合結束時，給對戰隊伍全員0～2傷害",
        "fx": {
          "atk": 4
        }
      },
      {
        "id": "cc_sk2",
        "name": "原子之心",
        "phase": "def",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "shield": 3,
          "special": 2
        },
        "reqLabel": "全防・盾3↑ 特2↑",
        "desc": "DEF+2,使對戰對手的必殺技效果全部無效",
        "fx": {
          "def": 4,
          "enemyStatus": [
            "seal",
            2
          ]
        }
      },
      {
        "id": "cc_sk3",
        "name": "高頻電磁手術刀",
        "phase": "atk",
        "ranges": [
          "close"
        ],
        "req": {
          "special": 5
        },
        "reqLabel": "近・特5↑",
        "desc": "ATK+24,對手及自己「麻痺」(3回合)",
        "fx": {
          "atk": 12,
          "enemyStatus": [
            "paralyze",
            2
          ]
        }
      }
    ]
  },
  {
    "id": "cobb",
    "officialNo": "37",
    "name": "柯布",
    "enName": "COBB",
    "title": "羅占布爾克的犯罪組織『Prime",
    "level": "L5",
    "maxHp": 9,
    "atk": 8,
    "def": 7,
    "accent": "#58a6ff",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc37_05.swf",
    "officialStand": "./assets/official/stand/standchara37.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara37_skl00.swf",
      "./assets/official/cutin/cutinchara37_skl01.swf",
      "./assets/official/cutin/cutinchara37_skl02.swf",
      "./assets/official/cutin/cutinchara37_skl03.swf"
    ],
    "quote": "「羅占布爾克的犯罪組織『PrimeOne』的二當家」",
    "skills": [
      {
        "id": "cobb_sk0",
        "name": "酸蝕者",
        "phase": "move",
        "ranges": [
          "mid",
          "long"
        ],
        "req": {
          "special": 2
        },
        "reqLabel": "移(中遠)・特2↑",
        "desc": "打消對戰對手的必殺技，向前移動1格",
        "fx": {
          "mov": 2
        }
      },
      {
        "id": "cobb_sk1",
        "name": "異空僵局",
        "phase": "def",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "shield": 3,
          "move": 1
        },
        "reqLabel": "全防・盾3↑ 移1↑",
        "desc": "DEF+6,對手“暈眩”(1回合)",
        "fx": {
          "def": 6
        }
      },
      {
        "id": "cobb_sk2",
        "name": "叫化盛宴",
        "phase": "move",
        "ranges": [
          "close",
          "mid"
        ],
        "req": {
          "sword": 4,
          "gun": 4
        },
        "reqLabel": "移(近中)・劍4↑ 槍4↑",
        "desc": "給予對戰隊伍隨機一人１點傷害，這效果重複5次",
        "fx": {
          "mov": 5,
          "direct": 2
        }
      },
      {
        "id": "cobb_sk3",
        "name": "天鵝絕唱",
        "phase": "atk",
        "ranges": [
          "close"
        ],
        "req": {
          "sword": 3,
          "gun": 3,
          "special": 1
        },
        "reqLabel": "近・劍3↑ 槍3↑ 特1↑",
        "desc": "自己的HP在5以上時，將自己與對手的HP變成1",
        "fx": {
          "atk": 5
        }
      }
    ]
  },
  {
    "id": "evelyn",
    "officialNo": "38",
    "name": "伊芙琳",
    "enName": "EVELYN",
    "title": "被囚禁的魔女",
    "level": "L5",
    "maxHp": 8,
    "atk": 8,
    "def": 8,
    "accent": "#e85d75",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc38_05.swf",
    "officialStand": "./assets/official/stand/standchara38.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara38_skl00.swf",
      "./assets/official/cutin/cutinchara38_skl01.swf",
      "./assets/official/cutin/cutinchara38_skl02.swf",
      "./assets/official/cutin/cutinchara38_skl03.swf"
    ],
    "quote": "「被囚禁的魔女。為了逃離黑暗的束縛而戰。」",
    "skills": [
      {
        "id": "evelyn_sk0",
        "name": "怠惰的墓碑",
        "phase": "move",
        "ranges": [
          "close",
          "mid"
        ],
        "req": {
          "special": 2
        },
        "reqLabel": "移(近中)・特2↑",
        "desc": "奪取2張當前距離的卡片，自己的「能力降低」+1",
        "fx": {
          "mov": 2,
          "draw": 2
        }
      },
      {
        "id": "evelyn_sk1",
        "name": "慟哭之歌",
        "phase": "def",
        "ranges": [
          "mid",
          "long"
        ],
        "req": {
          "shield": 3,
          "special": 1
        },
        "reqLabel": "中遠防・盾3↑ 特1↑",
        "desc": "將對手的攻擊力減半，自己的「能力降低」+1",
        "fx": {
          "def": 4
        }
      },
      {
        "id": "evelyn_sk2",
        "name": "紅蓮車輪",
        "phase": "atk",
        "ranges": [
          "close",
          "mid"
        ],
        "req": {
          "sword": 2,
          "gun": 2,
          "special": 1
        },
        "reqLabel": "近中・劍2↑ 槍2↑ 特1↑",
        "desc": "ATK+13,對對戰隊伍血量最低的一人造成攻擊力的10％傷害，自己的「能力降低」+1",
        "fx": {
          "atk": 13
        }
      },
      {
        "id": "evelyn_sk3",
        "name": "赤紅石榴",
        "phase": "move",
        "ranges": [
          "long"
        ],
        "req": {
          "sword": 1,
          "gun": 1,
          "shield": 1,
          "special": 1,
          "move": 1
        },
        "reqLabel": "移(遠)・劍1↑ 槍1↑ 盾1↑ 特1↑ 移1↑",
        "desc": "解除自己所有的異常狀態，並從特定效果內隨機發動效果",
        "fx": {
          "mov": 3,
          "cleanse": true
        }
      }
    ]
  },
  {
    "id": "blau",
    "officialNo": "39",
    "name": "布勞",
    "enName": "BLAU",
    "title": "擔任世界嚮導的侍者",
    "level": "L5",
    "maxHp": 9,
    "atk": 8,
    "def": 8,
    "accent": "#b983ff",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc39_05.swf",
    "officialStand": "./assets/official/stand/standchara39.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara39_skl00.swf",
      "./assets/official/cutin/cutinchara39_skl01.swf",
      "./assets/official/cutin/cutinchara39_skl02.swf",
      "./assets/official/cutin/cutinchara39_skl03.swf"
    ],
    "quote": "「擔任世界嚮導的侍者。是福爾圖娜馬戲團團長的侍從。」",
    "skills": [
      {
        "id": "blau_sk0",
        "name": "發條機構",
        "phase": "move",
        "ranges": [
          "mid",
          "long"
        ],
        "req": {
          "special": 2
        },
        "reqLabel": "移(中遠)・特2↑",
        "desc": "將現在的回合往前推進2回合、並抽取2張事件卡",
        "fx": {
          "mov": 2,
          "draw": 2
        }
      },
      {
        "id": "blau_sk1",
        "name": "時間追獵",
        "phase": "def",
        "ranges": [
          "close",
          "mid"
        ],
        "req": {
          "shield": 1,
          "special": 1
        },
        "reqLabel": "近中防・盾1↑ 特1↑",
        "desc": "讓對手的攻擊力減去現在的回合數",
        "fx": {
          "def": 4
        }
      },
      {
        "id": "blau_sk2",
        "name": "時間爆彈",
        "phase": "atk",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "sword": 3,
          "gun": 3
        },
        "reqLabel": "全・劍3↑ 槍3↑",
        "desc": "攻擊+7,在2·3·5·7·11·13·17回合發動時、給對手造成3點傷害",
        "fx": {
          "atk": 7
        }
      },
      {
        "id": "blau_sk3",
        "name": "夜幕時分",
        "phase": "move",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "special": 2
        },
        "reqLabel": "移・特2↑",
        "desc": "隊伍中所有稀有卡依其稀有度數值回復HP",
        "fx": {
          "mov": 3,
          "heal": 2
        }
      }
    ]
  },
  {
    "id": "karenberg",
    "officialNo": "40",
    "name": "凱倫貝克",
    "enName": "KARENBERG",
    "title": "持有會吸取靈魂之小提琴的復仇惡魔",
    "level": "L5",
    "maxHp": 9,
    "atk": 4,
    "def": 10,
    "accent": "#4fd1a5",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc40_05.swf",
    "officialStand": "./assets/official/stand/standchara40.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara40_skl00.swf",
      "./assets/official/cutin/cutinchara40_skl01.swf",
      "./assets/official/cutin/cutinchara40_skl02.swf",
      "./assets/official/cutin/cutinchara40_skl03.swf"
    ],
    "quote": "「持有會吸取靈魂之小提琴的復仇惡魔，不死的小提琴手。」",
    "skills": [
      {
        "id": "karenberg_sk0",
        "name": "終局的圓舞曲",
        "phase": "atk",
        "ranges": [
          "long"
        ],
        "req": {
          "gun": 3,
          "sword": 3
        },
        "reqLabel": "遠・槍3↑ 劍3↑",
        "desc": "攻擊+5,對戰對手「自壞」（5回合)），當對戰對手已經處於「自壞」時，將剩餘時間縮短3回合",
        "fx": {
          "atk": 5,
          "enemyStatus": [
            "burn",
            2
          ]
        }
      },
      {
        "id": "karenberg_sk1",
        "name": "自棄的奏鳴曲",
        "phase": "move",
        "ranges": [
          "close",
          "mid"
        ],
        "req": {
          "move": 1,
          "special": 1
        },
        "reqLabel": "移(近中)・移1↑ 特1↑",
        "desc": "移動力+1，當對戰對手沒有選擇前進或後退時、「封印」對手（3回合）",
        "fx": {
          "mov": 2,
          "enemyStatus": [
            "seal",
            2
          ]
        }
      },
      {
        "id": "karenberg_sk2",
        "name": "劍鬥士的進行曲",
        "phase": "def",
        "ranges": [
          "mid",
          "long"
        ],
        "req": {
          "shield": 2,
          "special": 2
        },
        "reqLabel": "中遠防・盾2↑ 特2↑",
        "desc": "防禦+8,敵我方全員回復1HP，當前回合數越高時我方隊伍的HP回復量越大",
        "fx": {
          "def": 8,
          "heal": 2,
          "selfStatus": [
            "undying",
            1,
            1
          ]
        }
      },
      {
        "id": "karenberg_sk3",
        "name": "恩仇的鎮魂曲",
        "phase": "atk",
        "ranges": [
          "mid",
          "long"
        ],
        "req": {
          "special": 3
        },
        "reqLabel": "中遠・特3↑",
        "desc": "攻擊+5,當前回合為第18回合時，對對戰對手全員造成5點傷害",
        "fx": {
          "atk": 5
        }
      }
    ]
  },
  {
    "id": "nenem",
    "officialNo": "41",
    "name": "音音夢",
    "enName": "NENEM",
    "title": "喜歡照顧人的護士小姐",
    "level": "L5",
    "maxHp": 9,
    "atk": 7,
    "def": 8,
    "accent": "#f0b44c",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc41_05.swf",
    "officialStand": "./assets/official/stand/standchara41.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara41_skl00.swf",
      "./assets/official/cutin/cutinchara41_skl01.swf",
      "./assets/official/cutin/cutinchara41_skl02.swf",
      "./assets/official/cutin/cutinchara41_skl03.swf"
    ],
    "quote": "「喜歡照顧人的護士小姐。今日也照常營業。」",
    "skills": [
      {
        "id": "nenem_sk0",
        "name": "美味牛奶",
        "phase": "move",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "special": 2
        },
        "reqLabel": "移・特2↑",
        "desc": "對己方所有待機成員造成1點傷害，變成攻擊力提升的成長狀態直到回合結束",
        "fx": {
          "mov": 3,
          "direct": 2
        }
      },
      {
        "id": "nenem_sk1",
        "name": "溫柔注射",
        "phase": "def",
        "ranges": [
          "close",
          "mid"
        ],
        "req": {
          "shield": 2,
          "sword": 1
        },
        "reqLabel": "近中防・盾2↑ 劍1↑",
        "desc": "DEF+5，將己方待機成員中HP最低之角色的HP變成與自己當前HP相同的數值",
        "fx": {
          "def": 5
        }
      },
      {
        "id": "nenem_sk2",
        "name": "愉快抽血",
        "phase": "atk",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "special": 2
        },
        "reqLabel": "全・特2↑",
        "desc": "ATK+特殊×5，己方待機成員中HP最低之角色減少與特殊同值的HP，當沒有待機成員時自己減少與特殊同值的HP",
        "fx": {
          "atk": 5
        }
      },
      {
        "id": "nenem_sk3",
        "name": "秘密苦藥",
        "phase": "def",
        "ranges": [
          "mid",
          "long"
        ],
        "req": {
          "sword": 1,
          "shield": 1,
          "special": 1
        },
        "reqLabel": "中遠防・劍1↑ 盾1↑ 特1↑",
        "desc": "回復除了自己以外所有隊友10HP，但自己死亡。當在成長狀態發動這個效果時，手牌上限增加1",
        "fx": {
          "def": 10,
          "heal": 2
        }
      }
    ]
  },
  {
    "id": "konrad",
    "officialNo": "42",
    "name": "康拉德",
    "enName": "KONRAD",
    "title": "企圖為世界帶來混亂的黑教父",
    "level": "L5",
    "maxHp": 9,
    "atk": 8,
    "def": 7,
    "accent": "#ff7b54",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc42_05.swf",
    "officialStand": "./assets/official/stand/standchara42.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara42_skl00.swf",
      "./assets/official/cutin/cutinchara42_skl01.swf",
      "./assets/official/cutin/cutinchara42_skl02.swf",
      "./assets/official/cutin/cutinchara42_skl03.swf"
    ],
    "quote": "「企圖為世界帶來混亂的黑教父。」",
    "skills": [
      {
        "id": "konrad_sk0",
        "name": "無上之怒",
        "phase": "atk",
        "ranges": [
          "close",
          "mid"
        ],
        "req": {
          "sword": 2,
          "gun": 2
        },
        "reqLabel": "近中・劍2↑ 槍2↑",
        "desc": "ATK+8,於「棍術」攻擊狀態時、解除對手異常狀態",
        "fx": {
          "atk": 8
        }
      },
      {
        "id": "konrad_sk1",
        "name": "慈悲之名",
        "phase": "move",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "sword": 2,
          "gun": 2
        },
        "reqLabel": "移・劍2↑ 槍2↑",
        "desc": "給予自己「棍術」狀態,當對手是怪獸卡時、「封印」對手（2回合）",
        "fx": {
          "mov": 2,
          "enemyStatus": [
            "seal",
            2
          ]
        }
      },
      {
        "id": "konrad_sk2",
        "name": "祝善之意",
        "phase": "def",
        "ranges": [
          "close",
          "mid"
        ],
        "req": {
          "shield": 2,
          "move": 1
        },
        "reqLabel": "近中防・盾2↑ 移1↑",
        "desc": "DEF+3,於「棍術」防禦狀態時、回復2HP",
        "fx": {
          "def": 4,
          "heal": 2
        }
      },
      {
        "id": "konrad_sk3",
        "name": "極致復仇",
        "phase": "atk",
        "ranges": [
          "long"
        ],
        "req": {
          "sword": 5,
          "gun": 5
        },
        "reqLabel": "遠・劍5↑ 槍5↑",
        "desc": "ATK+9,於「棍術」攻擊狀態時，對手隊伍隨機一人受到與本次戰鬥傷害同值的傷害",
        "fx": {
          "atk": 9,
          "direct": 2
        }
      }
    ]
  },
  {
    "id": "birgit",
    "officialNo": "43",
    "name": "碧姬媞",
    "enName": "BIRGIT",
    "title": "擁有永恆生命的黑暗支配者",
    "level": "L5",
    "maxHp": 7,
    "atk": 10,
    "def": 4,
    "accent": "#6cc4ff",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc43_05.swf",
    "officialStand": "./assets/official/stand/standchara43.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara43_skl00.swf",
      "./assets/official/cutin/cutinchara43_skl01.swf",
      "./assets/official/cutin/cutinchara43_skl02.swf",
      "./assets/official/cutin/cutinchara43_skl03.swf"
    ],
    "quote": "「擁有永恆生命的黑暗支配者。」",
    "skills": [
      {
        "id": "birgit_sk0",
        "name": "無縫天衣",
        "phase": "move",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "special": 2
        },
        "reqLabel": "移・特2↑",
        "desc": "HP-3,抽4張卡片",
        "fx": {
          "mov": 4,
          "draw": 2
        }
      },
      {
        "id": "birgit_sk1",
        "name": "光彩陸離",
        "phase": "move",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "special": 1
        },
        "reqLabel": "移・特1↑",
        "desc": "移動力+1,這次移動值多過對手時，強制將對方HP最低的角色換上場",
        "fx": {
          "mov": 2
        }
      },
      {
        "id": "birgit_sk2",
        "name": "轉生輪迴",
        "phase": "atk",
        "ranges": [
          "mid",
          "long"
        ],
        "req": {
          "gun": 3,
          "sword": 3
        },
        "reqLabel": "中遠・槍3↑ 劍3↑",
        "desc": "ATK+6,在這場戰鬥中對手死亡的時候,使對手能持有手牌的最多張數減少一張",
        "fx": {
          "atk": 6
        }
      },
      {
        "id": "birgit_sk3",
        "name": "往生極樂",
        "phase": "def",
        "ranges": [
          "close",
          "mid"
        ],
        "req": {
          "shield": 3,
          "special": 3
        },
        "reqLabel": "近中防・盾3↑ 特3↑",
        "desc": "當這次戰鬥中自己的HP低於0的時候，將對手的HP變成0",
        "fx": {
          "def": 10
        }
      }
    ]
  },
  {
    "id": "kuhn",
    "officialNo": "44",
    "name": "庫恩",
    "enName": "KUHN",
    "title": "碧姬媞的心腹",
    "level": "L5",
    "maxHp": 14,
    "atk": 8,
    "def": 4,
    "accent": "#d46cff",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc44_05.swf",
    "officialStand": "./assets/official/stand/standchara44.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara44_skl00.swf",
      "./assets/official/cutin/cutinchara44_skl01.swf",
      "./assets/official/cutin/cutinchara44_skl02.swf",
      "./assets/official/cutin/cutinchara44_skl03.swf"
    ],
    "quote": "「碧姬媞的心腹。 追求美的謎樣男子。」",
    "skills": [
      {
        "id": "kuhn_sk0",
        "name": "罪業的蠢動",
        "phase": "def",
        "ranges": [
          "mid",
          "long"
        ],
        "req": {
          "special": 1,
          "move": 1
        },
        "reqLabel": "中遠防・特1↑ 移1↑",
        "desc": "DEF+4，將對手的事件卡變成劍1·槍1，數量等同於這次戰鬥中所受到的傷害",
        "fx": {
          "def": 4
        }
      },
      {
        "id": "kuhn_sk1",
        "name": "懶惰的呻吟",
        "phase": "atk",
        "ranges": [
          "mid",
          "long"
        ],
        "req": {
          "gun": 3,
          "special": 1
        },
        "reqLabel": "中遠・槍3↑ 特1↑",
        "desc": "ATK+6,當剩下的牌堆剩下基數的時候，對手的「ATK-5」（3回合），偶數的時候，對手的「DEF-5」…",
        "fx": {
          "atk": 6,
          "enemyDef": -3,
          "enemyStatus": [
            "defDown",
            2
          ]
        }
      },
      {
        "id": "kuhn_sk2",
        "name": "污濁的嘆息",
        "phase": "move",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "special": 2
        },
        "reqLabel": "移・特2↑",
        "desc": "將自己與對戰對手的手牌數均分，對手會受到與移動的卡片張數等值的傷害",
        "fx": {
          "mov": 2,
          "direct": 1
        }
      },
      {
        "id": "kuhn_sk3",
        "name": "挫折的騷音",
        "phase": "atk",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "sword": 1,
          "gun": 1,
          "special": 1
        },
        "reqLabel": "全・劍1↑ 槍1↑ 特1↑",
        "desc": "對對手造成13-牌堆剩餘張數的直接傷害",
        "fx": {
          "atk": 10,
          "direct": 2
        }
      }
    ]
  },
  {
    "id": "shalott",
    "officialNo": "45",
    "name": "夏洛特",
    "enName": "SHALOTT",
    "title": "純白的少女",
    "level": "L5",
    "maxHp": 9,
    "atk": 8,
    "def": 8,
    "accent": "#e6526f",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc45_05.swf",
    "officialStand": "./assets/official/stand/standchara45.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara45_skl00.swf",
      "./assets/official/cutin/cutinchara45_skl01.swf",
      "./assets/official/cutin/cutinchara45_skl02.swf",
      "./assets/official/cutin/cutinchara45_skl03.swf"
    ],
    "quote": "「純白的少女。由凱倫貝克扶養長大。」",
    "skills": [
      {
        "id": "shalott_sk0",
        "name": "大聖堂",
        "phase": "def",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "special": 2
        },
        "reqLabel": "全防・特2↑",
        "desc": "擲2次骰子，並選擇較好的那一次結果",
        "fx": {
          "def": 5
        }
      },
      {
        "id": "shalott_sk1",
        "name": "冬之夢",
        "phase": "atk",
        "ranges": [
          "close",
          "mid"
        ],
        "req": {
          "sword": 3,
          "gun": 3
        },
        "reqLabel": "近中・劍3↑ 槍3↑",
        "desc": "ATK+6將自己下2回合的事件卡變成劍5·槍5",
        "fx": {
          "atk": 6
        }
      },
      {
        "id": "shalott_sk2",
        "name": "夜未央",
        "phase": "move",
        "ranges": [
          "close",
          "mid"
        ],
        "req": {
          "move": 1,
          "shield": 1
        },
        "reqLabel": "移(近中)・移1↑ 盾1↑",
        "desc": "HP+1,將自己下2回合的事件卡變成回復3",
        "fx": {
          "mov": 2,
          "heal": 1
        }
      },
      {
        "id": "shalott_sk3",
        "name": "幸福的理由",
        "phase": "move",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "special": 3
        },
        "reqLabel": "移・特3↑",
        "desc": "自己的手牌最大數量減1,將自己下3回合的事件卡變成機會5",
        "fx": {
          "mov": 3
        }
      }
    ]
  },
  {
    "id": "tyrrell",
    "officialNo": "46",
    "name": "泰瑞爾",
    "enName": "TYRRELL",
    "title": "把所有熱情都奉獻給機械的高傲工程",
    "level": "L5",
    "maxHp": 9,
    "atk": 8,
    "def": 8,
    "accent": "#7de2b8",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc46_05.swf",
    "officialStand": "./assets/official/stand/standchara46.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara46_skl00.swf",
      "./assets/official/cutin/cutinchara46_skl01.swf",
      "./assets/official/cutin/cutinchara46_skl02.swf",
      "./assets/official/cutin/cutinchara46_skl03.swf"
    ],
    "quote": "「把所有熱情都奉獻給機械的高傲工程師」",
    "skills": [
      {
        "id": "tyrrell_sk0",
        "name": "Rud-913",
        "phase": "atk",
        "ranges": [
          "close"
        ],
        "req": {
          "sword": 3,
          "move": 1
        },
        "reqLabel": "近・劍3↑ 移1↑",
        "desc": "ATK+6,移動到遠距離",
        "fx": {
          "atk": 6
        }
      },
      {
        "id": "tyrrell_sk1",
        "name": "Von-541",
        "phase": "def",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "shield": 1,
          "special": 1
        },
        "reqLabel": "全防・盾1↑ 特1↑",
        "desc": "DEF+4,在這次戰鬥中，將會受到10點以上的戰鬥傷害時，會將此次傷害全部反射到對手身上",
        "fx": {
          "def": 4
        }
      },
      {
        "id": "tyrrell_sk2",
        "name": "Chr-799",
        "phase": "atk",
        "ranges": [
          "mid",
          "long"
        ],
        "req": {
          "gun": 2,
          "special": 2
        },
        "reqLabel": "中遠・槍2↑ 特2↑",
        "desc": "ATK+6,隨機吸收對手的「攻擊」「防御」「移動」其中ㄧ個能力",
        "fx": {
          "atk": 6,
          "lifesteal": 0.5
        }
      },
      {
        "id": "tyrrell_sk3",
        "name": "Wil-846",
        "phase": "atk",
        "ranges": [
          "long"
        ],
        "req": {
          "gun": 3,
          "sword": 3
        },
        "reqLabel": "遠・槍3↑ 劍3↑",
        "desc": "對對手造成2點直接傷害，自己跟對手的「攻擊」「防御」「移動」的異常狀態強度全部變為9",
        "fx": {
          "atk": 3,
          "direct": 2
        }
      }
    ]
  },
  {
    "id": "rudia",
    "officialNo": "47",
    "name": "露緹亞",
    "enName": "RUDIA",
    "title": "被渦侵蝕的黑暗劍士",
    "level": "L5",
    "maxHp": 9,
    "atk": 9,
    "def": 8,
    "accent": "#f6ca65",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc47_05.swf",
    "officialStand": "./assets/official/stand/standchara47.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara47_skl00.swf",
      "./assets/official/cutin/cutinchara47_skl01.swf",
      "./assets/official/cutin/cutinchara47_skl02.swf",
      "./assets/official/cutin/cutinchara47_skl03.swf"
    ],
    "quote": "「被渦侵蝕的黑暗劍士。遭到潘德莫尼的懸賞通緝。」",
    "skills": [
      {
        "id": "rudia_sk0",
        "name": "腐朽之靈",
        "phase": "atk",
        "ranges": [
          "close"
        ],
        "req": {
          "sword": 3
        },
        "reqLabel": "近・劍3↑",
        "desc": "ATK+6,對手「咒縛」3回合。黑暗之渦將侵蝕心靈。",
        "fx": {
          "atk": 6,
          "enemyStatus": [
            "seal",
            2
          ]
        }
      },
      {
        "id": "rudia_sk1",
        "name": "朦朧之暗",
        "phase": "def",
        "ranges": [
          "mid",
          "long"
        ],
        "req": {
          "move": 1,
          "gun": 1,
          "shield": 1
        },
        "reqLabel": "中遠防・移1↑ 槍1↑ 盾1↑",
        "desc": "DEF+6,移動至近距離。闇之門將敵人誘導而來。",
        "fx": {
          "def": 6
        }
      },
      {
        "id": "rudia_sk2",
        "name": "暗影之翼",
        "phase": "def",
        "ranges": [
          "close",
          "mid"
        ],
        "req": {
          "sword": 1,
          "move": 1,
          "shield": 1
        },
        "reqLabel": "近中防・劍1↑ 移1↑ 盾1↑",
        "desc": "DEF+6,移動至遠距離。防禦成功時HP+1。穿梭次元的影之翼。",
        "fx": {
          "def": 6,
          "heal": 2
        }
      },
      {
        "id": "rudia_sk3",
        "name": "渦騎劍閃",
        "phase": "atk",
        "ranges": [
          "long"
        ],
        "req": {
          "special": 1,
          "gun": 4,
          "sword": 1
        },
        "reqLabel": "遠・特1↑ 槍4↑ 劍1↑",
        "desc": "ATK+8，並且ATK再+X，X=自己這次攻擊所使用的正面劍卡張數x5。闇之渦將喚醒真正的力量。",
        "fx": {
          "atk": 8
        }
      }
    ]
  },
  {
    "id": "wilhelm",
    "officialNo": "48",
    "name": "威廉",
    "enName": "WILHELM",
    "title": "擁有不死力量的前隆茲布魯軍人",
    "level": "L5",
    "maxHp": 12,
    "atk": 8,
    "def": 8,
    "accent": "#94a6ff",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc48_05.swf",
    "officialStand": "./assets/official/stand/standchara48.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara48_skl00.swf",
      "./assets/official/cutin/cutinchara48_skl01.swf",
      "./assets/official/cutin/cutinchara48_skl02.swf",
      "./assets/official/cutin/cutinchara48_skl03.swf"
    ],
    "quote": "「擁有不死力量的前隆茲布魯軍人。為了解自己的出身持續流離他鄉。」",
    "skills": [
      {
        "id": "wilhelm_sk0",
        "name": "細胞異變",
        "phase": "move",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "sword": 1,
          "shield": 1
        },
        "reqLabel": "移・劍1↑ 盾1↑",
        "desc": "移動力+2,能力低下+1～2",
        "fx": {
          "mov": 2
        }
      },
      {
        "id": "wilhelm_sk1",
        "name": "唆惡之童",
        "phase": "def",
        "ranges": [
          "close",
          "long"
        ],
        "req": {
          "special": 2
        },
        "reqLabel": "近遠防・特2↑",
        "desc": "將受到傷害量轉變為(自己的最大HP-有效骰數)。若對手的攻擊力為0，則自己的HP不會歸0。當自己有不死狀…",
        "fx": {
          "def": 5,
          "selfStatus": [
            "undying",
            1,
            1
          ]
        }
      },
      {
        "id": "wilhelm_sk2",
        "name": "魂魄的奉禮",
        "phase": "atk",
        "ranges": [
          "close",
          "mid"
        ],
        "req": {
          "gun": 3,
          "sword": 3,
          "special": 2
        },
        "reqLabel": "近中・槍3↑ 劍3↑ 特2↑",
        "desc": "攻擊力+4,無視對手的防禦力。對對手造成的戰鬥傷害轉變為(對手最大HP-自己的有效骰數×2)。並且有能力…",
        "fx": {
          "atk": 4
        }
      },
      {
        "id": "wilhelm_sk3",
        "name": "哀切的殘光",
        "phase": "def",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "special": 2
        },
        "reqLabel": "全防・特2↑",
        "desc": "不死2回合,HP-3",
        "fx": {
          "def": 4,
          "selfStatus": [
            "undying",
            1,
            1
          ]
        }
      }
    ]
  },
  {
    "id": "mary",
    "officialNo": "49",
    "name": "梅莉",
    "enName": "MARY",
    "title": "被困在夢幻之中的少女",
    "level": "L5",
    "maxHp": 8,
    "atk": 4,
    "def": 9,
    "accent": "#58a6ff",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc49_05.swf",
    "officialStand": "./assets/official/stand/standchara49.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara49_skl00.swf",
      "./assets/official/cutin/cutinchara49_skl01.swf",
      "./assets/official/cutin/cutinchara49_skl02.swf",
      "./assets/official/cutin/cutinchara49_skl03.swf"
    ],
    "quote": "「被困在夢幻之中的少女。觀察著可能性的世界。」",
    "skills": [
      {
        "id": "mary_sk0",
        "name": "夢幻魔杖",
        "phase": "atk",
        "ranges": [
          "mid",
          "long"
        ],
        "req": {
          "gun": 3
        },
        "reqLabel": "中遠・槍3↑",
        "desc": "ATK+4,攻擊失敗時，對手「DEF-3」(3回合)。攻擊骰數有時候加倍。偶爾會變成4倍。",
        "fx": {
          "atk": 4,
          "enemyDef": -3,
          "enemyStatus": [
            "defDown",
            2
          ]
        }
      },
      {
        "id": "mary_sk1",
        "name": "徬徨夢羽",
        "phase": "def",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "shield": 3,
          "gun": 1
        },
        "reqLabel": "全防・盾3↑ 槍1↑",
        "desc": "HP+1。將對手的攻擊骰數變為2/3。有時會變成1/2，偶爾會變成0。(小數部份尾數去除)",
        "fx": {
          "def": 4,
          "heal": 2
        }
      },
      {
        "id": "mary_sk2",
        "name": "綿羊幻夢",
        "phase": "move",
        "ranges": [
          "close",
          "mid"
        ],
        "req": {
          "special": 2
        },
        "reqLabel": "移(近中)・特2↑",
        "desc": "HP-1,抽取2張牌。當HP在5以上時，變成抽4張牌。",
        "fx": {
          "mov": 5,
          "draw": 2
        }
      },
      {
        "id": "mary_sk3",
        "name": "夢境搖籃",
        "phase": "atk",
        "ranges": [
          "close"
        ],
        "req": {
          "special": 2,
          "sword": 4
        },
        "reqLabel": "近・特2↑ 劍4↑",
        "desc": "ATK+3,使對手全員受到1點直接傷害。當自己的HP在2以下時，對手全員受到的直接傷害變成4點。",
        "fx": {
          "atk": 4,
          "direct": 3
        }
      }
    ]
  },
  {
    "id": "gustave",
    "officialNo": "50",
    "name": "古斯塔夫",
    "enName": "GUSTAVE",
    "title": "領導超人組織的首領",
    "level": "L5",
    "maxHp": 10,
    "atk": 7,
    "def": 8,
    "accent": "#e85d75",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc50_05.swf",
    "officialStand": "./assets/official/stand/standchara50.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara50_skl00.swf",
      "./assets/official/cutin/cutinchara50_skl01.swf",
      "./assets/official/cutin/cutinchara50_skl02.swf",
      "./assets/official/cutin/cutinchara50_skl03.swf"
    ],
    "quote": "「領導超人組織的首領。擁有超越人智的力量，活躍於世界的暗處之中。」",
    "skills": [
      {
        "id": "gustave_sk0",
        "name": "鮮明的邪光",
        "phase": "atk",
        "ranges": [
          "close",
          "mid"
        ],
        "req": {
          "sword": 3,
          "gun": 1
        },
        "reqLabel": "近中・劍3↑ 槍1↑",
        "desc": "ATK+6,對手的「詛咒」增加1。攻擊成功時再加1。",
        "fx": {
          "atk": 6
        }
      },
      {
        "id": "gustave_sk1",
        "name": "超越者的邪法",
        "phase": "move",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "shield": 2
        },
        "reqLabel": "移・盾2↑",
        "desc": "DEF+4(3回合),對手的「詛咒」增加1。有(50+5×詛咒)%的機率阻止對手更換角色。",
        "fx": {
          "mov": 4,
          "selfStatus": [
            "defUp",
            2,
            2
          ]
        }
      },
      {
        "id": "gustave_sk2",
        "name": "冒瀆的詛咒",
        "phase": "atk",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "special": 2
        },
        "reqLabel": "全・特2↑",
        "desc": "ATK+3,對對手造成與「詛咒」同值的直接傷害，並且自身回復相同的數值。並且解除對手的「詛咒」。",
        "fx": {
          "atk": 4,
          "direct": 3,
          "heal": 3
        }
      },
      {
        "id": "gustave_sk3",
        "name": "絕命的盡頭",
        "phase": "atk",
        "ranges": [
          "close"
        ],
        "req": {
          "sword": 5
        },
        "reqLabel": "近・劍5↑",
        "desc": "ATK+3,使攻擊力加算對手的詛咒數量×5。",
        "fx": {
          "atk": 4
        }
      }
    ]
  },
  {
    "id": "eureka",
    "officialNo": "51",
    "name": "尤莉卡",
    "enName": "EUREKA",
    "title": "擁有機械身體的修女",
    "level": "L5",
    "maxHp": 12,
    "atk": 8,
    "def": 6,
    "accent": "#b983ff",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc51_05.swf",
    "officialStand": "./assets/official/stand/standchara51.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara51_skl00.swf",
      "./assets/official/cutin/cutinchara51_skl01.swf",
      "./assets/official/cutin/cutinchara51_skl02.swf",
      "./assets/official/cutin/cutinchara51_skl03.swf"
    ],
    "quote": "「擁有機械身體的修女。以超人組織的一員進行臥底工作。」",
    "skills": [
      {
        "id": "eureka_sk0",
        "name": "奸佞的鐵鎚",
        "phase": "atk",
        "ranges": [
          "close",
          "mid"
        ],
        "req": {
          "sword": 2,
          "special": 1
        },
        "reqLabel": "近中・劍2↑ 特1↑",
        "desc": "ATK+5，將對手的狀態異常減少1回合。超載時，變成減少2回合，並且ATK再+5，攻擊成功時「臨界」+0～2",
        "fx": {
          "atk": 5
        }
      },
      {
        "id": "eureka_sk1",
        "name": "不善的信仰",
        "phase": "def",
        "ranges": [
          "close",
          "mid"
        ],
        "req": {
          "shield": 3
        },
        "reqLabel": "近中防・盾3↑",
        "desc": "DEF+3,將3倍數的傷害無效。超載時，將2的倍數的傷害無效，防禦成功時「臨界」+0～2",
        "fx": {
          "def": 4,
          "enemyStatus": [
            "seal",
            2
          ]
        }
      },
      {
        "id": "eureka_sk2",
        "name": "曲惡的安寧",
        "phase": "def",
        "ranges": [
          "long"
        ],
        "req": {
          "shield": 3,
          "special": 1
        },
        "reqLabel": "遠防・盾3↑ 特1↑",
        "desc": "DEF+6,回復2點自己的HP。超載時，回復隊伍全員2點HP，「臨界」-1",
        "fx": {
          "def": 6,
          "heal": 2
        }
      },
      {
        "id": "eureka_sk3",
        "name": "超載",
        "phase": "move",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "special": 1
        },
        "reqLabel": "移・特1↑",
        "desc": "「臨界」+1,當「臨界」有3的時候封印自身(1回合)，並且這回合攻擊·防禦力變成2倍。回合結束時解除全部…",
        "fx": {
          "mov": 2,
          "cleanse": true,
          "enemyStatus": [
            "seal",
            2
          ]
        }
      }
    ]
  },
  {
    "id": "linnaeus",
    "officialNo": "52",
    "name": "林奈烏斯",
    "enName": "LINNAEUS",
    "title": "擔憂荒廢世界的工程師",
    "level": "L5",
    "maxHp": 9,
    "atk": 5,
    "def": 8,
    "accent": "#4fd1a5",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc52_05.swf",
    "officialStand": "./assets/official/stand/standchara52.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara52_skl00.swf",
      "./assets/official/cutin/cutinchara52_skl01.swf",
      "./assets/official/cutin/cutinchara52_skl02.swf",
      "./assets/official/cutin/cutinchara52_skl03.swf"
    ],
    "quote": "「擔憂荒廢世界的工程師。操控昆蟲型毫微機械，致力於推動改善環境。」",
    "skills": [
      {
        "id": "linnaeus_sk0",
        "name": "蛛網",
        "phase": "move",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "special": 1
        },
        "reqLabel": "移・特1↑",
        "desc": "在提出的劍·盾·槍卡中數值最大的相對應位置設置陷阱(劍:近、盾:中、槍:遠),陷阱效果:「封印」1回合",
        "fx": {
          "mov": 2,
          "enemyStatus": [
            "seal",
            2
          ]
        }
      },
      {
        "id": "linnaeus_sk1",
        "name": "蜂巢",
        "phase": "def",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "move": 1
        },
        "reqLabel": "全防・移1↑",
        "desc": "DEF+提出卡片張數×2-盾卡防禦力,數值最大的相對應位置設置陷阱(劍:近、盾:中、槍:遠),陷阱效果:…",
        "fx": {
          "def": 4
        }
      },
      {
        "id": "linnaeus_sk2",
        "name": "蝶舞",
        "phase": "atk",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "move": 1
        },
        "reqLabel": "全・移1↑",
        "desc": "ATK=出牌張數×4<MAX:16>,於最大數值的卡片類型相對應位置設置陷阱(劍:近、盾:中、槍:遠),…",
        "fx": {
          "atk": 5
        }
      },
      {
        "id": "linnaeus_sk3",
        "name": "蟲笛",
        "phase": "def",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "special": 2
        },
        "reqLabel": "全防・特2↑",
        "desc": "DEF+4,於最小數值(>0)的卡片類型相對位置，做出在2回合之內傷害無效的領域(劍:近、盾:中、槍:遠)",
        "fx": {
          "def": 4,
          "enemyStatus": [
            "seal",
            2
          ]
        }
      }
    ]
  },
  {
    "id": "nadine",
    "officialNo": "53",
    "name": "娜汀",
    "enName": "NADINE",
    "title": "獸人索迪亞克族的女戰士",
    "level": "L5",
    "maxHp": 10,
    "atk": 8,
    "def": 8,
    "accent": "#f0b44c",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc53_05.swf",
    "officialStand": "./assets/official/stand/standchara53.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara53_skl00.swf",
      "./assets/official/cutin/cutinchara53_skl01.swf",
      "./assets/official/cutin/cutinchara53_skl02.swf",
      "./assets/official/cutin/cutinchara53_skl03.swf"
    ],
    "quote": "「獸人索迪亞克族的女戰士。憎惡著這世界的一切。」",
    "skills": [
      {
        "id": "nadine_sk0",
        "name": "分裂幻影",
        "phase": "def",
        "ranges": [
          "mid",
          "long"
        ],
        "req": {
          "shield": 3
        },
        "reqLabel": "中遠防・盾3↑",
        "desc": "DEF+3+上下皆為１的卡片出牌張數×3",
        "fx": {
          "def": 4
        }
      },
      {
        "id": "nadine_sk1",
        "name": "夜雨磅礡",
        "phase": "atk",
        "ranges": [
          "mid",
          "long"
        ],
        "req": {
          "gun": 4
        },
        "reqLabel": "中遠・槍4↑",
        "desc": "ATK+4+上下皆為１的卡片出牌張數×3, 其中若含有「移動」「特殊」，攻擊成功時給予對手對應的異常狀態",
        "fx": {
          "atk": 4
        }
      },
      {
        "id": "nadine_sk2",
        "name": "抱擁結界",
        "phase": "move",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "special": 1,
          "gun": 5
        },
        "reqLabel": "移・特1↑ 槍5↑",
        "desc": "對戰對手的移動力-1,使用的槍卡將分解，並會在各階段重新入手",
        "fx": {
          "mov": 2
        }
      },
      {
        "id": "nadine_sk3",
        "name": "墜落流星",
        "phase": "atk",
        "ranges": [
          "long"
        ],
        "req": {
          "sword": 5,
          "special": 1
        },
        "reqLabel": "遠・劍5↑ 特1↑",
        "desc": "依上下皆為１的卡片出牌張數，對對戰隊伍隨機一人造成１點直接傷害<MAX:對手的稀有度>",
        "fx": {
          "atk": 3,
          "direct": 3
        }
      }
    ]
  },
  {
    "id": "dino",
    "officialNo": "54",
    "name": "迪諾",
    "enName": "DINO",
    "title": "曾隸屬於E中隊的連隊戰士",
    "level": "L5",
    "maxHp": 11,
    "atk": 6,
    "def": 8,
    "accent": "#ff7b54",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc54_05.swf",
    "officialStand": "./assets/official/stand/standchara54.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara54_skl00.swf",
      "./assets/official/cutin/cutinchara54_skl01.swf",
      "./assets/official/cutin/cutinchara54_skl02.swf",
      "./assets/official/cutin/cutinchara54_skl03.swf"
    ],
    "quote": "「曾隸屬於E中隊的連隊戰士。作為戰士的記錄已全部被抹消。」",
    "skills": [
      {
        "id": "dino_sk0",
        "name": "沉醉於本大爺的劍術之中吧！",
        "phase": "atk",
        "ranges": [
          "close"
        ],
        "req": {
          "sword": 1
        },
        "reqLabel": "近・劍1↑",
        "desc": "ATK+3,將對手的X個防禦骰翻面，X的值=「數值１的卡片」的出牌數",
        "fx": {
          "atk": 4
        }
      },
      {
        "id": "dino_sk1",
        "name": "你是在看哪裡！",
        "phase": "move",
        "ranges": [
          "mid",
          "long"
        ],
        "req": {
          "move": 1,
          "special": 1
        },
        "reqLabel": "移(中遠)・移1↑ 特1↑",
        "desc": "使對戰對手往相反方向移動",
        "fx": {
          "mov": 2
        }
      },
      {
        "id": "dino_sk2",
        "name": "本大爺已經看穿你的技倆了！",
        "phase": "def",
        "ranges": [
          "close",
          "mid"
        ],
        "req": {
          "shield": 1,
          "gun": 1
        },
        "reqLabel": "近中防・盾1↑ 槍1↑",
        "desc": "來自對手的傷害變成０，自身受到１點傷害",
        "fx": {
          "def": 4
        }
      },
      {
        "id": "dino_sk3",
        "name": "這才是本大爺真正的實力！",
        "phase": "atk",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "sword": 1,
          "gun": 1,
          "shield": 1,
          "move": 1,
          "special": 1
        },
        "reqLabel": "全・劍1↑ 槍1↑ 盾1↑ 移1↑ 特1↑",
        "desc": "自身的攻擊骰全部變成正面",
        "fx": {
          "atk": 5
        }
      }
    ]
  },
  {
    "id": "orang",
    "officialNo": "55",
    "name": "奧蘭",
    "enName": "ORANG",
    "title": "獸型待者",
    "level": "L5",
    "maxHp": 10,
    "atk": 9,
    "def": 9,
    "accent": "#6cc4ff",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc55_05.swf",
    "officialStand": "./assets/official/stand/standchara55.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara55_skl00.swf",
      "./assets/official/cutin/cutinchara55_skl01.swf",
      "./assets/official/cutin/cutinchara55_skl02.swf",
      "./assets/official/cutin/cutinchara55_skl03.swf"
    ],
    "quote": "「獸型待者。是雜技熊也是吉祥物。」",
    "skills": [
      {
        "id": "orang_sk0",
        "name": "踩大球",
        "phase": "move",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "special": 2
        },
        "reqLabel": "移・特2↑",
        "desc": "隨機移動,對手受到與移動距離等量的直接傷害",
        "fx": {
          "mov": 3,
          "forceInit": true,
          "direct": 2
        }
      },
      {
        "id": "orang_sk1",
        "name": "彈鋼琴",
        "phase": "def",
        "ranges": [
          "mid",
          "long"
        ],
        "req": {
          "shield": 3,
          "sword": 1
        },
        "reqLabel": "中遠防・盾3↑ 劍1↑",
        "desc": "DEF+3,使對手「ATK-對手的出牌張數」(2回合)",
        "fx": {
          "def": 4,
          "enemyAtk": -3
        }
      },
      {
        "id": "orang_sk2",
        "name": "跳火圈",
        "phase": "atk",
        "ranges": [
          "close",
          "long"
        ],
        "req": {
          "gun": 2,
          "sword": 2,
          "move": 1
        },
        "reqLabel": "近遠・槍2↑ 劍2↑ 移1↑",
        "desc": "ATK+對手的ATK·DEF降低值, 雙方手牌全部丟棄到只剩3張",
        "fx": {
          "atk": 4
        }
      },
      {
        "id": "orang_sk3",
        "name": "大鬧一番",
        "phase": "atk",
        "ranges": [
          "mid"
        ],
        "req": {
          "sword": 4,
          "gun": 4
        },
        "reqLabel": "中・劍4↑ 槍4↑",
        "desc": "隨機使對戰方一人HP值減半(尾數進位), 當自身HP值在1/2以下時，效果再重覆2次",
        "fx": {
          "atk": 5,
          "direct": 2
        }
      }
    ]
  },
  {
    "id": "orang_b",
    "officialNo": "56",
    "name": "奧蘭（異色）",
    "enName": "ORANG ALT",
    "title": "獸型待者",
    "level": "L5",
    "maxHp": 10,
    "atk": 9,
    "def": 9,
    "accent": "#d46cff",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc56_05.swf",
    "officialStand": "./assets/official/stand/standchara56.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara56_skl00.swf",
      "./assets/official/cutin/cutinchara56_skl01.swf",
      "./assets/official/cutin/cutinchara56_skl02.swf",
      "./assets/official/cutin/cutinchara56_skl03.swf"
    ],
    "quote": "「獸型待者。是雜技熊也是吉祥物。」",
    "skills": [
      {
        "id": "orang_b_sk0",
        "name": "踩大球",
        "phase": "move",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "special": 2
        },
        "reqLabel": "移・特2↑",
        "desc": "隨機移動,對手受到與移動距離等量的直接傷害",
        "fx": {
          "mov": 3,
          "forceInit": true,
          "direct": 2
        }
      },
      {
        "id": "orang_b_sk1",
        "name": "彈鋼琴",
        "phase": "def",
        "ranges": [
          "mid",
          "long"
        ],
        "req": {
          "shield": 3,
          "sword": 1
        },
        "reqLabel": "中遠防・盾3↑ 劍1↑",
        "desc": "DEF+3,使對手「ATK-對手的出牌張數」(2回合)",
        "fx": {
          "def": 4,
          "enemyAtk": -3
        }
      },
      {
        "id": "orang_b_sk2",
        "name": "跳火圈",
        "phase": "atk",
        "ranges": [
          "close",
          "long"
        ],
        "req": {
          "gun": 2,
          "sword": 2,
          "move": 1
        },
        "reqLabel": "近遠・槍2↑ 劍2↑ 移1↑",
        "desc": "ATK+對手的ATK·DEF降低值, 雙方手牌全部丟棄到只剩3張",
        "fx": {
          "atk": 4
        }
      },
      {
        "id": "orang_b_sk3",
        "name": "大鬧一番",
        "phase": "atk",
        "ranges": [
          "mid"
        ],
        "req": {
          "sword": 4,
          "gun": 4
        },
        "reqLabel": "中・劍4↑ 槍4↑",
        "desc": "隨機使對戰方一人HP值減半(尾數進位), 當自身HP值在1/2以下時，效果再重覆2次",
        "fx": {
          "atk": 5,
          "direct": 2
        }
      }
    ]
  },
  {
    "id": "noichrome",
    "officialNo": "57",
    "name": "諾伊庫洛姆",
    "enName": "NOICHROME",
    "title": "純白斷罪者",
    "level": "L5",
    "maxHp": 13,
    "atk": 4,
    "def": 6,
    "accent": "#e6526f",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc57_05.swf",
    "officialStand": "./assets/official/stand/standchara57.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara57_skl00.swf",
      "./assets/official/cutin/cutinchara57_skl01.swf",
      "./assets/official/cutin/cutinchara57_skl02.swf",
      "./assets/official/cutin/cutinchara57_skl03.swf"
    ],
    "quote": "「純白斷罪者。為了導正多元世界而戰。」",
    "skills": [
      {
        "id": "noichrome_sk0",
        "name": "白妙的幼山羊",
        "phase": "def",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "special": 2
        },
        "reqLabel": "全防・特2↑",
        "desc": "DEF+隊友生存者數X3, 受到的傷害將平分(尾數捨去)給隊友",
        "fx": {
          "def": 4
        }
      },
      {
        "id": "noichrome_sk1",
        "name": "萬物之杖",
        "phase": "atk",
        "ranges": [
          "mid",
          "long"
        ],
        "req": {
          "special": 5,
          "gun": 3
        },
        "reqLabel": "中遠・特5↑ 槍3↑",
        "desc": "有生存隊友待機時，ATK+特殊×4，並吸取待機隊友中HP最高者與特殊數值等量的HP，這個效果不會讓隊友的…",
        "fx": {
          "atk": 4
        }
      },
      {
        "id": "noichrome_sk2",
        "name": "永恆之白",
        "phase": "atk",
        "ranges": [
          "close",
          "long"
        ],
        "req": {
          "special": 1,
          "sword": 3
        },
        "reqLabel": "近遠・特1↑ 劍3↑",
        "desc": "ATK+自身隊友的被傷害數合計值",
        "fx": {
          "atk": 4
        }
      },
      {
        "id": "noichrome_sk3",
        "name": "豐收之吻",
        "phase": "move",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "special": 2
        },
        "reqLabel": "移・特2↑",
        "desc": "只能使用一次，讓死亡的隊友以封印2回合的狀態復活，自身最大手牌數-1",
        "fx": {
          "mov": 2,
          "enemyStatus": [
            "seal",
            2
          ]
        }
      }
    ]
  },
  {
    "id": "ideriha",
    "officialNo": "58",
    "name": "出葉",
    "enName": "IDERIHA",
    "title": "前E中隊的戰士",
    "level": "L5",
    "maxHp": 10,
    "atk": 7,
    "def": 9,
    "accent": "#7de2b8",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc58_05.swf",
    "officialStand": "./assets/official/stand/standchara58.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara58_skl00.swf",
      "./assets/official/cutin/cutinchara58_skl01.swf",
      "./assets/official/cutin/cutinchara58_skl02.swf",
      "./assets/official/cutin/cutinchara58_skl03.swf"
    ],
    "quote": "「前E中隊的戰士。握有部隊毀滅的秘密。」",
    "skills": [
      {
        "id": "ideriha_sk0",
        "name": "潛影迷霧",
        "phase": "move",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "special": 1
        },
        "reqLabel": "移・特1↑",
        "desc": "改以手牌中的移動卡來計算移動力，當桌面上的移動值為正值時必定後手， 1回合內，潛身於迷霧之中。",
        "fx": {
          "mov": 2
        }
      },
      {
        "id": "ideriha_sk1",
        "name": "波環紋脈",
        "phase": "def",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "special": 2
        },
        "reqLabel": "全防・特2↑",
        "desc": "跟對手出了相同的卡片時，DEF +相同張數×5，防禦成功時，對對手造成相同張數+4的直接傷害(不會解除潛…",
        "fx": {
          "def": 4,
          "thorn": 2
        }
      },
      {
        "id": "ideriha_sk2",
        "name": "銳水流槍",
        "phase": "atk",
        "ranges": [
          "mid",
          "long"
        ],
        "req": {
          "move": 1,
          "gun": 3
        },
        "reqLabel": "中遠・移1↑ 槍3↑",
        "desc": "ATK+6, 潛影中，攻擊對象變更為對手待機中的角色",
        "fx": {
          "atk": 6
        }
      },
      {
        "id": "ideriha_sk3",
        "name": "厄毒邪雨",
        "phase": "atk",
        "ranges": [
          "close"
        ],
        "req": {
          "move": 2,
          "sword": 4
        },
        "reqLabel": "近・移2↑ 劍4↑",
        "desc": "ATK+5, 潛影中，攻擊力再+7，隨機破壞1張對手出的牌",
        "fx": {
          "atk": 7
        }
      }
    ]
  },
  {
    "id": "schillerlee",
    "officialNo": "59",
    "name": "希拉莉",
    "enName": "SCHILLERLEE",
    "title": "導正世界扭曲的集團，卡爾杜斯的一",
    "level": "L5",
    "maxHp": 11,
    "atk": 8,
    "def": 7,
    "accent": "#f6ca65",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc59_05.swf",
    "officialStand": "./assets/official/stand/standchara59.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara59_skl00.swf",
      "./assets/official/cutin/cutinchara59_skl01.swf",
      "./assets/official/cutin/cutinchara59_skl02.swf",
      "./assets/official/cutin/cutinchara59_skl03.swf"
    ],
    "quote": "「導正世界扭曲的集團，卡爾杜斯的一員。揮舞大鉈刀的戰士。」",
    "skills": [
      {
        "id": "schillerlee_sk0",
        "name": "報復回擊",
        "phase": "atk",
        "ranges": [
          "close",
          "mid"
        ],
        "req": {
          "gun": 2,
          "sword": 3
        },
        "reqLabel": "近中・槍2↑ 劍3↑",
        "desc": "ATK+自己隊伍上一次受到的傷害值×4",
        "fx": {
          "atk": 4
        }
      },
      {
        "id": "schillerlee_sk1",
        "name": "深邃狂怒",
        "phase": "def",
        "ranges": [
          "close",
          "mid"
        ],
        "req": {
          "shield": 2,
          "special": 2
        },
        "reqLabel": "近中防・盾2↑ 特2↑",
        "desc": "DEF+5, 自身隊伍所有人得到「ATK+對手攻擊力的10%(「操想」時20%)」",
        "fx": {
          "def": 5
        }
      },
      {
        "id": "schillerlee_sk2",
        "name": "虛影殘憶",
        "phase": "move",
        "ranges": [
          "close",
          "mid"
        ],
        "req": {
          "move": 1
        },
        "reqLabel": "移(近中)・移1↑",
        "desc": "自己得到「ATK+1」(可累積),並且這回合，必定迴避1次即死以外的攻擊",
        "fx": {
          "mov": 2,
          "selfStatus": [
            "atkUp",
            2,
            2
          ]
        }
      },
      {
        "id": "schillerlee_sk3",
        "name": "惡意祈願",
        "phase": "atk",
        "ranges": [
          "long"
        ],
        "req": {
          "sword": 5,
          "special": 1
        },
        "reqLabel": "遠・劍5↑ 特1↑",
        "desc": "將對戰對手的HP變成(13-自己隊伍受傷的次數)<最小1>， 「操想」時，直接變成1",
        "fx": {
          "atk": 10
        }
      }
    ]
  },
  {
    "id": "clovis",
    "officialNo": "60",
    "name": "克洛維斯",
    "enName": "CLOVIS",
    "title": "擁有特異能力的警察",
    "level": "L5",
    "maxHp": 11,
    "atk": 8,
    "def": 6,
    "accent": "#94a6ff",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc60_05.swf",
    "officialStand": "./assets/official/stand/standchara60.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara60_skl00.swf",
      "./assets/official/cutin/cutinchara60_skl01.swf",
      "./assets/official/cutin/cutinchara60_skl02.swf",
      "./assets/official/cutin/cutinchara60_skl03.swf"
    ],
    "quote": "「擁有特異能力的警察。為了實現大善世界而使用他那份特殊力量。」",
    "skills": [
      {
        "id": "clovis_sk0",
        "name": "追跡的夜鷹",
        "phase": "move",
        "ranges": [
          "close",
          "mid"
        ],
        "req": {
          "move": 1,
          "special": 1
        },
        "reqLabel": "移(近中)・移1↑ 特1↑",
        "desc": "將對戰對手變成「標靶」狀態，取得主動權時，對手若已經是「標靶」狀態，強制對手更換為未有標靶狀態的角色上場",
        "fx": {
          "mov": 2
        }
      },
      {
        "id": "clovis_sk1",
        "name": "靈幻的剛彈",
        "phase": "atk",
        "ranges": [
          "mid",
          "long"
        ],
        "req": {
          "gun": 4
        },
        "reqLabel": "中遠・槍4↑",
        "desc": "ATK+8,攻擊成功時，將本次傷害平分給所有「標靶」狀態的對手全員(尾數進位)",
        "fx": {
          "atk": 8
        }
      },
      {
        "id": "clovis_sk2",
        "name": "幻惑的一幕",
        "phase": "def",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "shield": 4,
          "special": 2
        },
        "reqLabel": "全防・盾4↑ 特2↑",
        "desc": "DEF+4, 指定並無效化一種對手所出的卡片類型，最多無效1張",
        "fx": {
          "def": 4,
          "enemyStatus": [
            "seal",
            2
          ]
        }
      },
      {
        "id": "clovis_sk3",
        "name": "終極的烈彈",
        "phase": "atk",
        "ranges": [
          "long"
        ],
        "req": {
          "gun": 5,
          "move": 1
        },
        "reqLabel": "遠・槍5↑ 移1↑",
        "desc": "對有「標靶」狀態的對手全員造成3點直接傷害，對戰對手全員為「標靶」狀態時，全員再追加１點直接傷害",
        "fx": {
          "atk": 3,
          "direct": 3
        }
      }
    ]
  },
  {
    "id": "alicetaria",
    "officialNo": "61",
    "name": "艾莉絲泰莉雅",
    "enName": "ALICETARIA",
    "title": "導正世界扭曲的集團，卡爾杜斯的一",
    "level": "L5",
    "maxHp": 11,
    "atk": 9,
    "def": 6,
    "accent": "#58a6ff",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc61_05.swf",
    "officialStand": "./assets/official/stand/standchara61.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara61_skl00.swf",
      "./assets/official/cutin/cutinchara61_skl01.swf",
      "./assets/official/cutin/cutinchara61_skl02.swf",
      "./assets/official/cutin/cutinchara61_skl03.swf"
    ],
    "quote": "「導正世界扭曲的集團，卡爾杜斯的一員。被扭曲因果的悲劇皇妃。」",
    "skills": [
      {
        "id": "alicetaria_sk0",
        "name": "棘網犧牲者",
        "phase": "move",
        "ranges": [
          "close",
          "mid"
        ],
        "req": {
          "sword": 1,
          "special": 2
        },
        "reqLabel": "移(近中)・劍1↑ 特2↑",
        "desc": "選擇後退時，移動力+1，現在距離增加的情況下，對對手造成距離增加量+1的直接傷害",
        "fx": {
          "mov": 2,
          "direct": 1
        }
      },
      {
        "id": "alicetaria_sk1",
        "name": "陷落常春藤",
        "phase": "atk",
        "ranges": [
          "close",
          "long"
        ],
        "req": {
          "gun": 3,
          "sword": 3
        },
        "reqLabel": "近遠・槍3↑ 劍3↑",
        "desc": "ATK+5, 攻擊成功時，下一回合對手的最大手牌數減１，操想時，下一回合對手的最大手牌數減少為1/2(尾…",
        "fx": {
          "atk": 5
        }
      },
      {
        "id": "alicetaria_sk2",
        "name": "拒絕之光",
        "phase": "def",
        "ranges": [
          "close",
          "long"
        ],
        "req": {
          "shield": 2,
          "special": 2
        },
        "reqLabel": "近遠防・盾2↑ 特2↑",
        "desc": "DEF+7,防禦成功時，下一回合移動階段對手將會被隨機禁止２種行動",
        "fx": {
          "def": 7
        }
      },
      {
        "id": "alicetaria_sk3",
        "name": "惡意贈禮",
        "phase": "atk",
        "ranges": [
          "long"
        ],
        "req": {
          "sword": 4,
          "move": 1
        },
        "reqLabel": "遠・劍4↑ 移1↑",
        "desc": "ATK+5, 移動至近距離，將隊伍內的1個輕度負面狀態轉移給對手，操想時，將所有負面狀態轉移給對手。",
        "fx": {
          "atk": 5
        }
      }
    ]
  },
  {
    "id": "hugo",
    "officialNo": "62",
    "name": "雨果",
    "enName": "HUGO",
    "title": "前連隊隊員",
    "level": "L5",
    "maxHp": 9,
    "atk": 10,
    "def": 8,
    "accent": "#e85d75",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc62_05.swf",
    "officialStand": "./assets/official/stand/standchara62.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara62_skl00.swf",
      "./assets/official/cutin/cutinchara62_skl01.swf",
      "./assets/official/cutin/cutinchara62_skl02.swf",
      "./assets/official/cutin/cutinchara62_skl03.swf"
    ],
    "quote": "「前連隊隊員。第一位從《渦》的另一側返回的隊員。」",
    "skills": [
      {
        "id": "hugo_sk0",
        "name": "縫影",
        "phase": "atk",
        "ranges": [
          "mid",
          "long"
        ],
        "req": {
          "special": 2
        },
        "reqLabel": "中遠・特2↑",
        "desc": "ATK-10, 在1·4·7·10·13·16回合發動時，將對手「麻痺」(2回合)",
        "fx": {
          "atk": 10,
          "enemyStatus": [
            "paralyze",
            2
          ]
        }
      },
      {
        "id": "hugo_sk1",
        "name": "過失的計謀",
        "phase": "move",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "gun": 2,
          "special": 1
        },
        "reqLabel": "移・槍2↑ 特1↑",
        "desc": "當攻擊力1以上的攻擊失敗時，造成X點直接傷害，X與距離相應的武器攻擊力÷2(尾數進位)相等",
        "fx": {
          "mov": 2,
          "direct": 1
        }
      },
      {
        "id": "hugo_sk2",
        "name": "適應變化",
        "phase": "atk",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "gun": 2,
          "sword": 2
        },
        "reqLabel": "全・槍2↑ 劍2↑",
        "desc": "ATK+5,本回合中，將武器修正值變成2倍",
        "fx": {
          "atk": 4
        }
      },
      {
        "id": "hugo_sk3",
        "name": "盜賊的神技",
        "phase": "atk",
        "ranges": [
          "close"
        ],
        "req": {
          "sword": 4,
          "shield": 1
        },
        "reqLabel": "近・劍4↑ 盾1↑",
        "desc": "將對戰對手的武器能力消除，或者是破壞其1張手牌，並且提高自身武器相應的能力",
        "fx": {
          "atk": 6
        }
      }
    ]
  },
  {
    "id": "ariane",
    "officialNo": "63",
    "name": "艾莉亞娜",
    "enName": "ARIANE",
    "title": "導正世界扭曲的集團，卡爾杜斯的一",
    "level": "L5",
    "maxHp": 10,
    "atk": 5,
    "def": 7,
    "accent": "#b983ff",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc63_05.swf",
    "officialStand": "./assets/official/stand/standchara63.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara63_skl00.swf",
      "./assets/official/cutin/cutinchara63_skl01.swf",
      "./assets/official/cutin/cutinchara63_skl02.swf",
      "./assets/official/cutin/cutinchara63_skl03.swf"
    ],
    "quote": "「導正世界扭曲的集團，卡爾杜斯的一員。為了導正因果取得幸福而戰。」",
    "skills": [
      {
        "id": "ariane_sk0",
        "name": "恐懼的法則",
        "phase": "move",
        "ranges": [
          "mid",
          "long"
        ],
        "req": {
          "special": 3
        },
        "reqLabel": "移(中遠)・特3↑",
        "desc": "自己獲得「再生」「恐怖」(3回合)",
        "fx": {
          "mov": 3
        }
      },
      {
        "id": "ariane_sk1",
        "name": "患病的原理",
        "phase": "atk",
        "ranges": [
          "close",
          "mid"
        ],
        "req": {
          "special": 2
        },
        "reqLabel": "近中・特2↑",
        "desc": "對敵我兩方現在HP為3的倍數的角色造成5點直接傷害，「操想」時，直接傷害值+2",
        "fx": {
          "atk": 5,
          "direct": 2
        }
      },
      {
        "id": "ariane_sk2",
        "name": "看護的理論",
        "phase": "def",
        "ranges": [
          "close",
          "long"
        ],
        "req": {
          "special": 1,
          "shield": 2
        },
        "reqLabel": "近遠防・特1↑ 盾2↑",
        "desc": "回復敵我兩方現在HP為質數的角色特殊×1<MAX:3>點生命值。對有「斷絕」狀態者給予直接傷害",
        "fx": {
          "def": 4,
          "thorn": 3,
          "heal": 3
        }
      },
      {
        "id": "ariane_sk3",
        "name": "殘酷的最終定理",
        "phase": "atk",
        "ranges": [
          "mid",
          "long"
        ],
        "req": {
          "special": 2
        },
        "reqLabel": "中遠・特2↑",
        "desc": "對敵我兩方中現在HP為4的倍數的角色造成6點直接傷害，「操想」時，直接傷害值+3",
        "fx": {
          "atk": 6,
          "direct": 2
        }
      }
    ]
  },
  {
    "id": "gregor",
    "officialNo": "64",
    "name": "格雷高爾",
    "enName": "GREGOR",
    "title": "沒有情感的少年",
    "level": "L5",
    "maxHp": 11,
    "atk": 6,
    "def": 6,
    "accent": "#4fd1a5",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc64_05.swf",
    "officialStand": "./assets/official/stand/standchara64.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara64_skl00.swf",
      "./assets/official/cutin/cutinchara64_skl01.swf",
      "./assets/official/cutin/cutinchara64_skl02.swf",
      "./assets/official/cutin/cutinchara64_skl03.swf"
    ],
    "quote": "「沒有情感的少年。為了擁有情感而投身於鬥爭之中。」",
    "skills": [
      {
        "id": "gregor_sk0",
        "name": "奇蹟汽水",
        "phase": "move",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "special": 2
        },
        "reqLabel": "移・特2↑",
        "desc": "自身的ATK·DEF加上以對手ATK·DEF計算過後的數值",
        "fx": {
          "mov": 4
        }
      },
      {
        "id": "gregor_sk1",
        "name": "靈魂仿製",
        "phase": "def",
        "ranges": [
          "close",
          "mid"
        ],
        "req": {
          "gun": 2,
          "shield": 2
        },
        "reqLabel": "近中防・槍2↑ 盾2↑",
        "desc": "將自身的HP暫時變得與對手相同。防禦階段結束時，若當前HP比自身原本的HP值高的話，HP變回自身原本的值",
        "fx": {
          "def": 5
        }
      },
      {
        "id": "gregor_sk2",
        "name": "I Choose You",
        "phase": "atk",
        "ranges": [
          "mid",
          "long"
        ],
        "req": {
          "gun": 2,
          "sword": 2,
          "special": 1
        },
        "reqLabel": "中遠・槍2↑ 劍2↑ 特1↑",
        "desc": "ATK+5, 攻擊成功時，二回合內(包含待機時)奪走對戰對手的其中一個必殺技",
        "fx": {
          "atk": 5
        }
      },
      {
        "id": "gregor_sk3",
        "name": "創贈麻煩",
        "phase": "atk",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "special": 2
        },
        "reqLabel": "全・特2↑",
        "desc": "對自身造成1點直接傷害。在使用 I Choose You 時，將這個必殺技跟對手被奪取的必殺技互換",
        "fx": {
          "atk": 5,
          "direct": 2,
          "draw": 1
        }
      }
    ]
  },
  {
    "id": "leta",
    "officialNo": "65",
    "name": "蕾塔",
    "enName": "LETA",
    "title": "住在異世界的少女，一直思念著家人",
    "level": "L5",
    "maxHp": 11,
    "atk": 6,
    "def": 8,
    "accent": "#f0b44c",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc65_05.swf",
    "officialStand": "./assets/official/stand/standchara65.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara65_skl00.swf",
      "./assets/official/cutin/cutinchara65_skl01.swf",
      "./assets/official/cutin/cutinchara65_skl02.swf",
      "./assets/official/cutin/cutinchara65_skl03.swf"
    ],
    "quote": "「住在異世界的少女，一直思念著家人而持續旅行。」",
    "skills": [
      {
        "id": "leta_sk0",
        "name": "引向宵闇",
        "phase": "def",
        "ranges": [
          "mid",
          "long"
        ],
        "req": {
          "special": 2
        },
        "reqLabel": "中遠防・特2↑",
        "desc": "DEF+10, 縮短跟對手的距離1，防禦失敗時，拉開跟對手的距離1",
        "fx": {
          "def": 10
        }
      },
      {
        "id": "leta_sk1",
        "name": "逆襲引力",
        "phase": "def",
        "ranges": [
          "close"
        ],
        "req": {
          "move": 2,
          "shield": 1
        },
        "reqLabel": "近防・移2↑ 盾1↑",
        "desc": "DEF+6, 防禦成功時，對對手造成3點直接傷害，對手「MOV-1」(2回合)",
        "fx": {
          "def": 6,
          "thorn": 2
        }
      },
      {
        "id": "leta_sk2",
        "name": "羅恩格林之門",
        "phase": "atk",
        "ranges": [
          "mid"
        ],
        "req": {
          "special": 2
        },
        "reqLabel": "中・特2↑",
        "desc": "無1×2 … ATK=20，無1×2 + 無2×2 … ATK=25 發動引向宵闇， 無1×2 + 無2…",
        "fx": {
          "atk": 3
        }
      },
      {
        "id": "leta_sk3",
        "name": "繚亂舞刃",
        "phase": "atk",
        "ranges": [
          "close"
        ],
        "req": {
          "sword": 4,
          "gun": 4
        },
        "reqLabel": "近・劍4↑ 槍4↑",
        "desc": "ATK+6，對對戰隊伍待機的其中一人造成與這次戰鬥造成的傷害等值的直接傷害<MAX:6>",
        "fx": {
          "atk": 6,
          "direct": 2
        }
      }
    ]
  },
  {
    "id": "epsilon",
    "officialNo": "66",
    "name": "伊普西隆",
    "enName": "EPSILON",
    "title": "幻化為人類姿態的怪物",
    "level": "L5",
    "maxHp": 10,
    "atk": 10,
    "def": 7,
    "accent": "#ff7b54",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc66_05.swf",
    "officialStand": "./assets/official/stand/standchara66.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara66_skl00.swf",
      "./assets/official/cutin/cutinchara66_skl01.swf",
      "./assets/official/cutin/cutinchara66_skl02.swf",
      "./assets/official/cutin/cutinchara66_skl03.swf"
    ],
    "quote": "「幻化為人類姿態的怪物。依靠著像泡沫般的記憶持續鬥爭著。」",
    "skills": [
      {
        "id": "epsilon_sk0",
        "name": "次元交錯",
        "phase": "def",
        "ranges": [
          "close"
        ],
        "req": {
          "shield": 4
        },
        "reqLabel": "近防・盾4↑",
        "desc": "減少4點受到的傷害",
        "fx": {
          "def": 4
        }
      },
      {
        "id": "epsilon_sk1",
        "name": "次元盜掠",
        "phase": "def",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "shield": 2,
          "move": 1
        },
        "reqLabel": "全防・盾2↑ 移1↑",
        "desc": "DEF+提出的盾卡張數, 並且應現在距離從墓地抽最多(墓地張數÷15)張卡片(尾數進位)",
        "fx": {
          "def": 6,
          "draw": 2
        }
      },
      {
        "id": "epsilon_sk2",
        "name": "次元牽引",
        "phase": "atk",
        "ranges": [
          "close",
          "mid"
        ],
        "req": {
          "sword": 2,
          "gun": 2,
          "special": 1
        },
        "reqLabel": "近中・劍2↑ 槍2↑ 特1↑",
        "desc": "ATK+6,從墓地抽最多(墓地張數÷15)張盾卡(尾數進位)",
        "fx": {
          "atk": 6,
          "draw": 1
        }
      },
      {
        "id": "epsilon_sk3",
        "name": "次元侵奪",
        "phase": "atk",
        "ranges": [
          "long"
        ],
        "req": {
          "gun": 1
        },
        "reqLabel": "遠・槍1↑",
        "desc": "ATK+墓地裡數值4以上的卡片張數×4",
        "fx": {
          "atk": 4
        }
      }
    ]
  },
  {
    "id": "paulette",
    "officialNo": "67",
    "name": "波蕾特",
    "enName": "PAULETTE",
    "title": "導正世界扭曲的集團，卡爾杜斯的一",
    "level": "L5",
    "maxHp": 10,
    "atk": 10,
    "def": 6,
    "accent": "#6cc4ff",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc67_05.swf",
    "officialStand": "./assets/official/stand/standchara67.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara67_skl00.swf",
      "./assets/official/cutin/cutinchara67_skl01.swf",
      "./assets/official/cutin/cutinchara67_skl02.swf",
      "./assets/official/cutin/cutinchara67_skl03.swf"
    ],
    "quote": "「導正世界扭曲的集團，卡爾杜斯的一員。為了唯一的心願四處奔走。」",
    "skills": [
      {
        "id": "paulette_sk0",
        "name": "撩亂射擊",
        "phase": "atk",
        "ranges": [
          "close"
        ],
        "req": {
          "sword": 5,
          "gun": 1,
          "move": 1
        },
        "reqLabel": "近・劍5↑ 槍1↑ 移1↑",
        "desc": "ATK+劍卡數值，本次戰鬥對對手造成的傷害增加0～3，並往後方移動一格",
        "fx": {
          "atk": 4
        }
      },
      {
        "id": "paulette_sk1",
        "name": "紫色狂躁",
        "phase": "atk",
        "ranges": [
          "mid",
          "long"
        ],
        "req": {
          "gun": 4,
          "shield": 2
        },
        "reqLabel": "中遠・槍4↑ 盾2↑",
        "desc": "本次戰鬥對對手造成的傷害增加-1～5, 「操想」時，傷害再+4",
        "fx": {
          "atk": 3
        }
      },
      {
        "id": "paulette_sk2",
        "name": "亂彈掃射",
        "phase": "atk",
        "ranges": [
          "mid"
        ],
        "req": {
          "gun": 5
        },
        "reqLabel": "中・槍5↑",
        "desc": "對對戰隊伍中隨機一人造成1點直接傷害，此效果隨機發動 (1～槍數值)次，被擊中的對手將被「斷絕」（4回合）",
        "fx": {
          "atk": 3,
          "direct": 2
        }
      },
      {
        "id": "paulette_sk3",
        "name": "痴狂亂步",
        "phase": "def",
        "ranges": [
          "mid",
          "long"
        ],
        "req": {
          "shield": 2
        },
        "reqLabel": "中遠防・盾2↑",
        "desc": "受到的傷害值隨機減少(2～盾數值)， 「操想」時，傷害再-3，並往前方移動１格",
        "fx": {
          "def": 4
        }
      }
    ]
  },
  {
    "id": "juhani",
    "officialNo": "68",
    "name": "尤哈尼",
    "enName": "JUHANI",
    "title": "負責執行密令的協定審問官《審判者",
    "level": "L5",
    "maxHp": 10,
    "atk": 8,
    "def": 8,
    "accent": "#d46cff",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc68_05.swf",
    "officialStand": "./assets/official/stand/standchara68.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara68_skl00.swf",
      "./assets/official/cutin/cutinchara68_skl01.swf",
      "./assets/official/cutin/cutinchara68_skl02.swf",
      "./assets/official/cutin/cutinchara68_skl03.swf"
    ],
    "quote": "「負責執行密令的協定審問官《審判者》。尋求可以改革世界的力量。」",
    "skills": [
      {
        "id": "juhani_sk0",
        "name": "滯留光波",
        "phase": "def",
        "ranges": [
          "close",
          "mid"
        ],
        "req": {
          "special": 2
        },
        "reqLabel": "近中防・特2↑",
        "desc": "DEF+7, 在本回合內，讓對手的技能移動無效",
        "fx": {
          "def": 7,
          "enemyStatus": [
            "seal",
            2
          ]
        }
      },
      {
        "id": "juhani_sk1",
        "name": "拒絕餘光",
        "phase": "def",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "shield": 2,
          "gun": 2,
          "sword": 2
        },
        "reqLabel": "全防・盾2↑ 槍2↑ 劍2↑",
        "desc": "等同於盾數値～盾數値+3的傷害無效化，並將無效化的傷害反射到對手身上",
        "fx": {
          "def": 4,
          "enemyStatus": [
            "seal",
            2
          ]
        }
      },
      {
        "id": "juhani_sk2",
        "name": "燦爛光刃",
        "phase": "atk",
        "ranges": [
          "close",
          "mid"
        ],
        "req": {
          "sword": 5,
          "special": 1
        },
        "reqLabel": "近中・劍5↑ 特1↑",
        "desc": "ATK+7, 讓對手「MOV-2」(3回合)",
        "fx": {
          "atk": 7
        }
      },
      {
        "id": "juhani_sk3",
        "name": "夕輝守護者",
        "phase": "def",
        "ranges": [
          "mid",
          "long"
        ],
        "req": {
          "sword": 3,
          "special": 5
        },
        "reqLabel": "中遠防・劍3↑ 特5↑",
        "desc": "將特殊數值以下的直接傷害反射到對手身上",
        "fx": {
          "def": 4,
          "thorn": 2
        }
      }
    ]
  },
  {
    "id": "noella",
    "officialNo": "69",
    "name": "諾艾菈",
    "enName": "NOELLA",
    "title": "出現在各個時代的遺跡獵人，獨自在",
    "level": "L5",
    "maxHp": 10,
    "atk": 8,
    "def": 8,
    "accent": "#e6526f",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc69_05.swf",
    "officialStand": "./assets/official/stand/standchara69.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara69_skl00.swf",
      "./assets/official/cutin/cutinchara69_skl01.swf",
      "./assets/official/cutin/cutinchara69_skl02.swf",
      "./assets/official/cutin/cutinchara69_skl03.swf"
    ],
    "quote": "「出現在各個時代的遺跡獵人，獨自在追求失去的文明。」",
    "skills": [
      {
        "id": "noella_sk0",
        "name": "隼鷹標槍",
        "phase": "atk",
        "ranges": [
          "mid",
          "long"
        ],
        "req": {
          "gun": 4
        },
        "reqLabel": "中遠・槍4↑",
        "desc": "ATK+8,攻擊成功時, 給予對戰對手「自壞」(5回合)",
        "fx": {
          "atk": 8,
          "enemyStatus": [
            "burn",
            2
          ]
        }
      },
      {
        "id": "noella_sk1",
        "name": "鮮血吸收",
        "phase": "def",
        "ranges": [
          "close",
          "long"
        ],
        "req": {
          "shield": 2
        },
        "reqLabel": "近遠防・盾2↑",
        "desc": "自己以外的隊伍成員，回復與這次戰鬥受到之傷害等值的HP",
        "fx": {
          "def": 4,
          "heal": 1
        }
      },
      {
        "id": "noella_sk2",
        "name": "強襲彗星",
        "phase": "atk",
        "ranges": [
          "long"
        ],
        "req": {
          "gun": 3
        },
        "reqLabel": "遠・槍3↑",
        "desc": "ATK+5，這次戰鬥中對手死亡的話，將對戰對手的手牌上限減少1張",
        "fx": {
          "atk": 5
        }
      },
      {
        "id": "noella_sk3",
        "name": "衝擊療法",
        "phase": "def",
        "ranges": [
          "close",
          "mid"
        ],
        "req": {
          "gun": 2,
          "shield": 1,
          "special": 2
        },
        "reqLabel": "近中防・槍2↑ 盾1↑ 特2↑",
        "desc": "自己以外的隊伍成員HP回復3，自己死亡，手牌上限增加1",
        "fx": {
          "def": 4,
          "heal": 3
        }
      }
    ]
  },
  {
    "id": "raul",
    "officialNo": "70",
    "name": "勞爾",
    "enName": "RAUL",
    "title": "所屬革命軍的士兵",
    "level": "L5",
    "maxHp": 11,
    "atk": 9,
    "def": 7,
    "accent": "#7de2b8",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc70_05.swf",
    "officialStand": "./assets/official/stand/standchara70.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara70_skl00.swf",
      "./assets/official/cutin/cutinchara70_skl01.swf",
      "./assets/official/cutin/cutinchara70_skl02.swf",
      "./assets/official/cutin/cutinchara70_skl03.swf"
    ],
    "quote": "「所屬革命軍的士兵。祈望和平，專注於戰爭之中。」",
    "skills": [
      {
        "id": "raul_sk0",
        "name": "地雷",
        "phase": "move",
        "ranges": [
          "close",
          "long"
        ],
        "req": {
          "special": 1,
          "gun": 1,
          "sword": 1
        },
        "reqLabel": "移(近遠)・特1↑ 槍1↑ 劍1↑",
        "desc": "在中距離設置陷阱(1回合)，發動時，對對手造成2點直接傷害，並隨機移動到遠距離或近距離後，丟棄自己1張手…",
        "fx": {
          "mov": 2,
          "forceInit": true,
          "direct": 2
        }
      },
      {
        "id": "raul_sk1",
        "name": "陷阱追擊",
        "phase": "atk",
        "ranges": [
          "close"
        ],
        "req": {
          "sword": 4
        },
        "reqLabel": "近・劍4↑",
        "desc": "ATK+5，破壞對手與傷害等量的手牌。與地雷連動時，對對手造成2點直接傷害以及「DEF-5」(2回合)",
        "fx": {
          "atk": 5,
          "direct": 2,
          "enemyDef": -3,
          "enemyStatus": [
            "defDown",
            2
          ]
        }
      },
      {
        "id": "raul_sk2",
        "name": "恐慌榴彈",
        "phase": "atk",
        "ranges": [
          "long"
        ],
        "req": {
          "gun": 3,
          "move": 1
        },
        "reqLabel": "遠・槍3↑ 移1↑",
        "desc": "ATK+7，攻撃成功時，對戰對手「中毒」(3回合)。與地雷連動時，對對手造成3點直接傷害並且「ATK-7…",
        "fx": {
          "atk": 7,
          "direct": 2,
          "enemyStatus": [
            "poison",
            2
          ]
        }
      },
      {
        "id": "raul_sk3",
        "name": "槍彈反擊",
        "phase": "def",
        "ranges": [
          "close",
          "long"
        ],
        "req": {
          "shield": 4
        },
        "reqLabel": "近遠防・盾4↑",
        "desc": "DEF+7，防禦成功時，對「中毒」狀態的全部對手成員造成3點直接傷害",
        "fx": {
          "def": 7,
          "thorn": 2,
          "enemyStatus": [
            "poison",
            2
          ]
        }
      }
    ]
  },
  {
    "id": "jamie",
    "officialNo": "71",
    "name": "潔米",
    "enName": "JAMIE",
    "title": "想找出人類可能性的工程師，把自己",
    "level": "L5",
    "maxHp": 12,
    "atk": 8,
    "def": 8,
    "accent": "#f6ca65",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc71_05.swf",
    "officialStand": "./assets/official/stand/standchara71.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara71_skl00.swf",
      "./assets/official/cutin/cutinchara71_skl01.swf",
      "./assets/official/cutin/cutinchara71_skl02.swf",
      "./assets/official/cutin/cutinchara71_skl03.swf"
    ],
    "quote": "「想找出人類可能性的工程師，把自己當作實驗體並將研究結果寫在手記中。」",
    "skills": [
      {
        "id": "jamie_sk0",
        "name": "特洛伊擴散",
        "phase": "move",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "special": 1
        },
        "reqLabel": "移・特1↑",
        "desc": "發動時，在牌組上前7張內隨機放入1張病毒卡",
        "fx": {
          "mov": 2
        }
      },
      {
        "id": "jamie_sk1",
        "name": "特洛伊防壁",
        "phase": "def",
        "ranges": [
          "mid",
          "long"
        ],
        "req": {
          "shield": 3
        },
        "reqLabel": "中遠防・盾3↑",
        "desc": "DEF+5,並且再加上所持病毒卡張數x6的防禦力。丟棄1張病毒卡",
        "fx": {
          "def": 5
        }
      },
      {
        "id": "jamie_sk2",
        "name": "瑪基斯托",
        "phase": "atk",
        "ranges": [
          "mid",
          "long"
        ],
        "req": {
          "gun": 3
        },
        "reqLabel": "中遠・槍3↑",
        "desc": "ATK+6,並且再加上所持病毒卡張數x2的追加傷害。丟棄1張病毒卡",
        "fx": {
          "atk": 6
        }
      },
      {
        "id": "jamie_sk3",
        "name": "海普利斯",
        "phase": "atk",
        "ranges": [
          "mid",
          "long"
        ],
        "req": {
          "sword": 3
        },
        "reqLabel": "中遠・劍3↑",
        "desc": "將對手跟自己手牌中的所有病毒卡數量變成3倍(MAX15枚)",
        "fx": {
          "atk": 3
        }
      }
    ]
  },
  {
    "id": "servaas",
    "officialNo": "72",
    "name": "瑟法斯",
    "enName": "SERVAAS",
    "title": "尹貝羅達王國的軍人，關注著腐敗國",
    "level": "L5",
    "maxHp": 11,
    "atk": 9,
    "def": 8,
    "accent": "#94a6ff",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc72_05.swf",
    "officialStand": "./assets/official/stand/standchara72.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara72_skl00.swf",
      "./assets/official/cutin/cutinchara72_skl01.swf",
      "./assets/official/cutin/cutinchara72_skl02.swf",
      "./assets/official/cutin/cutinchara72_skl03.swf"
    ],
    "quote": "「尹貝羅達王國的軍人，關注著腐敗國家的革新。」",
    "skills": [
      {
        "id": "servaas_sk0",
        "name": "飄揚的劍舞",
        "phase": "move",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "shield": 1
        },
        "reqLabel": "移・盾1↑",
        "desc": "將自身跟對手的移動力互換",
        "fx": {
          "mov": 2
        }
      },
      {
        "id": "servaas_sk1",
        "name": "勇猛的儀式",
        "phase": "atk",
        "ranges": [
          "close",
          "mid"
        ],
        "req": {
          "sword": 4
        },
        "reqLabel": "近中・劍4↑",
        "desc": "ATK+5 + 手牌張數差×2",
        "fx": {
          "atk": 5
        }
      },
      {
        "id": "servaas_sk2",
        "name": "獵豹之劍",
        "phase": "atk",
        "ranges": [
          "close"
        ],
        "req": {
          "sword": 3,
          "special": 2
        },
        "reqLabel": "近・劍3↑ 特2↑",
        "desc": "ATK+出牌張數，出牌張數比對手多2張以上時，丟2次骰子",
        "fx": {
          "atk": 5
        }
      },
      {
        "id": "servaas_sk3",
        "name": "試探的一步",
        "phase": "def",
        "ranges": [
          "close",
          "mid"
        ],
        "req": {
          "gun": 3,
          "shield": 1
        },
        "reqLabel": "近中防・槍3↑ 盾1↑",
        "desc": "DEF+7, 將自己的3張手牌送給對手",
        "fx": {
          "def": 7
        }
      }
    ]
  },
  {
    "id": "veronica",
    "officialNo": "73",
    "name": "維若妮卡",
    "enName": "VERONICA",
    "title": "導正世界扭曲的集團，卡爾杜斯的一",
    "level": "L5",
    "maxHp": 10,
    "atk": 6,
    "def": 7,
    "accent": "#58a6ff",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc73_05.swf",
    "officialStand": "./assets/official/stand/standchara73.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara73_skl00.swf",
      "./assets/official/cutin/cutinchara73_skl01.swf",
      "./assets/official/cutin/cutinchara73_skl02.swf",
      "./assets/official/cutin/cutinchara73_skl03.swf"
    ],
    "quote": "「導正世界扭曲的集團，卡爾杜斯的一員。過去被留在地上的工程師後裔。」",
    "skills": [
      {
        "id": "veronica_sk0",
        "name": "劇毒人偶",
        "phase": "atk",
        "ranges": [
          "mid",
          "long"
        ],
        "req": {
          "gun": 4
        },
        "reqLabel": "中遠・槍4↑",
        "desc": "ATK+3, 布偶+1<MAX:3>, 攻擊成功時，對戰對手「中毒」(3回合)",
        "fx": {
          "atk": 4,
          "enemyStatus": [
            "poison",
            2
          ]
        }
      },
      {
        "id": "veronica_sk1",
        "name": "危險人偶",
        "phase": "atk",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "sword": 5
        },
        "reqLabel": "全・劍5↑",
        "desc": "ATK+布偶×2, 布偶在2以上的時候、對戰對手「咒縛」(3回合), 「操想」時、補正倍率3",
        "fx": {
          "atk": 4,
          "enemyStatus": [
            "seal",
            2
          ]
        }
      },
      {
        "id": "veronica_sk2",
        "name": "人偶幻視",
        "phase": "def",
        "ranges": [
          "close",
          "mid"
        ],
        "req": {
          "shield": 3,
          "special": 2
        },
        "reqLabel": "近中防・盾3↑ 特2↑",
        "desc": "DEF+3+布偶×3, 布偶3的時候、HP+3、布偶=0、對戰對手變成「傀儡」狀態(3回合), 使用技能…",
        "fx": {
          "def": 4,
          "heal": 3
        }
      },
      {
        "id": "veronica_sk3",
        "name": "人偶廢棄",
        "phase": "atk",
        "ranges": [
          "long"
        ],
        "req": {
          "special": 4
        },
        "reqLabel": "遠・特4↑",
        "desc": "布偶數x2的傷害, 依布偶數「DEF-6」「ATK-6」「MOV-2」(5回合）, 布偶=0, 「操想」…",
        "fx": {
          "atk": 5,
          "enemyDef": -3,
          "enemyStatus": [
            "defDown",
            2
          ]
        }
      }
    ]
  },
  {
    "id": "ricardo",
    "officialNo": "74",
    "name": "里卡多",
    "enName": "RICARDO",
    "title": "羅占布爾克的犯罪組織「Serpi",
    "level": "L5",
    "maxHp": 12,
    "atk": 9,
    "def": 7,
    "accent": "#e85d75",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc74_05.swf",
    "officialStand": "./assets/official/stand/standchara74.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara74_skl00.swf",
      "./assets/official/cutin/cutinchara74_skl01.swf",
      "./assets/official/cutin/cutinchara74_skl02.swf",
      "./assets/official/cutin/cutinchara74_skl03.swf"
    ],
    "quote": "「羅占布爾克的犯罪組織「Serpiente」的接班人。」",
    "skills": [
      {
        "id": "ricardo_sk0",
        "name": "威勢",
        "phase": "def",
        "ranges": [
          "close",
          "mid"
        ],
        "req": {
          "shield": 3
        },
        "reqLabel": "近中防・盾3↑",
        "desc": "DEF+5，手牌中3以下的劍行動卡數值增加1",
        "fx": {
          "def": 5
        }
      },
      {
        "id": "ricardo_sk1",
        "name": "痛打",
        "phase": "atk",
        "ranges": [
          "close",
          "mid"
        ],
        "req": {
          "sword": 3
        },
        "reqLabel": "近中・劍3↑",
        "desc": "ATK+3，將手牌中4~5的劍行動卡數值變更為6",
        "fx": {
          "atk": 4
        }
      },
      {
        "id": "ricardo_sk2",
        "name": "如意",
        "phase": "atk",
        "ranges": [
          "close"
        ],
        "req": {
          "sword": 5
        },
        "reqLabel": "近・劍5↑",
        "desc": "ATK+6，將手牌中的劍6行動卡變成劍9，攻擊成功時，對手的手牌數值全部減1",
        "fx": {
          "atk": 6
        }
      },
      {
        "id": "ricardo_sk3",
        "name": "脅嚇",
        "phase": "atk",
        "ranges": [
          "close",
          "long"
        ],
        "req": {
          "sword": 5
        },
        "reqLabel": "近遠・劍5↑",
        "desc": "擊暈對手，遠距離時ATK+19，近距離時，對對手造成8點傷害",
        "fx": {
          "atk": 9
        }
      }
    ]
  },
  {
    "id": "marinella",
    "officialNo": "75",
    "name": "瑪麗妮菈",
    "enName": "MARINELLA",
    "title": "薄暮時代擔任政務的工程師，為了復",
    "level": "L5",
    "maxHp": 10,
    "atk": 8,
    "def": 8,
    "accent": "#b983ff",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc75_05.swf",
    "officialStand": "./assets/official/stand/standchara75.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara75_skl00.swf",
      "./assets/official/cutin/cutinchara75_skl01.swf",
      "./assets/official/cutin/cutinchara75_skl02.swf",
      "./assets/official/cutin/cutinchara75_skl03.swf"
    ],
    "quote": "「薄暮時代擔任政務的工程師，為了復興世界而奔走。」",
    "skills": [
      {
        "id": "marinella_sk0",
        "name": "閃光封鎖",
        "phase": "move",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "sword": 2
        },
        "reqLabel": "移・劍2↑",
        "desc": "在這個回合中，雙方手牌都不會被破壞或奪取",
        "fx": {
          "mov": 2,
          "draw": 1
        }
      },
      {
        "id": "marinella_sk1",
        "name": "警棒防禦",
        "phase": "def",
        "ranges": [
          "mid",
          "long"
        ],
        "req": {
          "shield": 3,
          "move": 1
        },
        "reqLabel": "中遠防・盾3↑ 移1↑",
        "desc": "DEF+現在距離×3, 封鎖對手手牌與防禦超過數值等量的卡片",
        "fx": {
          "def": 4
        }
      },
      {
        "id": "marinella_sk2",
        "name": "快速射擊",
        "phase": "atk",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "gun": 4
        },
        "reqLabel": "全・槍4↑",
        "desc": "ATK+4+現在距離×2",
        "fx": {
          "atk": 4
        }
      },
      {
        "id": "marinella_sk3",
        "name": "暈擊振動波",
        "phase": "def",
        "ranges": [
          "close",
          "mid"
        ],
        "req": {
          "shield": 3,
          "special": 1
        },
        "reqLabel": "近中防・盾3↑ 特1↑",
        "desc": "DEF+對手出牌張數×3,將對手出的牌中，數值最小的兩張卡片退回手牌並封鎖",
        "fx": {
          "def": 4
        }
      }
    ]
  },
  {
    "id": "mogan",
    "officialNo": "76",
    "name": "摩根",
    "enName": "MOGAN",
    "title": "盜賊團Blood of Demo",
    "level": "L5",
    "maxHp": 10,
    "atk": 7,
    "def": 8,
    "accent": "#4fd1a5",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc76_05.swf",
    "officialStand": "./assets/official/stand/standchara76.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara76_skl00.swf",
      "./assets/official/cutin/cutinchara76_skl01.swf",
      "./assets/official/cutin/cutinchara76_skl02.swf",
      "./assets/official/cutin/cutinchara76_skl03.swf"
    ],
    "quote": "「盜賊團Blood of Demon的首領，將獲得的力量盡情使用在壞事上。」",
    "skills": [
      {
        "id": "mogan_sk0",
        "name": "感覺共有",
        "phase": "atk",
        "ranges": [
          "close",
          "long"
        ],
        "req": {
          "sword": 2,
          "special": 1
        },
        "reqLabel": "近遠・劍2↑ 特1↑",
        "desc": "在這個回合中，自己受到與對戰對手相同的回復及自傷效果，在近距離的時候ATK+7",
        "fx": {
          "atk": 7,
          "heal": 2
        }
      },
      {
        "id": "mogan_sk1",
        "name": "銳化篡奪",
        "phase": "def",
        "ranges": [
          "mid",
          "long"
        ],
        "req": {
          "shield": 3,
          "move": 1
        },
        "reqLabel": "中遠防・盾3↑ 移1↑",
        "desc": "DEF+4, 下個回合搶到先攻的時候，抽4張牌",
        "fx": {
          "def": 4,
          "draw": 2
        }
      },
      {
        "id": "mogan_sk2",
        "name": "攻勢轉化",
        "phase": "atk",
        "ranges": [
          "mid",
          "long"
        ],
        "req": {
          "gun": 3,
          "special": 1
        },
        "reqLabel": "中遠・槍3↑ 特1↑",
        "desc": "下回合的移動階段結束時，自己所使用的角色得到ATK+5(1回合)，對手所使用的角色得到DEF-5(1回合)",
        "fx": {
          "atk": 5,
          "enemyDef": -3,
          "enemyStatus": [
            "defDown",
            2
          ]
        }
      },
      {
        "id": "mogan_sk3",
        "name": "禍害轉移",
        "phase": "def",
        "ranges": [
          "mid",
          "long"
        ],
        "req": {
          "shield": 3,
          "special": 1
        },
        "reqLabel": "中遠防・盾3↑ 特1↑",
        "desc": "對自己隊伍中其他成員造成的傷害，轉移到自己隊伍中HP最低的角色身上",
        "fx": {
          "def": 5
        }
      }
    ]
  },
  {
    "id": "judith",
    "officialNo": "77",
    "name": "茱蒂絲",
    "enName": "JUDITH",
    "title": "盜賊團Blood of Demo",
    "level": "L5",
    "maxHp": 10,
    "atk": 8,
    "def": 7,
    "accent": "#f0b44c",
    "portrait": "./assets/portraits/albert.jpg",
    "officialCard": "./assets/official/chara/cc77_05.swf",
    "officialStand": "./assets/official/stand/standchara77.swf",
    "officialCutins": [
      "./assets/official/cutin/cutinchara77_skl00.swf",
      "./assets/official/cutin/cutinchara77_skl01.swf",
      "./assets/official/cutin/cutinchara77_skl02.swf",
      "./assets/official/cutin/cutinchara77_skl03.swf"
    ],
    "quote": "「盜賊團Blood of Demon的一員，周圍都害怕身為掠奪者的她。」",
    "skills": [
      {
        "id": "judith_sk0",
        "name": "牲祭納一",
        "phase": "def",
        "ranges": [
          "close",
          "mid"
        ],
        "req": {
          "shield": 2
        },
        "reqLabel": "近中防・盾2↑",
        "desc": "DEF+5， 防禦失敗時，手牌中每有一張數值2以下的卡片將減少1點傷害值<MAX：2>，同時將符合條件的…",
        "fx": {
          "def": 5
        }
      },
      {
        "id": "judith_sk1",
        "name": "多向集三",
        "phase": "atk",
        "ranges": [
          "close",
          "mid",
          "long"
        ],
        "req": {
          "special": 2
        },
        "reqLabel": "全・特2↑",
        "desc": "當使用數值2以下同數值同種類的卡片3張時，發動特殊效果",
        "fx": {
          "atk": 3
        }
      },
      {
        "id": "judith_sk2",
        "name": "嚴追獵四",
        "phase": "move",
        "ranges": [
          "close",
          "mid"
        ],
        "req": {
          "gun": 2,
          "move": 1
        },
        "reqLabel": "移(近中)・槍2↑ 移1↑",
        "desc": "從公牌取得4張數值2以下的卡片",
        "fx": {
          "mov": 4,
          "draw": 2
        }
      },
      {
        "id": "judith_sk3",
        "name": "高速迴旋",
        "phase": "atk",
        "ranges": [
          "long"
        ],
        "req": {
          "sword": 1,
          "gun": 1,
          "special": 1,
          "shield": 1
        },
        "reqLabel": "遠・劍1↑ 槍1↑ 特1↑ 盾1↑",
        "desc": "ATK+6,隨機上下逆轉自己所出的牌。造成的傷害變成2倍",
        "fx": {
          "atk": 6
        }
      }
    ]
  }
];

export const EXTRA_CARD_LEVELS = {
  "abel": {
    "L1": "cc04_01.swf",
    "L2": "cc04_02.swf",
    "L3": "cc04_03.swf",
    "L4": "cc04_04.swf",
    "L5": "cc04_05.swf",
    "R1": "cc04_a.swf",
    "R2": "cc04_b.swf",
    "R3": "cc04_c.swf",
    "R4": "cc04_d.swf",
    "R5": "cc04_e.swf",
    "N1": "cc04n_01.swf"
  },
  "leon": {
    "L1": "cc05_01.swf",
    "L2": "cc05_02.swf",
    "L3": "cc05_03.swf",
    "L4": "cc05_04.swf",
    "L5": "cc05_05.swf",
    "R1": "cc05_a.swf",
    "R2": "cc05_b.swf",
    "R3": "cc05_c.swf",
    "R4": "cc05_d.swf",
    "R5": "cc05_e.swf",
    "N1": "cc05n_01.swf"
  },
  "ayn": {
    "L1": "cc12_01.swf",
    "L2": "cc12_02.swf",
    "L3": "cc12_03.swf",
    "L4": "cc12_04.swf",
    "L5": "cc12_05.swf",
    "R1": "cc12_a.swf",
    "R2": "cc12_b.swf",
    "R3": "cc12_c.swf",
    "R4": "cc12_d.swf",
    "R5": "cc12_e.swf",
    "N1": "cc12n_01.swf"
  },
  "bernhard": {
    "L1": "cc13_01.swf",
    "L2": "cc13_02.swf",
    "L3": "cc13_03.swf",
    "L4": "cc13_04.swf",
    "L5": "cc13_05.swf",
    "R1": "cc13_a.swf",
    "R2": "cc13_b.swf",
    "R3": "cc13_c.swf",
    "R4": "cc13_d.swf",
    "R5": "cc13_e.swf",
    "N1": "cc13n_01.swf"
  },
  "sprout": {
    "L1": "cc17_01.swf",
    "L2": "cc17_02.swf",
    "L3": "cc17_03.swf",
    "L4": "cc17_04.swf",
    "L5": "cc17_05.swf",
    "R1": "cc17_a.swf",
    "R2": "cc17_b.swf",
    "R3": "cc17_c.swf",
    "R4": "cc17_d.swf",
    "R5": "cc17_e.swf",
    "N1": "cc17n_01.swf"
  },
  "melen": {
    "L1": "cc21_01.swf",
    "L2": "cc21_02.swf",
    "L3": "cc21_03.swf",
    "L4": "cc21_04.swf",
    "L5": "cc21_05.swf",
    "R1": "cc21_a.swf",
    "R2": "cc21_b.swf",
    "R3": "cc21_c.swf",
    "R4": "cc21_d.swf",
    "R5": "cc21_e.swf"
  },
  "salgado": {
    "L1": "cc22_01.swf",
    "L2": "cc22_02.swf",
    "L3": "cc22_03.swf",
    "L4": "cc22_04.swf",
    "L5": "cc22_05.swf",
    "R1": "cc22_a.swf",
    "R2": "cc22_b.swf",
    "R3": "cc22_c.swf",
    "R4": "cc22_d.swf",
    "R5": "cc22_e.swf",
    "N1": "cc22n_01.swf"
  },
  "redgrave": {
    "L1": "cc23_01.swf",
    "L2": "cc23_02.swf",
    "L3": "cc23_03.swf",
    "L4": "cc23_04.swf",
    "L5": "cc23_05.swf",
    "R1": "cc23_a.swf",
    "R2": "cc23_b.swf",
    "R3": "cc23_c.swf",
    "R4": "cc23_d.swf"
  },
  "riesz": {
    "L1": "cc24_01.swf",
    "L2": "cc24_02.swf",
    "L3": "cc24_03.swf",
    "L4": "cc24_04.swf",
    "L5": "cc24_05.swf",
    "R1": "cc24_a.swf",
    "R2": "cc24_b.swf",
    "R3": "cc24_c.swf",
    "R4": "cc24_d.swf",
    "R5": "cc24_e.swf",
    "N1": "cc24n_01.swf"
  },
  "florence": {
    "L1": "cc27_01.swf",
    "L2": "cc27_02.swf",
    "L3": "cc27_03.swf",
    "L4": "cc27_04.swf",
    "L5": "cc27_05.swf",
    "R1": "cc27_a.swf",
    "R2": "cc27_b.swf",
    "R3": "cc27_c.swf",
    "R4": "cc27_d.swf",
    "R5": "cc27_e.swf",
    "N1": "cc27n_01.swf"
  },
  "asura": {
    "L1": "cc29_01.swf",
    "L2": "cc29_02.swf",
    "L3": "cc29_03.swf",
    "L4": "cc29_04.swf",
    "L5": "cc29_05.swf",
    "R1": "cc29_a.swf",
    "R2": "cc29_b.swf",
    "R3": "cc29_c.swf",
    "R4": "cc29_d.swf",
    "R5": "cc29_e.swf"
  },
  "marseus": {
    "L1": "cc31_01.swf",
    "L2": "cc31_02.swf",
    "L3": "cc31_03.swf",
    "L4": "cc31_04.swf",
    "L5": "cc31_05.swf",
    "R1": "cc31_a.swf",
    "R2": "cc31_b.swf",
    "R3": "cc31_c.swf",
    "R4": "cc31_d.swf",
    "R5": "cc31_e.swf"
  },
  "rood": {
    "L1": "cc32_01.swf",
    "L2": "cc32_02.swf",
    "L3": "cc32_03.swf",
    "L4": "cc32_04.swf",
    "L5": "cc32_05.swf",
    "R1": "cc32_a.swf",
    "R2": "cc32_b.swf",
    "R3": "cc32_c.swf",
    "R4": "cc32_d.swf"
  },
  "luka": {
    "L1": "cc33_01.swf",
    "L2": "cc33_02.swf",
    "L3": "cc33_03.swf",
    "L4": "cc33_04.swf",
    "L5": "cc33_05.swf",
    "R1": "cc33_a.swf",
    "R2": "cc33_b.swf",
    "R3": "cc33_c.swf",
    "R4": "cc33_d.swf"
  },
  "voland": {
    "L1": "cc35_01.swf",
    "L2": "cc35_02.swf",
    "L3": "cc35_03.swf",
    "L4": "cc35_04.swf",
    "L5": "cc35_05.swf",
    "R1": "cc35_a.swf",
    "R2": "cc35_b.swf",
    "R3": "cc35_c.swf",
    "R4": "cc35_d.swf"
  },
  "cc": {
    "L1": "cc36_01.swf",
    "L2": "cc36_02.swf",
    "L3": "cc36_03.swf",
    "L4": "cc36_04.swf",
    "L5": "cc36_05.swf",
    "R1": "cc36_a.swf",
    "R2": "cc36_b.swf",
    "R3": "cc36_c.swf",
    "R4": "cc36_d.swf",
    "R5": "cc36_e.swf"
  },
  "cobb": {
    "L1": "cc37_01.swf",
    "L2": "cc37_02.swf",
    "L3": "cc37_03.swf",
    "L4": "cc37_04.swf",
    "L5": "cc37_05.swf",
    "R1": "cc37_a.swf",
    "R2": "cc37_b.swf",
    "R3": "cc37_c.swf",
    "R4": "cc37_d.swf"
  },
  "evelyn": {
    "L1": "cc38_01.swf",
    "L2": "cc38_02.swf",
    "L3": "cc38_03.swf",
    "L4": "cc38_04.swf",
    "L5": "cc38_05.swf",
    "R1": "cc38_a.swf",
    "R2": "cc38_b.swf",
    "R3": "cc38_c.swf",
    "R4": "cc38_d.swf"
  },
  "blau": {
    "L1": "cc39_01.swf",
    "L2": "cc39_02.swf",
    "L3": "cc39_03.swf",
    "L4": "cc39_04.swf",
    "L5": "cc39_05.swf",
    "R1": "cc39_a.swf",
    "R2": "cc39_b.swf",
    "R3": "cc39_c.swf",
    "R4": "cc39_d.swf"
  },
  "karenberg": {
    "L1": "cc40_01.swf",
    "L2": "cc40_02.swf",
    "L3": "cc40_03.swf",
    "L4": "cc40_04.swf",
    "L5": "cc40_05.swf",
    "R1": "cc40_a.swf",
    "R2": "cc40_b.swf",
    "R3": "cc40_c.swf",
    "R4": "cc40_d.swf"
  },
  "nenem": {
    "L1": "cc41_01.swf",
    "L2": "cc41_02.swf",
    "L3": "cc41_03.swf",
    "L4": "cc41_04.swf",
    "L5": "cc41_05.swf",
    "R1": "cc41_a.swf",
    "R2": "cc41_b.swf",
    "R3": "cc41_c.swf",
    "R4": "cc41_d.swf"
  },
  "konrad": {
    "L1": "cc42_01.swf",
    "L2": "cc42_02.swf",
    "L3": "cc42_03.swf",
    "L4": "cc42_04.swf",
    "L5": "cc42_05.swf",
    "R1": "cc42_a.swf",
    "R2": "cc42_b.swf",
    "R3": "cc42_c.swf"
  },
  "birgit": {
    "L1": "cc43_01.swf",
    "L2": "cc43_02.swf",
    "L3": "cc43_03.swf",
    "L4": "cc43_04.swf",
    "L5": "cc43_05.swf",
    "R1": "cc43_a.swf",
    "R2": "cc43_b.swf",
    "R3": "cc43_c.swf"
  },
  "kuhn": {
    "L1": "cc44_01.swf",
    "L2": "cc44_02.swf",
    "L3": "cc44_03.swf",
    "L4": "cc44_04.swf",
    "L5": "cc44_05.swf",
    "R1": "cc44_a.swf",
    "R2": "cc44_b.swf",
    "R3": "cc44_c.swf"
  },
  "shalott": {
    "L1": "cc45_01.swf",
    "L2": "cc45_02.swf",
    "L3": "cc45_03.swf",
    "L4": "cc45_04.swf",
    "L5": "cc45_05.swf",
    "R1": "cc45_a.swf",
    "R2": "cc45_b.swf",
    "R3": "cc45_c.swf",
    "R4": "cc45_d.swf"
  },
  "tyrrell": {
    "L1": "cc46_01.swf",
    "L2": "cc46_02.swf",
    "L3": "cc46_03.swf",
    "L4": "cc46_04.swf",
    "L5": "cc46_05.swf",
    "R1": "cc46_a.swf",
    "R2": "cc46_b.swf",
    "R3": "cc46_c.swf",
    "R4": "cc46_d.swf"
  },
  "rudia": {
    "L1": "cc47_01.swf",
    "L2": "cc47_02.swf",
    "L3": "cc47_03.swf",
    "L4": "cc47_04.swf",
    "L5": "cc47_05.swf",
    "R1": "cc47_a.swf",
    "R2": "cc47_b.swf",
    "R3": "cc47_c.swf",
    "R4": "cc47_d.swf"
  },
  "wilhelm": {
    "L1": "cc48_01.swf",
    "L2": "cc48_02.swf",
    "L3": "cc48_03.swf",
    "L4": "cc48_04.swf",
    "L5": "cc48_05.swf",
    "R1": "cc48_a.swf",
    "R2": "cc48_b.swf",
    "R3": "cc48_c.swf",
    "R4": "cc48_d.swf"
  },
  "mary": {
    "L1": "cc49_01.swf",
    "L2": "cc49_02.swf",
    "L3": "cc49_03.swf",
    "L4": "cc49_04.swf",
    "L5": "cc49_05.swf",
    "R1": "cc49_a.swf",
    "R2": "cc49_b.swf",
    "R3": "cc49_c.swf"
  },
  "gustave": {
    "L1": "cc50_01.swf",
    "L2": "cc50_02.swf",
    "L3": "cc50_03.swf",
    "L4": "cc50_04.swf",
    "L5": "cc50_05.swf",
    "R1": "cc50_a.swf",
    "R2": "cc50_b.swf",
    "R3": "cc50_c.swf"
  },
  "eureka": {
    "L1": "cc51_01.swf",
    "L2": "cc51_02.swf",
    "L3": "cc51_03.swf",
    "L4": "cc51_04.swf",
    "L5": "cc51_05.swf",
    "R1": "cc51_a.swf",
    "R2": "cc51_b.swf",
    "R3": "cc51_c.swf"
  },
  "linnaeus": {
    "L1": "cc52_01.swf",
    "L2": "cc52_02.swf",
    "L3": "cc52_03.swf",
    "L4": "cc52_04.swf",
    "L5": "cc52_05.swf",
    "R1": "cc52_a.swf",
    "R2": "cc52_b.swf"
  },
  "nadine": {
    "L1": "cc53_01.swf",
    "L2": "cc53_02.swf",
    "L3": "cc53_03.swf",
    "L4": "cc53_04.swf",
    "L5": "cc53_05.swf",
    "R1": "cc53_a.swf",
    "R2": "cc53_b.swf"
  },
  "dino": {
    "L1": "cc54_01.swf",
    "L2": "cc54_02.swf",
    "L3": "cc54_03.swf",
    "L4": "cc54_04.swf",
    "L5": "cc54_05.swf",
    "R1": "cc54_a.swf",
    "R2": "cc54_b.swf"
  },
  "orang": {
    "L1": "cc55_01.swf",
    "L2": "cc55_02.swf",
    "L3": "cc55_03.swf",
    "L4": "cc55_04.swf",
    "L5": "cc55_05.swf"
  },
  "orang_b": {
    "L1": "cc56_01.swf",
    "L2": "cc56_02.swf",
    "L3": "cc56_03.swf",
    "L4": "cc56_04.swf",
    "L5": "cc56_05.swf"
  },
  "noichrome": {
    "L1": "cc57_01.swf",
    "L2": "cc57_02.swf",
    "L3": "cc57_03.swf",
    "L4": "cc57_04.swf",
    "L5": "cc57_05.swf",
    "R1": "cc57_a.swf",
    "R2": "cc57_b.swf"
  },
  "ideriha": {
    "L1": "cc58_01.swf",
    "L2": "cc58_02.swf",
    "L3": "cc58_03.swf",
    "L4": "cc58_04.swf",
    "L5": "cc58_05.swf",
    "R1": "cc58_a.swf",
    "R2": "cc58_b.swf"
  },
  "schillerlee": {
    "L1": "cc59_01.swf",
    "L2": "cc59_02.swf",
    "L3": "cc59_03.swf",
    "L4": "cc59_04.swf",
    "L5": "cc59_05.swf",
    "R1": "cc59_a.swf",
    "R2": "cc59_b.swf"
  },
  "clovis": {
    "L1": "cc60_01.swf",
    "L2": "cc60_02.swf",
    "L3": "cc60_03.swf",
    "L4": "cc60_04.swf",
    "L5": "cc60_05.swf",
    "R1": "cc60_a.swf",
    "R2": "cc60_b.swf"
  },
  "alicetaria": {
    "L1": "cc61_01.swf",
    "L2": "cc61_02.swf",
    "L3": "cc61_03.swf",
    "L4": "cc61_04.swf",
    "L5": "cc61_05.swf",
    "R1": "cc61_a.swf",
    "R2": "cc61_b.swf"
  },
  "hugo": {
    "L1": "cc62_01.swf",
    "L2": "cc62_02.swf",
    "L3": "cc62_03.swf",
    "L4": "cc62_04.swf",
    "L5": "cc62_05.swf",
    "R1": "cc62_a.swf",
    "R2": "cc62_b.swf"
  },
  "ariane": {
    "L1": "cc63_01.swf",
    "L2": "cc63_02.swf",
    "L3": "cc63_03.swf",
    "L4": "cc63_04.swf",
    "L5": "cc63_05.swf",
    "R1": "cc63_a.swf",
    "R2": "cc63_b.swf"
  },
  "gregor": {
    "L1": "cc64_01.swf",
    "L2": "cc64_02.swf",
    "L3": "cc64_03.swf",
    "L4": "cc64_04.swf",
    "L5": "cc64_05.swf",
    "R1": "cc64_a.swf",
    "R2": "cc64_b.swf"
  },
  "leta": {
    "L1": "cc65_01.swf",
    "L2": "cc65_02.swf",
    "L3": "cc65_03.swf",
    "L4": "cc65_04.swf",
    "L5": "cc65_05.swf",
    "R1": "cc65_a.swf",
    "R2": "cc65_b.swf"
  },
  "epsilon": {
    "L1": "cc66_01.swf",
    "L2": "cc66_02.swf",
    "L3": "cc66_03.swf",
    "L4": "cc66_04.swf",
    "L5": "cc66_05.swf",
    "R1": "cc66_a.swf"
  },
  "paulette": {
    "L1": "cc67_01.swf",
    "L2": "cc67_02.swf",
    "L3": "cc67_03.swf",
    "L4": "cc67_04.swf",
    "L5": "cc67_05.swf",
    "R1": "cc67_a.swf"
  },
  "juhani": {
    "L1": "cc68_01.swf",
    "L2": "cc68_02.swf",
    "L3": "cc68_03.swf",
    "L4": "cc68_04.swf",
    "L5": "cc68_05.swf",
    "R1": "cc68_a.swf"
  },
  "noella": {
    "L1": "cc69_01.swf",
    "L2": "cc69_02.swf",
    "L3": "cc69_03.swf",
    "L4": "cc69_04.swf",
    "L5": "cc69_05.swf",
    "R1": "cc69_a.swf"
  },
  "raul": {
    "L1": "cc70_01.swf",
    "L2": "cc70_02.swf",
    "L3": "cc70_03.swf",
    "L4": "cc70_04.swf",
    "L5": "cc70_05.swf",
    "R1": "cc70_a.swf"
  },
  "jamie": {
    "L1": "cc71_01.swf",
    "L2": "cc71_02.swf",
    "L3": "cc71_03.swf",
    "L4": "cc71_04.swf",
    "L5": "cc71_05.swf",
    "R1": "cc71_a.swf"
  },
  "servaas": {
    "L1": "cc72_01.swf",
    "L2": "cc72_02.swf",
    "L3": "cc72_03.swf",
    "L4": "cc72_04.swf",
    "L5": "cc72_05.swf",
    "R1": "cc72_a.swf"
  },
  "veronica": {
    "L1": "cc73_01.swf",
    "L2": "cc73_02.swf",
    "L3": "cc73_03.swf",
    "L4": "cc73_04.swf",
    "L5": "cc73_05.swf",
    "R1": "cc73_a.swf"
  },
  "ricardo": {
    "L1": "cc74_01.swf",
    "L2": "cc74_02.swf",
    "L3": "cc74_03.swf",
    "L4": "cc74_04.swf",
    "L5": "cc74_05.swf",
    "R1": "cc74_a.swf"
  },
  "marinella": {
    "L1": "cc75_01.swf",
    "L2": "cc75_02.swf",
    "L3": "cc75_03.swf",
    "L4": "cc75_04.swf",
    "L5": "cc75_05.swf",
    "R1": "cc75_a.swf"
  },
  "mogan": {
    "L1": "cc76_01.swf",
    "L2": "cc76_02.swf",
    "L3": "cc76_03.swf",
    "L4": "cc76_04.swf",
    "L5": "cc76_05.swf",
    "R1": "cc76_a.swf"
  },
  "judith": {
    "L1": "cc77_01.swf",
    "L2": "cc77_02.swf",
    "L3": "cc77_03.swf",
    "L4": "cc77_04.swf",
    "L5": "cc77_05.swf",
    "R1": "cc77_a.swf"
  }
};

export const EXTRA_CARD_STATS = {
  "abel": {
    "L1": [
      7,
      6,
      4
    ],
    "L2": [
      8,
      7,
      5
    ],
    "L3": [
      9,
      7,
      5
    ],
    "L4": [
      10,
      7,
      5
    ],
    "L5": [
      11,
      8,
      6
    ],
    "R1": [
      11,
      7,
      5
    ],
    "R2": [
      11,
      8,
      6
    ],
    "R3": [
      12,
      8,
      7
    ],
    "R4": [
      13,
      9,
      8
    ],
    "R5": [
      14,
      10,
      8
    ]
  },
  "leon": {
    "L1": [
      7,
      6,
      5
    ],
    "L2": [
      8,
      6,
      6
    ],
    "L3": [
      8,
      7,
      7
    ],
    "L4": [
      9,
      8,
      7
    ],
    "L5": [
      9,
      8,
      8
    ],
    "R1": [
      9,
      8,
      7
    ],
    "R2": [
      9,
      8,
      8
    ],
    "R3": [
      10,
      9,
      8
    ],
    "R4": [
      11,
      10,
      9
    ],
    "R5": [
      12,
      10,
      10
    ]
  },
  "ayn": {
    "L1": [
      7,
      5,
      6
    ],
    "L2": [
      7,
      5,
      7
    ],
    "L3": [
      8,
      6,
      7
    ],
    "L4": [
      8,
      6,
      8
    ],
    "L5": [
      9,
      7,
      8
    ],
    "R1": [
      8,
      6,
      8
    ],
    "R2": [
      9,
      7,
      8
    ],
    "R3": [
      9,
      8,
      9
    ],
    "R4": [
      10,
      9,
      10
    ],
    "R5": [
      11,
      9,
      11
    ]
  },
  "bernhard": {
    "L1": [
      7,
      5,
      6
    ],
    "L2": [
      8,
      6,
      7
    ],
    "L3": [
      9,
      7,
      7
    ],
    "L4": [
      9,
      7,
      8
    ],
    "L5": [
      10,
      7,
      8
    ],
    "R1": [
      9,
      7,
      7
    ],
    "R2": [
      10,
      7,
      8
    ],
    "R3": [
      11,
      8,
      8
    ],
    "R4": [
      12,
      9,
      9
    ],
    "R5": [
      13,
      9,
      10
    ]
  },
  "sprout": {
    "L1": [
      6,
      8,
      4
    ],
    "L2": [
      6,
      9,
      4
    ],
    "L3": [
      7,
      9,
      5
    ],
    "L4": [
      7,
      10,
      5
    ],
    "L5": [
      8,
      10,
      6
    ],
    "R1": [
      7,
      10,
      5
    ],
    "R2": [
      8,
      10,
      6
    ],
    "R3": [
      9,
      10,
      7
    ],
    "R4": [
      10,
      11,
      8
    ],
    "R5": [
      11,
      12,
      8
    ]
  },
  "melen": {
    "L1": [
      7,
      6,
      5
    ],
    "L2": [
      7,
      7,
      6
    ],
    "L3": [
      8,
      7,
      7
    ],
    "L4": [
      8,
      8,
      7
    ],
    "L5": [
      9,
      8,
      8
    ],
    "R1": [
      8,
      8,
      7
    ],
    "R2": [
      9,
      8,
      8
    ],
    "R3": [
      10,
      9,
      8
    ],
    "R4": [
      11,
      10,
      9
    ],
    "R5": [
      12,
      10,
      10
    ]
  },
  "salgado": {
    "L1": [
      7,
      5,
      6
    ],
    "L2": [
      7,
      6,
      7
    ],
    "L3": [
      8,
      6,
      7
    ],
    "L4": [
      8,
      7,
      7
    ],
    "L5": [
      9,
      7,
      8
    ],
    "R1": [
      8,
      7,
      7
    ],
    "R2": [
      9,
      7,
      8
    ],
    "R3": [
      9,
      8,
      9
    ],
    "R4": [
      10,
      9,
      10
    ],
    "R5": [
      11,
      9,
      11
    ]
  },
  "redgrave": {
    "L1": [
      8,
      6,
      5
    ],
    "L2": [
      9,
      6,
      6
    ],
    "L3": [
      9,
      7,
      6
    ],
    "L4": [
      10,
      7,
      7
    ],
    "L5": [
      10,
      8,
      7
    ],
    "R1": [
      10,
      7,
      7
    ],
    "R2": [
      10,
      8,
      7
    ],
    "R3": [
      11,
      9,
      8
    ],
    "R4": [
      12,
      9,
      9
    ]
  },
  "riesz": {
    "L1": [
      7,
      6,
      5
    ],
    "L2": [
      7,
      7,
      6
    ],
    "L3": [
      8,
      7,
      7
    ],
    "L4": [
      9,
      8,
      7
    ],
    "L5": [
      10,
      8,
      8
    ],
    "R1": [
      9,
      8,
      7
    ],
    "R2": [
      10,
      8,
      8
    ],
    "R3": [
      11,
      9,
      9
    ],
    "R4": [
      12,
      10,
      9
    ],
    "R5": [
      13,
      11,
      9
    ]
  },
  "florence": {
    "L1": [
      7,
      5,
      7
    ],
    "L2": [
      7,
      6,
      7
    ],
    "L3": [
      7,
      6,
      8
    ],
    "L4": [
      8,
      7,
      9
    ],
    "L5": [
      8,
      7,
      10
    ],
    "R1": [
      8,
      7,
      9
    ],
    "R2": [
      8,
      7,
      10
    ],
    "R3": [
      9,
      7,
      11
    ],
    "R4": [
      10,
      8,
      12
    ],
    "R5": [
      11,
      9,
      12
    ]
  },
  "asura": {
    "L1": [
      7,
      5,
      4
    ],
    "L2": [
      8,
      6,
      4
    ],
    "L3": [
      8,
      7,
      5
    ],
    "L4": [
      9,
      8,
      6
    ],
    "L5": [
      10,
      9,
      6
    ],
    "R1": [
      10,
      8,
      6
    ],
    "R2": [
      10,
      9,
      6
    ],
    "R3": [
      11,
      9,
      7
    ],
    "R4": [
      12,
      10,
      8
    ],
    "R5": [
      13,
      11,
      8
    ]
  },
  "marseus": {
    "L1": [
      7,
      6,
      4
    ],
    "L2": [
      8,
      7,
      4
    ],
    "L3": [
      9,
      7,
      5
    ],
    "L4": [
      10,
      8,
      5
    ],
    "L5": [
      11,
      8,
      6
    ],
    "R1": [
      10,
      8,
      5
    ],
    "R2": [
      11,
      8,
      6
    ],
    "R3": [
      12,
      8,
      7
    ],
    "R4": [
      13,
      9,
      8
    ],
    "R5": [
      15,
      11,
      9
    ]
  },
  "rood": {
    "L1": [
      7,
      5,
      6
    ],
    "L2": [
      7,
      6,
      7
    ],
    "L3": [
      8,
      7,
      7
    ],
    "L4": [
      8,
      7,
      8
    ],
    "L5": [
      9,
      8,
      8
    ],
    "R1": [
      8,
      7,
      8
    ],
    "R2": [
      9,
      8,
      8
    ],
    "R3": [
      10,
      8,
      9
    ],
    "R4": [
      11,
      9,
      10
    ]
  },
  "luka": {
    "L1": [
      5,
      6,
      7
    ],
    "L2": [
      6,
      7,
      7
    ],
    "L3": [
      7,
      7,
      8
    ],
    "L4": [
      8,
      8,
      8
    ],
    "L5": [
      9,
      8,
      9
    ],
    "R1": [
      8,
      8,
      8
    ],
    "R2": [
      9,
      8,
      9
    ],
    "R3": [
      10,
      9,
      9
    ],
    "R4": [
      11,
      10,
      10
    ]
  },
  "voland": {
    "L1": [
      7,
      4,
      5
    ],
    "L2": [
      8,
      4,
      6
    ],
    "L3": [
      8,
      5,
      6
    ],
    "L4": [
      9,
      5,
      7
    ],
    "L5": [
      9,
      6,
      8
    ],
    "R1": [
      9,
      5,
      7
    ],
    "R2": [
      9,
      6,
      8
    ],
    "R3": [
      10,
      7,
      8
    ],
    "R4": [
      11,
      8,
      9
    ]
  },
  "cc": {
    "L1": [
      6,
      5,
      7
    ],
    "L2": [
      7,
      5,
      8
    ],
    "L3": [
      7,
      6,
      8
    ],
    "L4": [
      8,
      6,
      8
    ],
    "L5": [
      8,
      7,
      9
    ],
    "R1": [
      8,
      6,
      8
    ],
    "R2": [
      8,
      7,
      9
    ],
    "R3": [
      9,
      8,
      10
    ],
    "R4": [
      9,
      9,
      11
    ],
    "R5": [
      10,
      9,
      12
    ]
  },
  "cobb": {
    "L1": [
      7,
      6,
      5
    ],
    "L2": [
      8,
      6,
      6
    ],
    "L3": [
      8,
      7,
      6
    ],
    "L4": [
      9,
      7,
      7
    ],
    "L5": [
      9,
      8,
      7
    ],
    "R1": [
      9,
      7,
      7
    ],
    "R2": [
      9,
      8,
      7
    ],
    "R3": [
      10,
      9,
      8
    ],
    "R4": [
      11,
      10,
      8
    ]
  },
  "evelyn": {
    "L1": [
      6,
      6,
      6
    ],
    "L2": [
      7,
      7,
      6
    ],
    "L3": [
      7,
      7,
      7
    ],
    "L4": [
      8,
      8,
      7
    ],
    "L5": [
      8,
      8,
      8
    ],
    "R1": [
      8,
      8,
      7
    ],
    "R2": [
      8,
      8,
      8
    ],
    "R3": [
      9,
      9,
      9
    ],
    "R4": [
      10,
      10,
      9
    ]
  },
  "blau": {
    "L1": [
      7,
      5,
      5
    ],
    "L2": [
      7,
      6,
      6
    ],
    "L3": [
      8,
      7,
      6
    ],
    "L4": [
      8,
      8,
      7
    ],
    "L5": [
      9,
      8,
      8
    ],
    "R1": [
      8,
      8,
      7
    ],
    "R2": [
      9,
      8,
      8
    ],
    "R3": [
      10,
      9,
      8
    ],
    "R4": [
      11,
      10,
      9
    ]
  },
  "karenberg": {
    "L1": [
      7,
      2,
      9
    ],
    "L2": [
      8,
      2,
      9
    ],
    "L3": [
      8,
      3,
      10
    ],
    "L4": [
      9,
      3,
      10
    ],
    "L5": [
      9,
      4,
      11
    ],
    "R1": [
      9,
      3,
      10
    ],
    "R2": [
      9,
      4,
      11
    ],
    "R3": [
      10,
      5,
      11
    ],
    "R4": [
      11,
      6,
      12
    ]
  },
  "nenem": {
    "L1": [
      7,
      4,
      6
    ],
    "L2": [
      7,
      5,
      7
    ],
    "L3": [
      8,
      6,
      7
    ],
    "L4": [
      8,
      6,
      8
    ],
    "L5": [
      9,
      7,
      8
    ],
    "R1": [
      8,
      6,
      8
    ],
    "R2": [
      9,
      7,
      8
    ],
    "R3": [
      10,
      8,
      8
    ],
    "R4": [
      11,
      8,
      9
    ]
  },
  "konrad": {
    "L1": [
      7,
      6,
      5
    ],
    "L2": [
      8,
      7,
      5
    ],
    "L3": [
      8,
      7,
      6
    ],
    "L4": [
      8,
      8,
      6
    ],
    "L5": [
      9,
      8,
      7
    ],
    "R1": [
      8,
      8,
      6
    ],
    "R2": [
      9,
      8,
      7
    ],
    "R3": [
      10,
      9,
      7
    ]
  },
  "birgit": {
    "L1": [
      3,
      8,
      3
    ],
    "L2": [
      4,
      9,
      3
    ],
    "L3": [
      5,
      10,
      4
    ],
    "L4": [
      6,
      12,
      4
    ],
    "L5": [
      7,
      13,
      4
    ],
    "R1": [
      6,
      12,
      4
    ],
    "R2": [
      7,
      13,
      4
    ],
    "R3": [
      7,
      14,
      5
    ]
  },
  "kuhn": {
    "L1": [
      10,
      5,
      1
    ],
    "L2": [
      11,
      6,
      1
    ],
    "L3": [
      13,
      7,
      1
    ],
    "L4": [
      15,
      7,
      1
    ],
    "L5": [
      16,
      8,
      1
    ],
    "R1": [
      15,
      7,
      1
    ],
    "R2": [
      16,
      8,
      1
    ],
    "R3": [
      18,
      9,
      1
    ]
  },
  "shalott": {
    "L1": [
      6,
      6,
      6
    ],
    "L2": [
      7,
      6,
      7
    ],
    "L3": [
      7,
      7,
      7
    ],
    "L4": [
      8,
      7,
      8
    ],
    "L5": [
      9,
      8,
      8
    ],
    "R1": [
      8,
      7,
      8
    ],
    "R2": [
      9,
      8,
      8
    ],
    "R3": [
      10,
      9,
      9
    ],
    "R4": [
      11,
      9,
      10
    ]
  },
  "tyrrell": {
    "L1": [
      7,
      5,
      6
    ],
    "L2": [
      7,
      6,
      7
    ],
    "L3": [
      8,
      7,
      7
    ],
    "L4": [
      8,
      8,
      8
    ],
    "L5": [
      9,
      8,
      8
    ],
    "R1": [
      8,
      8,
      7
    ],
    "R2": [
      9,
      8,
      8
    ],
    "R3": [
      10,
      8,
      9
    ],
    "R4": [
      11,
      9,
      10
    ]
  },
  "rudia": {
    "L1": [
      6,
      7,
      6
    ],
    "L2": [
      7,
      8,
      6
    ],
    "L3": [
      7,
      8,
      7
    ],
    "L4": [
      8,
      9,
      7
    ],
    "L5": [
      9,
      9,
      8
    ],
    "R1": [
      8,
      8,
      8
    ],
    "R2": [
      9,
      9,
      9
    ],
    "R3": [
      10,
      10,
      9
    ],
    "R4": [
      11,
      11,
      10
    ]
  },
  "wilhelm": {
    "L1": [
      8,
      7,
      7
    ],
    "L2": [
      9,
      7,
      8
    ],
    "L3": [
      10,
      8,
      8
    ],
    "L4": [
      11,
      8,
      8
    ],
    "L5": [
      12,
      8,
      8
    ],
    "R1": [
      11,
      8,
      8
    ],
    "R2": [
      12,
      8,
      8
    ],
    "R3": [
      13,
      8,
      8
    ],
    "R4": [
      14,
      7,
      8
    ]
  },
  "mary": {
    "L1": [
      6,
      2,
      7
    ],
    "L2": [
      7,
      2,
      8
    ],
    "L3": [
      7,
      3,
      8
    ],
    "L4": [
      8,
      3,
      9
    ],
    "L5": [
      8,
      4,
      9
    ],
    "R1": [
      8,
      3,
      9
    ],
    "R2": [
      8,
      4,
      10
    ],
    "R3": [
      9,
      5,
      10
    ]
  },
  "gustave": {
    "L1": [
      8,
      5,
      6
    ],
    "L2": [
      9,
      6,
      6
    ],
    "L3": [
      9,
      6,
      7
    ],
    "L4": [
      10,
      7,
      7
    ],
    "L5": [
      10,
      7,
      8
    ],
    "R1": [
      10,
      7,
      7
    ],
    "R2": [
      11,
      7,
      8
    ],
    "R3": [
      11,
      8,
      9
    ]
  },
  "eureka": {
    "L1": [
      9,
      5,
      4
    ],
    "L2": [
      9,
      6,
      4
    ],
    "L3": [
      10,
      6,
      5
    ],
    "L4": [
      11,
      7,
      5
    ],
    "L5": [
      12,
      8,
      6
    ],
    "R1": [
      11,
      7,
      6
    ],
    "R2": [
      12,
      8,
      6
    ],
    "R3": [
      13,
      8,
      7
    ]
  },
  "linnaeus": {
    "L1": [
      7,
      3,
      6
    ],
    "L2": [
      7,
      3,
      7
    ],
    "L3": [
      8,
      4,
      7
    ],
    "L4": [
      8,
      4,
      8
    ],
    "L5": [
      9,
      5,
      8
    ],
    "R1": [
      8,
      4,
      8
    ],
    "R2": [
      9,
      5,
      8
    ]
  },
  "nadine": {
    "L1": [
      7,
      6,
      6
    ],
    "L2": [
      8,
      7,
      6
    ],
    "L3": [
      8,
      7,
      7
    ],
    "L4": [
      9,
      8,
      7
    ],
    "L5": [
      10,
      8,
      8
    ],
    "R1": [
      9,
      8,
      8
    ],
    "R2": [
      9,
      9,
      8
    ]
  },
  "dino": {
    "L1": [
      8,
      4,
      5
    ],
    "L2": [
      9,
      5,
      6
    ],
    "L3": [
      9,
      5,
      7
    ],
    "L4": [
      10,
      6,
      7
    ],
    "L5": [
      11,
      6,
      8
    ],
    "R1": [
      10,
      6,
      7
    ],
    "R2": [
      11,
      6,
      8
    ]
  },
  "orang": {
    "L1": [
      8,
      6,
      6
    ],
    "L2": [
      8,
      7,
      7
    ],
    "L3": [
      9,
      8,
      7
    ],
    "L4": [
      9,
      9,
      8
    ],
    "L5": [
      10,
      9,
      9
    ]
  },
  "orang_b": {
    "L1": [
      8,
      6,
      6
    ],
    "L2": [
      8,
      7,
      7
    ],
    "L3": [
      9,
      8,
      7
    ],
    "L4": [
      9,
      9,
      8
    ],
    "L5": [
      10,
      9,
      9
    ]
  },
  "noichrome": {
    "L1": [
      9,
      2,
      4
    ],
    "L2": [
      10,
      3,
      4
    ],
    "L3": [
      11,
      3,
      5
    ],
    "L4": [
      12,
      4,
      5
    ],
    "L5": [
      13,
      4,
      6
    ],
    "R1": [
      12,
      4,
      5
    ],
    "R2": [
      13,
      4,
      6
    ]
  },
  "ideriha": {
    "L1": [
      7,
      5,
      6
    ],
    "L2": [
      7,
      6,
      6
    ],
    "L3": [
      8,
      6,
      7
    ],
    "L4": [
      9,
      7,
      8
    ],
    "L5": [
      10,
      7,
      9
    ],
    "R1": [
      9,
      7,
      8
    ],
    "R2": [
      10,
      7,
      9
    ]
  },
  "schillerlee": {
    "L1": [
      8,
      6,
      5
    ],
    "L2": [
      8,
      7,
      5
    ],
    "L3": [
      9,
      7,
      6
    ],
    "L4": [
      10,
      8,
      6
    ],
    "L5": [
      11,
      8,
      7
    ],
    "R1": [
      10,
      8,
      6
    ],
    "R2": [
      11,
      9,
      7
    ]
  },
  "clovis": {
    "L1": [
      8,
      5,
      4
    ],
    "L2": [
      9,
      6,
      4
    ],
    "L3": [
      9,
      7,
      5
    ],
    "L4": [
      10,
      7,
      5
    ],
    "L5": [
      11,
      8,
      6
    ],
    "R1": [
      10,
      7,
      6
    ],
    "R2": [
      11,
      8,
      6
    ]
  },
  "alicetaria": {
    "L1": [
      9,
      7,
      4
    ],
    "L2": [
      9,
      8,
      4
    ],
    "L3": [
      10,
      8,
      5
    ],
    "L4": [
      10,
      9,
      5
    ],
    "L5": [
      11,
      9,
      6
    ],
    "R1": [
      10,
      9,
      5
    ],
    "R2": [
      11,
      9,
      5
    ]
  },
  "hugo": {
    "L1": [
      6,
      8,
      6
    ],
    "L2": [
      7,
      9,
      6
    ],
    "L3": [
      8,
      10,
      7
    ],
    "L4": [
      8,
      11,
      7
    ],
    "L5": [
      9,
      11,
      8
    ],
    "R1": [
      8,
      11,
      7
    ],
    "R2": [
      9,
      12,
      8
    ]
  },
  "ariane": {
    "L1": [
      8,
      3,
      5
    ],
    "L2": [
      8,
      4,
      5
    ],
    "L3": [
      9,
      4,
      6
    ],
    "L4": [
      9,
      5,
      6
    ],
    "L5": [
      10,
      5,
      7
    ],
    "R1": [
      10,
      5,
      6
    ],
    "R2": [
      10,
      5,
      7
    ]
  },
  "gregor": {
    "L1": [
      9,
      3,
      4
    ],
    "L2": [
      9,
      4,
      5
    ],
    "L3": [
      10,
      5,
      5
    ],
    "L4": [
      10,
      5,
      6
    ],
    "L5": [
      11,
      6,
      6
    ],
    "R1": [
      10,
      5,
      6
    ],
    "R2": [
      11,
      6,
      6
    ]
  },
  "leta": {
    "L1": [
      7,
      4,
      6
    ],
    "L2": [
      8,
      5,
      6
    ],
    "L3": [
      9,
      5,
      7
    ],
    "L4": [
      10,
      6,
      7
    ],
    "L5": [
      11,
      6,
      8
    ],
    "R1": [
      10,
      6,
      8
    ],
    "R2": [
      11,
      7,
      9
    ]
  },
  "epsilon": {
    "L1": [
      8,
      7,
      5
    ],
    "L2": [
      8,
      8,
      5
    ],
    "L3": [
      9,
      8,
      6
    ],
    "L4": [
      9,
      9,
      6
    ],
    "L5": [
      10,
      10,
      7
    ],
    "R1": [
      9,
      10,
      7
    ]
  },
  "paulette": {
    "L1": [
      8,
      8,
      4
    ],
    "L2": [
      8,
      9,
      5
    ],
    "L3": [
      9,
      9,
      5
    ],
    "L4": [
      9,
      10,
      5
    ],
    "L5": [
      10,
      10,
      6
    ],
    "R1": [
      9,
      10,
      5
    ]
  },
  "juhani": {
    "L1": [
      8,
      6,
      7
    ],
    "L2": [
      9,
      7,
      7
    ],
    "L3": [
      9,
      7,
      7
    ],
    "L4": [
      10,
      7,
      8
    ],
    "L5": [
      10,
      8,
      8
    ],
    "R1": [
      10,
      7,
      8
    ]
  },
  "noella": {
    "L1": [
      8,
      6,
      7
    ],
    "L2": [
      9,
      7,
      7
    ],
    "L3": [
      9,
      7,
      7
    ],
    "L4": [
      10,
      7,
      8
    ],
    "L5": [
      10,
      8,
      8
    ],
    "R1": [
      10,
      7,
      8
    ]
  },
  "raul": {
    "L1": [
      9,
      7,
      5
    ],
    "L2": [
      10,
      8,
      6
    ],
    "L3": [
      10,
      8,
      6
    ],
    "L4": [
      11,
      9,
      7
    ],
    "L5": [
      11,
      9,
      7
    ],
    "R1": [
      11,
      8,
      7
    ]
  },
  "jamie": {
    "L1": [
      9,
      6,
      6
    ],
    "L2": [
      10,
      7,
      7
    ],
    "L3": [
      11,
      7,
      7
    ],
    "L4": [
      11,
      8,
      8
    ],
    "L5": [
      12,
      8,
      8
    ],
    "R1": [
      11,
      8,
      8
    ]
  },
  "servaas": {
    "L1": [
      9,
      7,
      6
    ],
    "L2": [
      9,
      8,
      6
    ],
    "L3": [
      10,
      8,
      7
    ],
    "L4": [
      10,
      9,
      7
    ],
    "L5": [
      11,
      9,
      8
    ],
    "R1": [
      10,
      8,
      7
    ]
  },
  "veronica": {
    "L1": [
      8,
      4,
      5
    ],
    "L2": [
      9,
      5,
      5
    ],
    "L3": [
      9,
      5,
      6
    ],
    "L4": [
      10,
      6,
      6
    ],
    "L5": [
      10,
      6,
      7
    ],
    "R1": [
      10,
      6,
      6
    ]
  },
  "ricardo": {
    "L1": [
      9,
      7,
      6
    ],
    "L2": [
      10,
      7,
      6
    ],
    "L3": [
      10,
      8,
      7
    ],
    "L4": [
      11,
      8,
      7
    ],
    "L5": [
      12,
      9,
      7
    ],
    "R1": [
      11,
      8,
      7
    ]
  },
  "marinella": {
    "L1": [
      8,
      6,
      6
    ],
    "L2": [
      9,
      7,
      6
    ],
    "L3": [
      9,
      7,
      7
    ],
    "L4": [
      10,
      8,
      7
    ],
    "L5": [
      10,
      8,
      8
    ],
    "R1": [
      10,
      8,
      7
    ]
  },
  "mogan": {
    "L1": [
      8,
      5,
      6
    ],
    "L2": [
      9,
      6,
      6
    ],
    "L3": [
      9,
      6,
      7
    ],
    "L4": [
      9,
      7,
      7
    ],
    "L5": [
      10,
      7,
      8
    ],
    "R1": [
      9,
      7,
      7
    ]
  },
  "judith": {
    "L1": [
      8,
      6,
      5
    ],
    "L2": [
      9,
      6,
      6
    ],
    "L3": [
      9,
      7,
      6
    ],
    "L4": [
      9,
      7,
      7
    ],
    "L5": [
      10,
      8,
      7
    ],
    "R1": [
      9,
      7,
      7
    ]
  }
};

export const EXTRA_LORE = {
  "abel": {
    "era": "UNLIGHT #04（CV：高橋広樹）",
    "archetype": "魯比歐那王國的劍術指導者",
    "lore": "魯比歐那王國的劍術指導者。為了試煉自己的力量而持續戰鬥的不敗劍士。"
  },
  "leon": {
    "era": "UNLIGHT #05（CV：加瀬康之）",
    "archetype": "馳騁於荒野的「暴風駕馭者」子孫",
    "lore": "馳騁於荒野的「暴風駕馭者」子孫。向世界的混沌挑戰。"
  },
  "ayn": {
    "era": "UNLIGHT #12（CV：相沢舞）",
    "archetype": "獸人索迪亞克族的女孩",
    "lore": "獸人索迪亞克族的女孩。為了尋找能帶來和平的寶珠而來到這個世界。"
  },
  "bernhard": {
    "era": "UNLIGHT #13（CV：中井和哉）",
    "archetype": "使用長劍的沉默寡言戰士",
    "lore": "使用長劍的沉默寡言戰士。被混沌的惡魔附身、企圖引導世界走向毀滅。"
  },
  "sprout": {
    "era": "UNLIGHT #17",
    "archetype": "獸人族索迪亞克的一人",
    "lore": "獸人族索迪亞克的一人。追著艾茵來到這個世界。"
  },
  "melen": {
    "era": "UNLIGHT #21（CV：緑川光）",
    "archetype": "Unlight世界的引路人“侍者",
    "lore": "Unlight世界的引路人“侍者”的其中1人。卡片魔術師。"
  },
  "salgado": {
    "era": "UNLIGHT #22",
    "archetype": "限制派的技術官",
    "lore": "限制派的技術官。負責管理文獻。"
  },
  "redgrave": {
    "era": "UNLIGHT #23",
    "archetype": "理事會的代表，離開導都潘德莫尼，",
    "lore": "理事會的代表，離開導都潘德莫尼，親自參與了戰鬥。"
  },
  "riesz": {
    "era": "UNLIGHT #24（CV：置鮎龍太郎）",
    "archetype": "連隊史上最初的「王牌」",
    "lore": "連隊史上最初的「王牌」。與全滅的E中隊一同下落不明。"
  },
  "florence": {
    "era": "UNLIGHT #27",
    "archetype": "魯比歐那的裝甲獵兵",
    "lore": "魯比歐那的裝甲獵兵。被譽為擁有鋼鐵之心的歷戰勇士。"
  },
  "asura": {
    "era": "UNLIGHT #29",
    "archetype": "東方衛士隊的忍者",
    "lore": "東方衛士隊的忍者。在魯比歐那的梅爾茲堡家魯卡大公身邊，執行勤務的密探。"
  },
  "marseus": {
    "era": "UNLIGHT #31（CV：斎賀みつき）",
    "archetype": "守護皇帝廟的暗黑戰士",
    "lore": "守護皇帝廟的暗黑戰士。以其瘴氣侵襲世界。"
  },
  "rood": {
    "era": "UNLIGHT #32",
    "archetype": "愛花的侍者",
    "lore": "愛花的侍者。管理著商店。"
  },
  "luka": {
    "era": "UNLIGHT #33",
    "archetype": "與亞歷山德莉安娜爭奪繼承權，梅爾",
    "lore": "與亞歷山德莉安娜爭奪繼承權，梅爾茲堡家的大公。"
  },
  "voland": {
    "era": "UNLIGHT #35",
    "archetype": "富家子弟",
    "lore": "富家子弟。在得到特殊的力量後，一心為正義而戰。"
  },
  "cc": {
    "era": "UNLIGHT #36",
    "archetype": "連隊的女工程師，裝備開發部門所屬",
    "lore": "連隊的女工程師，裝備開發部門所屬。"
  },
  "cobb": {
    "era": "UNLIGHT #37",
    "archetype": "羅占布爾克的犯罪組織『Prime",
    "lore": "羅占布爾克的犯罪組織『PrimeOne』的二當家"
  },
  "evelyn": {
    "era": "UNLIGHT #38",
    "archetype": "被囚禁的魔女",
    "lore": "被囚禁的魔女。為了逃離黑暗的束縛而戰。"
  },
  "blau": {
    "era": "UNLIGHT #39",
    "archetype": "擔任世界嚮導的侍者",
    "lore": "擔任世界嚮導的侍者。是福爾圖娜馬戲團團長的侍從。"
  },
  "karenberg": {
    "era": "UNLIGHT #40",
    "archetype": "持有會吸取靈魂之小提琴的復仇惡魔",
    "lore": "持有會吸取靈魂之小提琴的復仇惡魔，不死的小提琴手。"
  },
  "nenem": {
    "era": "UNLIGHT #41",
    "archetype": "喜歡照顧人的護士小姐",
    "lore": "喜歡照顧人的護士小姐。今日也照常營業。"
  },
  "konrad": {
    "era": "UNLIGHT #42",
    "archetype": "企圖為世界帶來混亂的黑教父",
    "lore": "企圖為世界帶來混亂的黑教父。"
  },
  "birgit": {
    "era": "UNLIGHT #43",
    "archetype": "擁有永恆生命的黑暗支配者",
    "lore": "擁有永恆生命的黑暗支配者。"
  },
  "kuhn": {
    "era": "UNLIGHT #44",
    "archetype": "碧姬媞的心腹",
    "lore": "碧姬媞的心腹。 追求美的謎樣男子。"
  },
  "shalott": {
    "era": "UNLIGHT #45",
    "archetype": "純白的少女",
    "lore": "純白的少女。由凱倫貝克扶養長大。"
  },
  "tyrrell": {
    "era": "UNLIGHT #46",
    "archetype": "把所有熱情都奉獻給機械的高傲工程",
    "lore": "把所有熱情都奉獻給機械的高傲工程師"
  },
  "rudia": {
    "era": "UNLIGHT #47",
    "archetype": "被渦侵蝕的黑暗劍士",
    "lore": "被渦侵蝕的黑暗劍士。遭到潘德莫尼的懸賞通緝。"
  },
  "wilhelm": {
    "era": "UNLIGHT #48",
    "archetype": "擁有不死力量的前隆茲布魯軍人",
    "lore": "擁有不死力量的前隆茲布魯軍人。為了解自己的出身持續流離他鄉。"
  },
  "mary": {
    "era": "UNLIGHT #49",
    "archetype": "被困在夢幻之中的少女",
    "lore": "被困在夢幻之中的少女。觀察著可能性的世界。"
  },
  "gustave": {
    "era": "UNLIGHT #50",
    "archetype": "領導超人組織的首領",
    "lore": "領導超人組織的首領。擁有超越人智的力量，活躍於世界的暗處之中。"
  },
  "eureka": {
    "era": "UNLIGHT #51",
    "archetype": "擁有機械身體的修女",
    "lore": "擁有機械身體的修女。以超人組織的一員進行臥底工作。"
  },
  "linnaeus": {
    "era": "UNLIGHT #52",
    "archetype": "擔憂荒廢世界的工程師",
    "lore": "擔憂荒廢世界的工程師。操控昆蟲型毫微機械，致力於推動改善環境。"
  },
  "nadine": {
    "era": "UNLIGHT #53",
    "archetype": "獸人索迪亞克族的女戰士",
    "lore": "獸人索迪亞克族的女戰士。憎惡著這世界的一切。"
  },
  "dino": {
    "era": "UNLIGHT #54",
    "archetype": "曾隸屬於E中隊的連隊戰士",
    "lore": "曾隸屬於E中隊的連隊戰士。作為戰士的記錄已全部被抹消。"
  },
  "orang": {
    "era": "UNLIGHT #55",
    "archetype": "獸型待者",
    "lore": "獸型待者。是雜技熊也是吉祥物。"
  },
  "orang_b": {
    "era": "UNLIGHT #56",
    "archetype": "獸型待者",
    "lore": "獸型待者。是雜技熊也是吉祥物。"
  },
  "noichrome": {
    "era": "UNLIGHT #57",
    "archetype": "純白斷罪者",
    "lore": "純白斷罪者。為了導正多元世界而戰。"
  },
  "ideriha": {
    "era": "UNLIGHT #58",
    "archetype": "前E中隊的戰士",
    "lore": "前E中隊的戰士。握有部隊毀滅的秘密。"
  },
  "schillerlee": {
    "era": "UNLIGHT #59",
    "archetype": "導正世界扭曲的集團，卡爾杜斯的一",
    "lore": "導正世界扭曲的集團，卡爾杜斯的一員。揮舞大鉈刀的戰士。"
  },
  "clovis": {
    "era": "UNLIGHT #60",
    "archetype": "擁有特異能力的警察",
    "lore": "擁有特異能力的警察。為了實現大善世界而使用他那份特殊力量。"
  },
  "alicetaria": {
    "era": "UNLIGHT #61",
    "archetype": "導正世界扭曲的集團，卡爾杜斯的一",
    "lore": "導正世界扭曲的集團，卡爾杜斯的一員。被扭曲因果的悲劇皇妃。"
  },
  "hugo": {
    "era": "UNLIGHT #62",
    "archetype": "前連隊隊員",
    "lore": "前連隊隊員。第一位從《渦》的另一側返回的隊員。"
  },
  "ariane": {
    "era": "UNLIGHT #63",
    "archetype": "導正世界扭曲的集團，卡爾杜斯的一",
    "lore": "導正世界扭曲的集團，卡爾杜斯的一員。為了導正因果取得幸福而戰。"
  },
  "gregor": {
    "era": "UNLIGHT #64",
    "archetype": "沒有情感的少年",
    "lore": "沒有情感的少年。為了擁有情感而投身於鬥爭之中。"
  },
  "leta": {
    "era": "UNLIGHT #65",
    "archetype": "住在異世界的少女，一直思念著家人",
    "lore": "住在異世界的少女，一直思念著家人而持續旅行。"
  },
  "epsilon": {
    "era": "UNLIGHT #66",
    "archetype": "幻化為人類姿態的怪物",
    "lore": "幻化為人類姿態的怪物。依靠著像泡沫般的記憶持續鬥爭著。"
  },
  "paulette": {
    "era": "UNLIGHT #67",
    "archetype": "導正世界扭曲的集團，卡爾杜斯的一",
    "lore": "導正世界扭曲的集團，卡爾杜斯的一員。為了唯一的心願四處奔走。"
  },
  "juhani": {
    "era": "UNLIGHT #68",
    "archetype": "負責執行密令的協定審問官《審判者",
    "lore": "負責執行密令的協定審問官《審判者》。尋求可以改革世界的力量。"
  },
  "noella": {
    "era": "UNLIGHT #69",
    "archetype": "出現在各個時代的遺跡獵人，獨自在",
    "lore": "出現在各個時代的遺跡獵人，獨自在追求失去的文明。"
  },
  "raul": {
    "era": "UNLIGHT #70",
    "archetype": "所屬革命軍的士兵",
    "lore": "所屬革命軍的士兵。祈望和平，專注於戰爭之中。"
  },
  "jamie": {
    "era": "UNLIGHT #71",
    "archetype": "想找出人類可能性的工程師，把自己",
    "lore": "想找出人類可能性的工程師，把自己當作實驗體並將研究結果寫在手記中。"
  },
  "servaas": {
    "era": "UNLIGHT #72",
    "archetype": "尹貝羅達王國的軍人，關注著腐敗國",
    "lore": "尹貝羅達王國的軍人，關注著腐敗國家的革新。"
  },
  "veronica": {
    "era": "UNLIGHT #73",
    "archetype": "導正世界扭曲的集團，卡爾杜斯的一",
    "lore": "導正世界扭曲的集團，卡爾杜斯的一員。過去被留在地上的工程師後裔。"
  },
  "ricardo": {
    "era": "UNLIGHT #74",
    "archetype": "羅占布爾克的犯罪組織「Serpi",
    "lore": "羅占布爾克的犯罪組織「Serpiente」的接班人。"
  },
  "marinella": {
    "era": "UNLIGHT #75",
    "archetype": "薄暮時代擔任政務的工程師，為了復",
    "lore": "薄暮時代擔任政務的工程師，為了復興世界而奔走。"
  },
  "mogan": {
    "era": "UNLIGHT #76",
    "archetype": "盜賊團Blood of Demo",
    "lore": "盜賊團Blood of Demon的首領，將獲得的力量盡情使用在壞事上。"
  },
  "judith": {
    "era": "UNLIGHT #77",
    "archetype": "盜賊團Blood of Demo",
    "lore": "盜賊團Blood of Demon的一員，周圍都害怕身為掠奪者的她。"
  }
};

export const EXTRA_WEAPONS = [
  {
    "id": "wp_abel",
    "name": "魯比亞那之劍",
    "rarity": "SR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_d000.swf",
    "exclusiveFor": "abel",
    "closeAtk": 4,
    "longAtk": 0,
    "closeDef": 0,
    "longDef": 0,
    "hpBonus": 0,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "阿貝爾專武｜近距離攻擊+4。魯比亞娜王家從古傳承至今的聖劍。"
  },
  {
    "id": "wp_leon",
    "name": "石塵短劍",
    "rarity": "SR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_e000.swf",
    "exclusiveFor": "leon",
    "closeAtk": 3,
    "longAtk": 0,
    "closeDef": 1,
    "longDef": 0,
    "hpBonus": 0,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "利恩專武｜近距離攻擊+3。近距離防禦+1。據說是以墓石製成的詛咒石鋼劍。"
  },
  {
    "id": "wp_ayn",
    "name": "影之魔杖",
    "rarity": "SR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_l000.swf",
    "exclusiveFor": "ayn",
    "closeAtk": 0,
    "longAtk": 3,
    "closeDef": 0,
    "longDef": 1,
    "hpBonus": 0,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "艾茵專武｜遠距離攻擊+3。遠距離防禦+1。以杖的先端發出的煙霧引起幻覺效果的魔杖。"
  },
  {
    "id": "wp_bernhard",
    "name": "新月",
    "rarity": "SR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_m000.swf",
    "exclusiveFor": "bernhard",
    "closeAtk": 0,
    "longAtk": 3,
    "closeDef": 1,
    "longDef": 0,
    "hpBonus": 0,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "伯恩哈德專武｜遠距離攻擊+3。近距離防禦+1。封印著吸血鬼靈魂帶有沉澱之力的魔劍。"
  },
  {
    "id": "wp_sprout",
    "name": "死靈之爪",
    "rarity": "SR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_q000.swf",
    "exclusiveFor": "sprout",
    "closeAtk": 4,
    "longAtk": 0,
    "closeDef": 0,
    "longDef": 0,
    "hpBonus": 0,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "史普拉多專武｜近距離攻擊+4。受死靈們怨念所詛咒的戰爪。"
  },
  {
    "id": "wp_melen",
    "name": "幸運卡片",
    "rarity": "SR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_u000.swf",
    "exclusiveFor": "melen",
    "closeAtk": 3,
    "longAtk": 0,
    "closeDef": 1,
    "longDef": 0,
    "hpBonus": 0,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "梅倫專武｜近距離攻擊+3。近距離防禦+1。可以給持有者招來幸運的卡片。"
  },
  {
    "id": "wp_salgado",
    "name": "毒鐵線",
    "rarity": "SR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_v000.swf",
    "exclusiveFor": "salgado",
    "closeAtk": 2,
    "longAtk": 2,
    "closeDef": 0,
    "longDef": 0,
    "hpBonus": 0,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "薩爾卡多專武｜攻擊+2。塗上毒來增強殺傷力的鋼絲。"
  },
  {
    "id": "wp_redgrave",
    "name": "超驅動義肢",
    "rarity": "SR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_w000.swf",
    "exclusiveFor": "redgrave",
    "closeAtk": 0,
    "longAtk": 3,
    "closeDef": 0,
    "longDef": 1,
    "hpBonus": 0,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "蕾格烈芙專武｜遠距離攻擊+3。遠距離防禦+1。可以將能量運用率提升到極限的義肢試作品。"
  },
  {
    "id": "wp_riesz",
    "name": "焰型細劍",
    "rarity": "SR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_x000.swf",
    "exclusiveFor": "riesz",
    "closeAtk": 4,
    "longAtk": 0,
    "closeDef": 0,
    "longDef": 0,
    "hpBonus": 0,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "里斯專武｜近距離攻擊+4。劍身是波浪狀，象徵著火炎的長劍。"
  },
  {
    "id": "wp_florence",
    "name": "殲滅兵器",
    "rarity": "SR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_za00.swf",
    "exclusiveFor": "florence",
    "closeAtk": 0,
    "longAtk": 0,
    "closeDef": 0,
    "longDef": 4,
    "hpBonus": 0,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "佛羅倫斯專武｜遠距離防禦+4。殲滅作戰時兼具耐久運用的大型兵器。"
  },
  {
    "id": "wp_asura",
    "name": "五月雨",
    "rarity": "SR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_zc00.swf",
    "exclusiveFor": "asura",
    "closeAtk": 4,
    "longAtk": 0,
    "closeDef": 0,
    "longDef": 0,
    "hpBonus": 0,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "阿修羅專武｜近距離攻擊+4。如畫中的彎月一樣美麗的小太刀。"
  },
  {
    "id": "wp_marseus",
    "name": "機械斧槍",
    "rarity": "SR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_ze00.swf",
    "exclusiveFor": "marseus",
    "closeAtk": 0,
    "longAtk": 3,
    "closeDef": 0,
    "longDef": 1,
    "hpBonus": 0,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "瑪爾瑟斯專武｜遠距離攻擊+3。遠距離防禦+1。由遠古失傳技術所製作出的法典之一。"
  },
  {
    "id": "wp_rood",
    "name": "九尾貓",
    "rarity": "SR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_zf00.swf",
    "exclusiveFor": "rood",
    "closeAtk": 0,
    "longAtk": 0,
    "closeDef": 2,
    "longDef": 2,
    "hpBonus": 0,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "路德專武｜防禦+2。在皮繩處分岔成九條的拷問用鞭子。"
  },
  {
    "id": "wp_luka",
    "name": "封魂者",
    "rarity": "SSR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_zg00.swf",
    "exclusiveFor": "luka",
    "closeAtk": 0,
    "longAtk": 7,
    "closeDef": 0,
    "longDef": 0,
    "hpBonus": 0,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "魯卡專武｜遠距離攻擊+7。防禦-1。將無數死者之魂封印在刀身的死靈術之劍。"
  },
  {
    "id": "wp_voland",
    "name": "大地的銅幣",
    "rarity": "SR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_zi00.swf",
    "exclusiveFor": "voland",
    "closeAtk": 0,
    "longAtk": 4,
    "closeDef": 0,
    "longDef": 0,
    "hpBonus": 0,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "沃蘭德專武｜遠距離攻擊+4。能給持有者帶來莫大的財富，而代價是人脈被奪的厄運銅幣。"
  },
  {
    "id": "wp_cc",
    "name": "雷射眼鏡",
    "rarity": "SR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_zj00.swf",
    "exclusiveFor": "cc",
    "closeAtk": 2,
    "longAtk": 2,
    "closeDef": 0,
    "longDef": 0,
    "hpBonus": 0,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "C.C專武｜攻擊+2。裝備者將獲得可以穿微小深淵之渦的能力。"
  },
  {
    "id": "wp_cobb",
    "name": "振動刃",
    "rarity": "SR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_zk00.swf",
    "exclusiveFor": "cobb",
    "closeAtk": 0,
    "longAtk": 0,
    "closeDef": 4,
    "longDef": 0,
    "hpBonus": 0,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "柯布專武｜近距離防禦+4。利用刀身的振動對目標造成穿透傷害的破甲刀。"
  },
  {
    "id": "wp_evelyn",
    "name": "祈福糖",
    "rarity": "SSR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_zl00.swf",
    "exclusiveFor": "evelyn",
    "closeAtk": 0,
    "longAtk": 5,
    "closeDef": 0,
    "longDef": 0,
    "hpBonus": 0,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "伊芙琳專武｜遠距離攻擊+5。遠距離防禦-1。受過小天使祝福的高甜度蜂蜜糖。"
  },
  {
    "id": "wp_blau",
    "name": "死靈術鐘錶",
    "rarity": "SR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_zm00.swf",
    "exclusiveFor": "blau",
    "closeAtk": 3,
    "longAtk": 0,
    "closeDef": 1,
    "longDef": 0,
    "hpBonus": 0,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "布勞專武｜近距離攻擊+3。近距離防禦+1。以妖魔骨製成可計測英雄們壽命的鐘錶。"
  },
  {
    "id": "wp_karenberg",
    "name": "英雄戰曲",
    "rarity": "SR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_zn00.swf",
    "exclusiveFor": "karenberg",
    "closeAtk": 0,
    "longAtk": 4,
    "closeDef": 0,
    "longDef": 0,
    "hpBonus": 0,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "凱倫貝克專武｜遠距離攻擊+4。記載著能提升聽者力量之樂曲的樂譜。"
  },
  {
    "id": "wp_nenem",
    "name": "阿黴素注射器",
    "rarity": "SR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_zo00.swf",
    "exclusiveFor": "nenem",
    "closeAtk": 0,
    "longAtk": 0,
    "closeDef": 4,
    "longDef": 0,
    "hpBonus": 0,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "音音夢專武｜近距離防禦+4，裝有特殊感染源抗體藥劑的注射器。"
  },
  {
    "id": "wp_konrad",
    "name": "四面楚歌",
    "rarity": "SR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_zp00.swf",
    "exclusiveFor": "konrad",
    "closeAtk": 0,
    "longAtk": 0,
    "closeDef": 2,
    "longDef": 2,
    "hpBonus": 0,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "康拉德專武｜防禦+2。在1對1戰鬥中可以保護使用者身體的沉重變形棍。"
  },
  {
    "id": "wp_birgit",
    "name": "混沌迷情",
    "rarity": "SSR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_zq00.swf",
    "exclusiveFor": "birgit",
    "closeAtk": 0,
    "longAtk": 0,
    "closeDef": 3,
    "longDef": 3,
    "hpBonus": 0,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "碧姬媞專武｜攻擊-1。防禦+3。由混沌物質所調製，能使對手葬失戰意的怠惰香水"
  },
  {
    "id": "wp_kuhn",
    "name": "古龍之角",
    "rarity": "SSR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_zr00.swf",
    "exclusiveFor": "kuhn",
    "closeAtk": 2,
    "longAtk": 2,
    "closeDef": 1,
    "longDef": 1,
    "hpBonus": 0,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "庫恩專武｜DEF+2。過去曾經與飛龍王鬥爭，戰敗的古龍之角。"
  },
  {
    "id": "wp_shalott",
    "name": "聖魔之戒",
    "rarity": "SSR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_zs00.swf",
    "exclusiveFor": "shalott",
    "closeAtk": 3,
    "longAtk": 3,
    "closeDef": 0,
    "longDef": 0,
    "hpBonus": 1,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "夏洛特專武｜攻擊+3。近距離防禦-1。以強大的力量鎮壓惡魔的古銀白戒指。"
  },
  {
    "id": "wp_tyrrell",
    "name": "等離子黑洞",
    "rarity": "SR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_zt00.swf",
    "exclusiveFor": "tyrrell",
    "closeAtk": 0,
    "longAtk": 0,
    "closeDef": 0,
    "longDef": 4,
    "hpBonus": 0,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "泰瑞爾專武｜遠距離防禦+4。會依距離製造出電磁壁，阻擋對手遠距離攻擊的護盾。"
  },
  {
    "id": "wp_rudia",
    "name": "黑影劍",
    "rarity": "SR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_zu00.swf",
    "exclusiveFor": "rudia",
    "closeAtk": 4,
    "longAtk": 0,
    "closeDef": 0,
    "longDef": 0,
    "hpBonus": 0,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "露緹亞專武｜近距離攻擊+4。以不會反射光線的神祕合金所製作而成的劍。"
  },
  {
    "id": "wp_wilhelm",
    "name": "亡神",
    "rarity": "SR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_zv00.swf",
    "exclusiveFor": "wilhelm",
    "closeAtk": 0,
    "longAtk": 0,
    "closeDef": 2,
    "longDef": 2,
    "hpBonus": 0,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "威廉專武｜防禦+2,這把劍真正想要的正是持有者本身的生命。"
  },
  {
    "id": "wp_mary",
    "name": "波斯菊",
    "rarity": "SR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_zw00.swf",
    "exclusiveFor": "mary",
    "closeAtk": 2,
    "longAtk": 2,
    "closeDef": 0,
    "longDef": 0,
    "hpBonus": 0,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "梅莉專武｜攻擊+2,裝飾有可愛花朵的手杖。賦予秩序觀察者力量。"
  },
  {
    "id": "wp_gustave",
    "name": "禍罪",
    "rarity": "SSR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_zx01.swf",
    "exclusiveFor": "gustave",
    "closeAtk": 0,
    "longAtk": 0,
    "closeDef": 5,
    "longDef": 0,
    "hpBonus": 1,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "古斯塔夫專武｜近距離防禦+5,散佈災難的不祥詛咒之杖。"
  },
  {
    "id": "wp_eureka",
    "name": "審判",
    "rarity": "SSR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_zy01.swf",
    "exclusiveFor": "eureka",
    "closeAtk": 3,
    "longAtk": 0,
    "closeDef": 0,
    "longDef": 2,
    "hpBonus": 1,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "尤莉卡專武｜近距離攻擊+3。遠距離防禦+2。為了審判違背神之旨意者而被製作的鐵鎚。"
  },
  {
    "id": "wp_linnaeus",
    "name": "閃蝶",
    "rarity": "SSR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_zz01.swf",
    "exclusiveFor": "linnaeus",
    "closeAtk": 0,
    "longAtk": 5,
    "closeDef": 0,
    "longDef": 0,
    "hpBonus": 1,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "林奈烏斯專武｜遠距離攻擊+5。容量度優良的電子蟲筒。可瞬間再填充高能量。"
  },
  {
    "id": "wp_nadine",
    "name": "必中之弓",
    "rarity": "SSR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_zza01.swf",
    "exclusiveFor": "nadine",
    "closeAtk": 0,
    "longAtk": 3,
    "closeDef": 0,
    "longDef": 2,
    "hpBonus": 1,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "娜汀專武｜遠距離攻擊+３。遠距離防禦+２。仿製有名騎士所使用過的弓。傳說絕對不會有失手的情況發生。"
  },
  {
    "id": "wp_dino",
    "name": "福爾圖娜",
    "rarity": "SSR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_zzb01.swf",
    "exclusiveFor": "dino",
    "closeAtk": 3,
    "longAtk": 0,
    "closeDef": 2,
    "longDef": 0,
    "hpBonus": 1,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "迪諾專武｜近距離攻擊+3。近距離防禦+2。容易使用的大型砍刀。其名有幸運之意。"
  },
  {
    "id": "wp_orang",
    "name": "薩斯迦納",
    "rarity": "SSR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_zzc01.swf",
    "exclusiveFor": "orang",
    "closeAtk": 0,
    "longAtk": 2,
    "closeDef": 0,
    "longDef": 3,
    "hpBonus": 1,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "奧蘭專武｜遠距離攻擊+2。遠距離防禦+3。黃金時代的遺產。用特殊的纖維做出來的領巾。"
  },
  {
    "id": "wp_orang_b",
    "name": "薩斯迦納（異色）",
    "rarity": "SSR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_zzc01.swf",
    "exclusiveFor": "orang_b",
    "closeAtk": 0,
    "longAtk": 2,
    "closeDef": 0,
    "longDef": 3,
    "hpBonus": 1,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "奧蘭（異色）專武｜遠距離攻擊+2。遠距離防禦+3。黃金時代的遺產。用特殊的纖維做出來的領巾。"
  },
  {
    "id": "wp_noichrome",
    "name": "光輝之杖",
    "rarity": "SSR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_zzd01.swf",
    "exclusiveFor": "noichrome",
    "closeAtk": 0,
    "longAtk": 3,
    "closeDef": 2,
    "longDef": 0,
    "hpBonus": 1,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "諾伊庫洛姆專武｜近距離防禦+2。遠距離攻擊+3。使用高純度的混沌元素結晶製成的杖。"
  },
  {
    "id": "wp_ideriha",
    "name": "暴風雨",
    "rarity": "SSR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_zze01.swf",
    "exclusiveFor": "ideriha",
    "closeAtk": 2,
    "longAtk": 0,
    "closeDef": 0,
    "longDef": 3,
    "hpBonus": 1,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "出葉專武｜近距離攻擊+2。遠距離防禦+3。使用特殊技術精製出來的鋼打造的槍。得到像暴風般的力量。"
  },
  {
    "id": "wp_schillerlee",
    "name": "詛咒",
    "rarity": "SSR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_zzf01.swf",
    "exclusiveFor": "schillerlee",
    "closeAtk": 3,
    "longAtk": 3,
    "closeDef": 0,
    "longDef": 0,
    "hpBonus": 1,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "希拉莉專武｜攻擊+３。遠距離防禦-1。以異界礦物及魔物骨頭混合而成的合金所鍛造出來的，受詛咒的大鉈刀。"
  },
  {
    "id": "wp_clovis",
    "name": "幻惑的魔彈",
    "rarity": "SSR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_zzg01.swf",
    "exclusiveFor": "clovis",
    "closeAtk": 0,
    "longAtk": 4,
    "closeDef": 0,
    "longDef": 1,
    "hpBonus": 1,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "克洛維斯專武｜遠距離攻擊+4。遠距離防禦+1。封入了幻惑咒術的特殊子彈。"
  },
  {
    "id": "wp_alicetaria",
    "name": "勿忘我",
    "rarity": "SSR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_zzh01.swf",
    "exclusiveFor": "alicetaria",
    "closeAtk": 0,
    "longAtk": 1,
    "closeDef": 2,
    "longDef": 2,
    "hpBonus": 1,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "艾莉絲泰莉雅專武｜防禦+2。遠距離攻擊+1。由玻璃般的特殊素材製作而成的鞋子。會給予穿著者不可思議的力量。"
  },
  {
    "id": "wp_hugo",
    "name": "山賊",
    "rarity": "SSR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_zzi01.swf",
    "exclusiveFor": "hugo",
    "closeAtk": 0,
    "longAtk": 3,
    "closeDef": 3,
    "longDef": 3,
    "hpBonus": 1,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "雨果專武｜近距離攻擊-4。遠距離攻擊+3、防禦+3。刀刃被磨鈍的大型蝴蝶刀"
  },
  {
    "id": "wp_ariane",
    "name": "蒼耳",
    "rarity": "SSR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_zzj01.swf",
    "exclusiveFor": "ariane",
    "closeAtk": 5,
    "longAtk": 0,
    "closeDef": 2,
    "longDef": 2,
    "hpBonus": 1,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "艾莉亞娜專武｜近距離攻擊+5。遠距離攻擊-4。防禦+2。帶有無數棘刺的特殊戰棍。善於攻防的武器。"
  },
  {
    "id": "wp_gregor",
    "name": "斯托爾茲玫瑰",
    "rarity": "SSR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_zzk01.swf",
    "exclusiveFor": "gregor",
    "closeAtk": 0,
    "longAtk": 1,
    "closeDef": 0,
    "longDef": 4,
    "hpBonus": 1,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "格雷高爾專武｜遠距離攻擊+1。遠距離防禦+4。經過特殊加工得以永久保存的異界玫瑰。"
  },
  {
    "id": "wp_leta",
    "name": "斬鱗",
    "rarity": "SSR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_zzl01.swf",
    "exclusiveFor": "leta",
    "closeAtk": 0,
    "longAtk": 2,
    "closeDef": 3,
    "longDef": 0,
    "hpBonus": 1,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "蕾塔專武｜近距離防禦+3。遠距離攻擊+2。刨取如鋼一般硬的鱗片所製成的異界長柄刀。"
  },
  {
    "id": "wp_epsilon",
    "name": "徘徊",
    "rarity": "SSR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_zzm01.swf",
    "exclusiveFor": "epsilon",
    "closeAtk": 5,
    "longAtk": 0,
    "closeDef": 0,
    "longDef": 0,
    "hpBonus": 1,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "伊普西隆專武｜經常被使用的彎刀。被保養得很好，十分鋒利。近距離攻擊+5。"
  },
  {
    "id": "wp_paulette",
    "name": "香葉",
    "rarity": "SSR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_zzn01.swf",
    "exclusiveFor": "paulette",
    "closeAtk": 2,
    "longAtk": 2,
    "closeDef": 1,
    "longDef": 1,
    "hpBonus": 1,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "波蕾特專武｜遠距離DEF+5。重視機動性的槍。比外觀看起來輕巧，容易使用。"
  },
  {
    "id": "wp_juhani",
    "name": "閃耀光劍",
    "rarity": "SSR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_zzo01.swf",
    "exclusiveFor": "juhani",
    "closeAtk": 3,
    "longAtk": 2,
    "closeDef": 0,
    "longDef": 0,
    "hpBonus": 1,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "尤哈尼專武｜近距離攻擊+3。遠距離攻擊+2。劍型光學兵器。雖然很削鐵如泥，但是能持續使用的時間偏短。"
  },
  {
    "id": "wp_noella",
    "name": "狂野伯勞",
    "rarity": "SSR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_zzp01.swf",
    "exclusiveFor": "noella",
    "closeAtk": 0,
    "longAtk": 3,
    "closeDef": 0,
    "longDef": 3,
    "hpBonus": 1,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "諾艾菈專武｜造形適合用來投擲的槍。以能夠確實解決獵物而聞名。遠距離攻擊+3。遠距離防禦+3。近距離防禦-1。"
  },
  {
    "id": "wp_raul",
    "name": "手持型榴彈槍",
    "rarity": "SSR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_zzq01.swf",
    "exclusiveFor": "raul",
    "closeAtk": 0,
    "longAtk": 2,
    "closeDef": 3,
    "longDef": 0,
    "hpBonus": 1,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "勞爾專武｜遠距離攻擊+2。近距離防禦+3。雖特化成方便攜帶，但能保有高殲滅能力的榴彈發射器。"
  },
  {
    "id": "wp_jamie",
    "name": "否定",
    "rarity": "SSR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_zzr01.swf",
    "exclusiveFor": "jamie",
    "closeAtk": 0,
    "longAtk": 0,
    "closeDef": 0,
    "longDef": 6,
    "hpBonus": 1,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "潔米專武｜近距離攻擊-1。遠距離防禦+6。阻斷所有毒氣與灰塵的堅固防毒面具。"
  },
  {
    "id": "wp_servaas",
    "name": "紀律",
    "rarity": "SSR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_zzs01.swf",
    "exclusiveFor": "servaas",
    "closeAtk": 6,
    "longAtk": 0,
    "closeDef": 0,
    "longDef": 0,
    "hpBonus": 1,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "瑟法斯專武｜近距離攻擊+6。遠距離攻擊-1。發配給有一定功績的軍人，以特別工法製成的細劍。"
  },
  {
    "id": "wp_veronica",
    "name": "靈魂核心",
    "rarity": "SSR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_zzt01.swf",
    "exclusiveFor": "veronica",
    "closeAtk": 0,
    "longAtk": 0,
    "closeDef": 1,
    "longDef": 4,
    "hpBonus": 1,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "維若妮卡專武｜近距離防禦+1。遠距離防禦+4。讓布偶自立行動的核心，內存有各種資料。"
  },
  {
    "id": "wp_ricardo",
    "name": "蒂布龍",
    "rarity": "SSR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_zzu01.swf",
    "exclusiveFor": "ricardo",
    "closeAtk": 5,
    "longAtk": 0,
    "closeDef": 0,
    "longDef": 0,
    "hpBonus": 1,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "里卡多專武｜近距離攻擊+5。以特別訂做之合金製成的指虎。有著驚人的破壞力。"
  },
  {
    "id": "wp_marinella",
    "name": "暈擊警棍",
    "rarity": "SSR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_zzv01.swf",
    "exclusiveFor": "marinella",
    "closeAtk": 3,
    "longAtk": 3,
    "closeDef": 0,
    "longDef": 0,
    "hpBonus": 1,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "瑪麗妮菈專武｜攻擊+3。遠距離防禦-1。帶有能封住對手行動的強力電擊的特殊警棍。"
  },
  {
    "id": "wp_mogan",
    "name": "惡魔之血",
    "rarity": "SSR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_zzw01.swf",
    "exclusiveFor": "mogan",
    "closeAtk": 0,
    "longAtk": 0,
    "closeDef": 5,
    "longDef": 0,
    "hpBonus": 1,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "摩根專武｜近距離防禦+5。只有BOD的首領才能被允許使用的,冠有組織名稱的處刑劍。"
  },
  {
    "id": "wp_judith",
    "name": "禿鷹",
    "rarity": "SSR",
    "icon": "⚔",
    "swf": "./assets/official/weapon/item_f_zzx01.swf",
    "exclusiveFor": "judith",
    "closeAtk": 2,
    "longAtk": 2,
    "closeDef": 1,
    "longDef": 1,
    "hpBonus": 1,
    "movBonus": 0,
    "directBonus": 0,
    "desc": "茱蒂絲專武｜分裂為節狀如同鞭一般的劍。獵物一旦被捕獲就絕對無法逃走。近距離ATK+2。遠距離DEF+3。"
  }
];
