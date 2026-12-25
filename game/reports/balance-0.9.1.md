# דוח איזון, גרסה 0.9.1

600 משחקים בכל תא, אותם seeds לפני ואחרי. ניצחונות של Rogue. היעד: 45-55%. ‏"לפני" = 0.9, ‏"אחרי" = שלושת הקלפים החדשים.

| | לפני | אחרי | הצעה: ‏40 HP במקום 45 (לא במשחק) |
|---|---|---|---|
| מול Fighter, רגיל | 53.2% | 57.8% | 54.3% (1,200 משחקים) |
| מול Wizard, רגיל | 60.0% | 58.7% | 52.3% (1,200 משחקים) |
| מול Fighter, קשה | 48.7% | 53.7% | 47.0% |
| מול Wizard, קשה | 48.5% | 52.2% | 47.0% |

הרצה: `node sim.mjs 600 20 2 <זוג>` לקשה, `node sim.mjs 600 1 1 quick <זוג>` לרגיל. להצעה: להוסיף `classes.rogue.hp=40`.

## מול Fighter, רגיל

```
rogue leads in HP%
┌─────────┬───────┬───────┬─────────┬─────────┬─────┐
│ (index) │ round │ games │ fighter │ pct     │ tie │
├─────────┼───────┼───────┼─────────┼─────────┼─────┤
│ 0       │ 2     │ 600   │ 278     │ '46.3%' │ 27  │
│ 1       │ 4     │ 599   │ 238     │ '39.7%' │ 3   │
│ 2       │ 6     │ 558   │ 207     │ '37.1%' │ 5   │
│ 3       │ 8     │ 471   │ 253     │ '53.7%' │ 0   │
└─────────┴───────┴───────┴─────────┴─────────┴─────┘
{
  pair: 'rogue-fighter',
  games: 600,
  unfinished: 0,
  winA: '57.8%',
  firstWin: '52.2%',
  firstA: '60.0%',
  firstB: '44.3%',
  rounds: 'avg 9.5, p10 7, median 10, p90 11, max 16',
  reach10: '56.0%',
  turnsPerGame: '18.4',
  actionsPerTurn: '1.71',
  cardsPerTurn: '1.09',
  winnerHp: '49',
  dmg: 'rogue 144, fighter 97',
  endDist: '1: 61.1%, 2: 12.6%, 3: 12.7%, 4: 13.6%',
  zones: 'wall 0.00, web 0.00, cloud 0.00, caltrops 0.00',
  coverTurns: '15.6%',
  coverPerGame: '0.94',
  coverMedian: 1,
  games2: '20.3%',
  noAttack: '4.9%'
}
cover rogue {"endTotal":"11.0%","endHalf":"6.9%","split":"10.8%","peek":"8.0%","blocked":0.26,"gaveUp":0.05,"noAttack":"4.9%","savedAC":0.03,"savedDEX":0.01,"hider":"2.7%","hiderWin":"43.8%"}
cover fighter {"endTotal":"9.0%","endHalf":"4.1%","split":"7.4%","peek":"3.3%","blocked":0.59,"gaveUp":0.19,"noAttack":"4.9%","savedAC":0.04,"savedDEX":0,"hider":"0.7%","hiderWin":"25.0%"}
move rogue {
  moved: '48.0%',
  closer: '17.6%',
  away: '19.2%',
  kept: '28.3%',
  opp: '0.00',
  runner: '0.0%',
  runnerWin: '-'
}
move fighter {
  moved: '44.1%',
  closer: '26.3%',
  away: '5.3%',
  kept: '8.5%',
  opp: '0.10',
  runner: '0.0%',
  runnerWin: '-'
}
rogue {
  stuck: '4.5%',
  allLocked: '2.4%',
  onlyReaction: '3.4%',
  noCardPlayed: '18.2%',
  byLevel: '7 1 6 13 6 3 1 3 0 1',
  maxHand: 10
}
fighter {
  stuck: '5.1%',
  allLocked: '3.9%',
  onlyReaction: '2.8%',
  noCardPlayed: '21.9%',
  byLevel: '12 0 3 2 4 12 10 2 0 4',
  maxHand: 10
}
hide {
  hid: '13.7%',
  idle: '0.0%',
  perGame: '5.44',
  after: '19.1%',
  far: '10.0%',
  near: '70.8%'
}
adjacent 61.1%
┌─────────┬─────────────┬───────┬─────────┬─────────┬────────┐
│ (index) │ wall        │ games │ fighter │ near    │ noAtk  │
├─────────┼─────────────┼───────┼─────────┼─────────┼────────┤
│ 0       │ '5 9 10 14' │ 113   │ '64.6%' │ '62.7%' │ '7.4%' │
│ 1       │ '6 9 10 13' │ 106   │ '58.5%' │ '65.8%' │ '5.5%' │
│ 2       │ '4 6 13 15' │ 69    │ '59.4%' │ '62.7%' │ '2.3%' │
│ 3       │ '5 7 12 14' │ 73    │ '60.3%' │ '61.4%' │ '4.7%' │
└─────────┴─────────────┴───────┴─────────┴─────────┴────────┘
turns without attack 5.1% / 13.1%
bolt 10.8% 44.5% 44.7% 0.0% | uncanny 14.8% 42.5% 42.7% 0.0% 
  outdark 13.7%, greaterinv 50.0%, reflexes 25.7%, slaying 36.0%
handaxe 2.8% 37.0% 60.0% 0.2% | brace 5.5% 32.5% 62.0% 0.0% | potion 14.3% 46.3% 39.3% 0.0% | javelins 15.8% 51.3% 32.8% 0.0% 
  speed 51.7%, necklace 9.8%, giantstr 47.3%, skull 45.0%, vorpal 19.0%, onslaught 24.5%
┌─────────┬───────────────┬─────┬───────┬───────────────┬────────┬───────────┐
│ (index) │ id            │ lvl │ drawn │ playedIfDrawn │ impact │ winPlayed │
├─────────┼───────────────┼─────┼───────┼───────────────┼────────┼───────────┤
│ 0       │ 'steady'      │ 1   │ 481   │ 94            │ -1.5   │ 57.3      │
│ 1       │ 'bolt'        │ 1   │ 582   │ 92            │ -16.4  │ 57.2      │
│ 2       │ 'cutpurse'    │ 2   │ 489   │ 95            │ -0.1   │ 58.7      │
│ 3       │ 'hitrun'      │ 2   │ 476   │ 94            │ 3.4    │ 59.1      │
│ 4       │ 'shadowstep'  │ 2   │ 508   │ 94            │ -5.1   │ 57.8      │
│ 5       │ 'caltropsC'   │ 2   │ 489   │ 94            │ -7.3   │ 57        │
│ 6       │ 'trip'        │ 3   │ 406   │ 89            │ -5.3   │ 55.6      │
│ 7       │ 'serpent'     │ 3   │ 405   │ 98            │ 4.1    │ 59        │
│ 8       │ 'powder'      │ 4   │ 406   │ 90            │ -9.5   │ 55.8      │
│ 9       │ 'uncanny'     │ 5   │ 534   │ 96            │ 2.6    │ 57.9      │
│ 10      │ 'pillarfall'  │ 6   │ 431   │ 55            │ -8.6   │ 53.1      │
│ 11      │ 'venomdagger' │ 6   │ 426   │ 92            │ 1.1    │ 57.7      │
│ 12      │ 'pinning'     │ 7   │ 428   │ 48            │ 5.4    │ 68.9      │
│ 13      │ 'smokebottle' │ 7   │ 434   │ 88            │ 7.2    │ 60.4      │
│ 14      │ 'outdark'     │ 8   │ 417   │ 20            │ -4.2   │ 67.1      │
│ 15      │ 'greaterinv'  │ 9   │ 397   │ 76            │ 7.2    │ 69        │
│ 16      │ 'reflexes'    │ 10  │ 429   │ 36            │ 3      │ 64.3      │
│ 17      │ 'slaying'     │ 10  │ 405   │ 53            │ 1.2    │ 74.5      │
└─────────┴───────────────┴─────┴───────┴───────────────┴────────┴───────────┘
┌─────────┬───────────────┬─────┬───────┬───────────────┬────────┬───────────┐
│ (index) │ id            │ lvl │ drawn │ playedIfDrawn │ impact │ winPlayed │
├─────────┼───────────────┼─────┼───────┼───────────────┼────────┼───────────┤
│ 0       │ 'handaxe'     │ 1   │ 593   │ 98            │ -1.3   │ 41.7      │
│ 1       │ 'heavy'       │ 1   │ 497   │ 94            │ -2.6   │ 42.6      │
│ 2       │ 'hook'        │ 2   │ 517   │ 95            │ -2.1   │ 42.4      │
│ 3       │ 'brace'       │ 2   │ 578   │ 98            │ -1.1   │ 41.8      │
│ 4       │ 'slam'        │ 3   │ 422   │ 84            │ -6.4   │ 42.4      │
│ 5       │ 'potion'      │ 3   │ 527   │ 98            │ -0.8   │ 43.6      │
│ 6       │ 'net'         │ 4   │ 419   │ 87            │ 1.8    │ 44.9      │
│ 7       │ 'javelins'    │ 4   │ 558   │ 91            │ 9      │ 43.6      │
│ 8       │ 'flametongue' │ 5   │ 431   │ 94            │ -1.8   │ 47.3      │
│ 9       │ 'leapcard'    │ 7   │ 412   │ 34            │ 2.3    │ 37.9      │
│ 10      │ 'speed'       │ 8   │ 379   │ 82            │ 2.9    │ 45.8      │
│ 11      │ 'necklace'    │ 8   │ 412   │ 14            │ -1     │ 37.3      │
│ 12      │ 'giantstr'    │ 9   │ 412   │ 69            │ 0.5    │ 48.2      │
│ 13      │ 'skull'       │ 9   │ 410   │ 66            │ 5.2    │ 49.6      │
│ 14      │ 'vorpal'      │ 10  │ 410   │ 28            │ -5.6   │ 52.6      │
│ 15      │ 'onslaught'   │ 10  │ 415   │ 35            │ 0.4    │ 53.7      │
└─────────┴───────────────┴─────┴───────┴───────────────┴────────┴───────────┘
dmgBy [
  'Shortsword 47.0, Aimed Bolt 13.9, Dagger of Venom 12.8, Arrow of Slaying 12.5, Serpent Venom 9.3, Cutpurse 9.0, Pinning Shot 8.8, Hit and Run 8.0, Falling Pillar 6.3, Out of the Dark 5.6, Dagger 4.9, Venom 4.8, Trip 1.3',
  'Longsword 59.0, Twin Javelins 8.9, Skullsplitter 7.4, Heavy Strike 5.2, Handaxe 4.8, Vorpal Sword 4.4, Shield Slam 4.4, Chain Hook 2.6, Necklace of Fireballs 0.4, Charge 0.2'
]
[
  {
    dagger: 0.62,
    shortsword: 2.9,
    disengage: 0.8,
    hide: 0.47,
    fasthands: 0.02
  },
  { sword: 4.68, surge: 1, wind: 1, charge: 0.04 }
] 2.3s
```

## מול Wizard, רגיל

```
rogue leads in HP%
┌─────────┬───────┬───────┬─────────┬─────────┬─────┐
│ (index) │ round │ games │ fighter │ pct     │ tie │
├─────────┼───────┼───────┼─────────┼─────────┼─────┤
│ 0       │ 2     │ 600   │ 202     │ '33.7%' │ 7   │
│ 1       │ 4     │ 598   │ 255     │ '42.6%' │ 2   │
│ 2       │ 6     │ 555   │ 227     │ '40.9%' │ 1   │
│ 3       │ 8     │ 494   │ 210     │ '42.5%' │ 0   │
└─────────┴───────┴───────┴─────────┴─────────┴─────┘
{
  pair: 'rogue-wizard',
  games: 600,
  unfinished: 0,
  winA: '58.7%',
  firstWin: '53.0%',
  firstA: '61.7%',
  firstB: '44.3%',
  rounds: 'avg 9.9, p10 7, median 10, p90 12, max 17',
  reach10: '66.3%',
  turnsPerGame: '19.2',
  actionsPerTurn: '1.55',
  cardsPerTurn: '1.04',
  winnerHp: '48',
  dmg: 'rogue 129, wizard 103',
  endDist: '1: 50.0%, 2: 22.7%, 3: 20.0%, 4: 7.4%',
  zones: 'wall 0.53, web 0.61, cloud 0.42, caltrops 0.01',
  coverTurns: '23.1%',
  coverPerGame: '2.05',
  coverMedian: 1,
  games2: '49.3%',
  noAttack: '5.0%'
}
cover rogue {"endTotal":"10.9%","endHalf":"9.0%","split":"6.0%","peek":"6.0%","blocked":0.59,"gaveUp":0.09,"noAttack":"5.5%","savedAC":0.05,"savedDEX":0.04,"hider":"1.3%","hiderWin":"50.0%"}
cover wizard {"endTotal":"17.3%","endHalf":"8.9%","split":"0.8%","peek":"12.3%","blocked":1.32,"gaveUp":0.49,"noAttack":"4.5%","savedAC":0.04,"savedDEX":0,"hider":"2.5%","hiderWin":"40.0%"}
move rogue {
  moved: '61.7%',
  closer: '35.5%',
  away: '14.9%',
  kept: '30.9%',
  opp: '0.00',
  runner: '0.0%',
  runnerWin: '-'
}
move wizard {
  moved: '38.1%',
  closer: '14.4%',
  away: '10.1%',
  kept: '41.1%',
  opp: '0.14',
  runner: '0.0%',
  runnerWin: '-'
}
rogue {
  stuck: '2.9%',
  allLocked: '1.7%',
  onlyReaction: '3.4%',
  noCardPlayed: '18.8%',
  byLevel: '8 2 2 6 5 3 0 1 0 1',
  maxHand: 10
}
wizard {
  stuck: '8.0%',
  allLocked: '0.7%',
  onlyReaction: '8.8%',
  noCardPlayed: '22.6%',
  byLevel: '6 14 2 11 1 11 0 2 0 29',
  maxHand: 10
}
hide {
  hid: '19.2%',
  idle: '0.0%',
  perGame: '4.08',
  after: '28.4%',
  far: '16.0%',
  near: '55.6%'
}
adjacent 50.0%
┌─────────┬─────────────┬───────┬─────────┬─────────┬─────────┐
│ (index) │ wall        │ games │ fighter │ near    │ noAtk   │
├─────────┼─────────────┼───────┼─────────┼─────────┼─────────┤
│ 0       │ '5 9 10 14' │ 110   │ '53.6%' │ '47.9%' │ '10.3%' │
│ 1       │ '6 9 10 13' │ 114   │ '53.5%' │ '46.3%' │ '10.5%' │
│ 2       │ '4 6 13 15' │ 76    │ '60.5%' │ '56.9%' │ '3.2%'  │
│ 3       │ '5 7 12 14' │ 82    │ '63.4%' │ '54.5%' │ '2.7%'  │
└─────────┴─────────────┴───────┴─────────┴─────────┴─────────┘
turns without attack 6.5% / 7.4%
bolt 9.0% 40.3% 50.7% 0.0% | uncanny 30.7% 42.3% 27.0% 0.0% 
  outdark 22.2%, greaterinv 55.7%, reflexes 33.0%, slaying 44.2%
missile 4.3% 40.3% 55.3% 0.0% | shieldspell 22.7% 49.8% 27.5% 0.0% | thunderwave 8.3% 43.0% 48.7% 0.0% | misty 45.5% 41.8% 12.7% 0.0% 
  wall 53.0%, handcard 29.8%, cloudkill 41.7%, cone 27.7%, conjure 31.5%
┌─────────┬───────────────┬─────┬───────┬───────────────┬────────┬───────────┐
│ (index) │ id            │ lvl │ drawn │ playedIfDrawn │ impact │ winPlayed │
├─────────┼───────────────┼─────┼───────┼───────────────┼────────┼───────────┤
│ 0       │ 'steady'      │ 1   │ 490   │ 86            │ 6.9    │ 60.9      │
│ 1       │ 'bolt'        │ 1   │ 585   │ 93            │ -17.2  │ 57.5      │
│ 2       │ 'cutpurse'    │ 2   │ 508   │ 92            │ 0.5    │ 59.7      │
│ 3       │ 'hitrun'      │ 2   │ 490   │ 85            │ 0.3    │ 58.1      │
│ 4       │ 'shadowstep'  │ 2   │ 503   │ 95            │ 1.4    │ 60.1      │
│ 5       │ 'caltropsC'   │ 2   │ 502   │ 94            │ 3.7    │ 59.5      │
│ 6       │ 'trip'        │ 3   │ 423   │ 92            │ -2.7   │ 59.9      │
│ 7       │ 'serpent'     │ 3   │ 423   │ 94            │ -6.9   │ 60.4      │
│ 8       │ 'powder'      │ 4   │ 427   │ 86            │ -7.1   │ 56.5      │
│ 9       │ 'uncanny'     │ 5   │ 543   │ 77            │ 4.2    │ 59.1      │
│ 10      │ 'pillarfall'  │ 6   │ 443   │ 49            │ 7      │ 61.5      │
│ 11      │ 'venomdagger' │ 6   │ 437   │ 89            │ -3.3   │ 59.2      │
│ 12      │ 'pinning'     │ 7   │ 436   │ 62            │ -6.3   │ 63.6      │
│ 13      │ 'smokebottle' │ 7   │ 444   │ 89            │ -7.7   │ 58.6      │
│ 14      │ 'outdark'     │ 8   │ 417   │ 32            │ 3.9    │ 69.2      │
│ 15      │ 'greaterinv'  │ 9   │ 405   │ 82            │ 3.2    │ 63.5      │
│ 16      │ 'reflexes'    │ 10  │ 422   │ 47            │ -0.5   │ 68.7      │
│ 17      │ 'slaying'     │ 10  │ 439   │ 60            │ 5.7    │ 76.6      │
└─────────┴───────────────┴─────┴───────┴───────────────┴────────┴───────────┘
┌─────────┬───────────────┬─────┬───────┬───────────────┬────────┬───────────┐
│ (index) │ id            │ lvl │ drawn │ playedIfDrawn │ impact │ winPlayed │
├─────────┼───────────────┼─────┼───────┼───────────────┼────────┼───────────┤
│ 0       │ 'missile'     │ 1   │ 591   │ 97            │ 4.8    │ 41.8      │
│ 1       │ 'shieldspell' │ 1   │ 575   │ 81            │ 2.9    │ 40.3      │
│ 2       │ 'thunderwave' │ 2   │ 579   │ 95            │ 0.2    │ 40.5      │
│ 3       │ 'misty'       │ 3   │ 543   │ 60            │ -6.3   │ 41        │
│ 4       │ 'scorching'   │ 3   │ 425   │ 63            │ -0.7   │ 43.3      │
│ 5       │ 'web'         │ 4   │ 443   │ 84            │ -8.5   │ 37.9      │
│ 6       │ 'fireball'    │ 5   │ 439   │ 70            │ 6.9    │ 45.6      │
│ 7       │ 'mirror'      │ 5   │ 419   │ 73            │ 4.5    │ 44.1      │
│ 8       │ 'vampiric'    │ 6   │ 436   │ 78            │ -2.1   │ 44        │
│ 9       │ 'slowcard'    │ 6   │ 423   │ 86            │ -2.3   │ 42.5      │
│ 10      │ 'fireshield'  │ 7   │ 422   │ 85            │ -2.1   │ 42.5      │
│ 11      │ 'wall'        │ 8   │ 443   │ 72            │ -10.3  │ 41.8      │
│ 12      │ 'handcard'    │ 9   │ 435   │ 41            │ 5.4    │ 37.4      │
│ 13      │ 'cloudkill'   │ 9   │ 426   │ 59            │ 6.8    │ 55.2      │
│ 14      │ 'cone'        │ 10  │ 453   │ 37            │ 2.5    │ 65.7      │
│ 15      │ 'conjure'     │ 10  │ 425   │ 44            │ -1.4   │ 52.4      │
└─────────┴───────────────┴─────┴───────┴───────────────┴────────┴───────────┘
dmgBy [
  'Shortsword 31.7, Arrow of Slaying 17.0, Aimed Bolt 11.9, Dagger of Venom 9.7, Pinning Shot 9.3, Dagger 8.5, Serpent Venom 7.8, Cutpurse 7.4, Hit and Run 7.4, Out of the Dark 7.1, Falling Pillar 5.5, Venom 4.0, Trip 1.8',
  'Magic Missile 15.8, Thunderwave 15.0, Cloudkill 13.2, Fireball 9.9, Cone of Cold 9.3, Fire Bolt 8.5, Shocking Grasp 6.0, Scorching Ray 4.6, Ray of Frost 4.3, Elemental 4.3, Vampiric Touch 3.1, Fire Shield 2.4, Wall of Fire 2.3, Clenched Fist 2.3, Arcane Hand 1.8'
]
[
  {
    dagger: 0.91,
    shortsword: 2.59,
    disengage: 0.54,
    hide: 1.06,
    fasthands: 0.13
  },
  {
    firebolt: 1.53,
    frostray: 0.97,
    recovery: 0.96,
    shock: 0.74,
    fist: 0.28
  }
] 2.7s
```

## מול Fighter, קשה

```
rogue leads in HP%
┌─────────┬───────┬───────┬─────────┬─────────┬─────┐
│ (index) │ round │ games │ fighter │ pct     │ tie │
├─────────┼───────┼───────┼─────────┼─────────┼─────┤
│ 0       │ 2     │ 600   │ 235     │ '39.2%' │ 103 │
│ 1       │ 4     │ 598   │ 219     │ '36.6%' │ 28  │
│ 2       │ 6     │ 554   │ 208     │ '37.5%' │ 5   │
│ 3       │ 8     │ 456   │ 224     │ '49.1%' │ 0   │
└─────────┴───────┴───────┴─────────┴─────────┴─────┘
{
  pair: 'rogue-fighter',
  games: 600,
  unfinished: 0,
  winA: '53.7%',
  firstWin: '52.3%',
  firstA: '56.0%',
  firstB: '48.7%',
  rounds: 'avg 9.4, p10 7, median 10, p90 12, max 20',
  reach10: '51.7%',
  turnsPerGame: '18.3',
  actionsPerTurn: '1.75',
  cardsPerTurn: '1.04',
  winnerHp: '51',
  dmg: 'rogue 138, fighter 98',
  endDist: '1: 44.1%, 2: 23.8%, 3: 17.9%, 4: 14.2%',
  zones: 'wall 0.00, web 0.00, cloud 0.00, caltrops 0.63',
  coverTurns: '32.8%',
  coverPerGame: '1.92',
  coverMedian: 1,
  games2: '49.8%',
  noAttack: '3.2%'
}
cover rogue {"endTotal":"24.0%","endHalf":"14.9%","split":"28.8%","peek":"13.8%","blocked":0.55,"gaveUp":0.12,"noAttack":"2.7%","savedAC":0.1,"savedDEX":0.01,"hider":"23.3%","hiderWin":"50.0%"}
cover fighter {"endTotal":"15.4%","endHalf":"11.3%","split":"21.9%","peek":"3.4%","blocked":1.16,"gaveUp":0.4,"noAttack":"3.7%","savedAC":0.12,"savedDEX":0,"hider":"3.0%","hiderWin":"16.7%"}
move rogue {
  moved: '77.7%',
  closer: '20.7%',
  away: '28.5%',
  kept: '53.5%',
  opp: '1.09',
  runner: '0.8%',
  runnerWin: '80.0%'
}
move fighter {
  moved: '87.8%',
  closer: '39.6%',
  away: '12.4%',
  kept: '26.6%',
  opp: '1.11',
  runner: '0.0%',
  runnerWin: '-'
}
rogue {
  stuck: '2.1%',
  allLocked: '1.0%',
  onlyReaction: '1.1%',
  noCardPlayed: '26.6%',
  byLevel: '7 0 1 5 2 1 0 2 0 1',
  maxHand: 10
}
fighter {
  stuck: '4.8%',
  allLocked: '3.2%',
  onlyReaction: '2.1%',
  noCardPlayed: '24.1%',
  byLevel: '13 0 3 2 3 11 8 2 0 6',
  maxHand: 10
}
hide {
  hid: '22.2%',
  idle: '1.1%',
  perGame: '5.21',
  after: '28.4%',
  far: '12.5%',
  near: '59.1%'
}
adjacent 44.1%
┌─────────┬─────────────┬───────┬─────────┬─────────┬─────────┐
│ (index) │ wall        │ games │ fighter │ near    │ noAtk   │
├─────────┼─────────────┼───────┼─────────┼─────────┼─────────┤
│ 0       │ '5 9 10 14' │ 118   │ '55.9%' │ '39.8%' │ '18.5%' │
│ 1       │ '6 9 10 13' │ 111   │ '51.4%' │ '39.8%' │ '17.6%' │
│ 2       │ '4 6 13 15' │ 103   │ '55.3%' │ '51.7%' │ '6.4%'  │
│ 3       │ '5 7 12 14' │ 127   │ '52.0%' │ '51.4%' │ '7.2%'  │
└─────────┴─────────────┴───────┴─────────┴─────────┴─────────┘
turns without attack 13.0% / 19.6%
bolt 12.7% 39.5% 47.8% 0.0% | uncanny 18.3% 43.0% 38.5% 0.2% 
  outdark 24.5%, greaterinv 45.2%, reflexes 27.2%, slaying 24.5%
handaxe 5.2% 40.2% 54.7% 0.0% | brace 5.5% 30.8% 63.7% 0.0% | potion 16.8% 45.5% 37.7% 0.0% | javelins 15.8% 51.7% 32.5% 0.0% 
  speed 51.8%, necklace 16.5%, giantstr 44.0%, skull 39.8%, vorpal 18.7%, onslaught 19.5%
┌─────────┬───────────────┬─────┬───────┬───────────────┬────────┬───────────┐
│ (index) │ id            │ lvl │ drawn │ playedIfDrawn │ impact │ winPlayed │
├─────────┼───────────────┼─────┼───────┼───────────────┼────────┼───────────┤
│ 0       │ 'steady'      │ 1   │ 485   │ 61            │ -1.2   │ 60.2      │
│ 1       │ 'bolt'        │ 1   │ 580   │ 90            │ 0.4    │ 56.5      │
│ 2       │ 'cutpurse'    │ 2   │ 492   │ 84            │ 3      │ 54.7      │
│ 3       │ 'hitrun'      │ 2   │ 473   │ 88            │ -0.2   │ 54.3      │
│ 4       │ 'shadowstep'  │ 2   │ 499   │ 94            │ -5.9   │ 54.8      │
│ 5       │ 'caltropsC'   │ 2   │ 482   │ 94            │ -10    │ 52.3      │
│ 6       │ 'trip'        │ 3   │ 399   │ 79            │ -5.7   │ 55.4      │
│ 7       │ 'serpent'     │ 3   │ 403   │ 86            │ -4.1   │ 54.8      │
│ 8       │ 'powder'      │ 4   │ 421   │ 79            │ -9     │ 49.7      │
│ 9       │ 'uncanny'     │ 5   │ 536   │ 91            │ -1.1   │ 53.3      │
│ 10      │ 'pillarfall'  │ 6   │ 425   │ 33            │ -1.6   │ 53.9      │
│ 11      │ 'venomdagger' │ 6   │ 427   │ 78            │ 4.5    │ 57.2      │
│ 12      │ 'pinning'     │ 7   │ 414   │ 68            │ 2.1    │ 60.6      │
│ 13      │ 'smokebottle' │ 7   │ 417   │ 89            │ 5.9    │ 59.7      │
│ 14      │ 'outdark'     │ 8   │ 429   │ 34            │ -5     │ 67.3      │
│ 15      │ 'greaterinv'  │ 9   │ 378   │ 72            │ 2.2    │ 59        │
│ 16      │ 'reflexes'    │ 10  │ 425   │ 38            │ 5.6    │ 68.1      │
│ 17      │ 'slaying'     │ 10  │ 402   │ 37            │ -4.1   │ 66.7      │
└─────────┴───────────────┴─────┴───────┴───────────────┴────────┴───────────┘
┌─────────┬───────────────┬─────┬───────┬───────────────┬────────┬───────────┐
│ (index) │ id            │ lvl │ drawn │ playedIfDrawn │ impact │ winPlayed │
├─────────┼───────────────┼─────┼───────┼───────────────┼────────┼───────────┤
│ 0       │ 'handaxe'     │ 1   │ 593   │ 96            │ 3.4    │ 46.9      │
│ 1       │ 'heavy'       │ 1   │ 499   │ 91            │ -9.4   │ 45.3      │
│ 2       │ 'hook'        │ 2   │ 514   │ 90            │ -3.9   │ 46        │
│ 3       │ 'brace'       │ 2   │ 575   │ 99            │ -5.2   │ 45.7      │
│ 4       │ 'slam'        │ 3   │ 415   │ 80            │ 0.3    │ 45.8      │
│ 5       │ 'potion'      │ 3   │ 525   │ 95            │ 2.6    │ 44.9      │
│ 6       │ 'net'         │ 4   │ 422   │ 88            │ 6.9    │ 47.4      │
│ 7       │ 'javelins'    │ 4   │ 547   │ 92            │ 0.3    │ 46.7      │
│ 8       │ 'flametongue' │ 5   │ 435   │ 94            │ -2.7   │ 50.1      │
│ 9       │ 'leapcard'    │ 7   │ 413   │ 68            │ -3     │ 47.9      │
│ 10      │ 'speed'       │ 8   │ 388   │ 80            │ 9.6    │ 51.1      │
│ 11      │ 'necklace'    │ 8   │ 415   │ 24            │ -4.5   │ 30.3      │
│ 12      │ 'giantstr'    │ 9   │ 422   │ 63            │ -0.3   │ 53.4      │
│ 13      │ 'skull'       │ 9   │ 397   │ 60            │ -0.4   │ 55.6      │
│ 14      │ 'vorpal'      │ 10  │ 421   │ 27            │ 1.4    │ 59.8      │
│ 15      │ 'onslaught'   │ 10  │ 401   │ 29            │ -2.4   │ 65.8      │
└─────────┴───────────────┴─────┴───────┴───────────────┴────────┴───────────┘
dmgBy [
  'Shortsword 37.4, Aimed Bolt 19.3, Dagger of Venom 11.8, Pinning Shot 11.5, Dagger 9.9, Out of the Dark 8.9, Cutpurse 8.5, Hit and Run 8.0, Arrow of Slaying 7.9, Serpent Venom 6.9, Venom 3.6, Falling Pillar 2.8, Trip 1.2',
  'Longsword 56.2, Twin Javelins 9.5, Skullsplitter 7.8, Heavy Strike 5.8, Handaxe 5.3, Shield Slam 4.4, Vorpal Sword 4.3, Chain Hook 2.6, Charge 1.8, Necklace of Fireballs 0.5'
]
[
  {
    dagger: 0.85,
    shortsword: 2.25,
    disengage: 1.57,
    fasthands: 0.83,
    hide: 1.39
  },
  { charge: 0.43, surge: 1, sword: 3.59, wind: 0.96 }
] 1232.1s
```

## מול Wizard, קשה

```
rogue leads in HP%
┌─────────┬───────┬───────┬─────────┬─────────┬─────┐
│ (index) │ round │ games │ fighter │ pct     │ tie │
├─────────┼───────┼───────┼─────────┼─────────┼─────┤
│ 0       │ 2     │ 600   │ 183     │ '30.5%' │ 47  │
│ 1       │ 4     │ 595   │ 233     │ '39.2%' │ 1   │
│ 2       │ 6     │ 578   │ 217     │ '37.5%' │ 0   │
│ 3       │ 8     │ 523   │ 221     │ '42.3%' │ 0   │
└─────────┴───────┴───────┴─────────┴─────────┴─────┘
{
  pair: 'rogue-wizard',
  games: 600,
  unfinished: 0,
  winA: '52.2%',
  firstWin: '50.5%',
  firstA: '52.7%',
  firstB: '48.3%',
  rounds: 'avg 10.2, p10 8, median 10, p90 13, max 16',
  reach10: '69.5%',
  turnsPerGame: '19.8',
  actionsPerTurn: '1.61',
  cardsPerTurn: '0.98',
  winnerHp: '51',
  dmg: 'rogue 122, wizard 108',
  endDist: '1: 31.6%, 2: 34.0%, 3: 22.5%, 4: 12.0%',
  zones: 'wall 0.24, web 0.85, cloud 0.55, caltrops 0.70',
  coverTurns: '35.6%',
  coverPerGame: '3.48',
  coverMedian: 3,
  games2: '78.2%',
  noAttack: '5.1%'
}
cover rogue {"endTotal":"20.2%","endHalf":"14.8%","split":"30.6%","peek":"9.3%","blocked":0.91,"gaveUp":0.26,"noAttack":"3.8%","savedAC":0.15,"savedDEX":0.04,"hider":"9.8%","hiderWin":"44.1%"}
cover wizard {"endTotal":"21.1%","endHalf":"15.1%","split":"9.3%","peek":"12.3%","blocked":2.27,"gaveUp":0.83,"noAttack":"6.4%","savedAC":0.12,"savedDEX":0,"hider":"11.5%","hiderWin":"43.5%"}
move rogue {
  moved: '84.0%',
  closer: '36.1%',
  away: '20.3%',
  kept: '56.4%',
  opp: '0.71',
  runner: '0.0%',
  runnerWin: '-'
}
move wizard {
  moved: '81.7%',
  closer: '23.6%',
  away: '18.6%',
  kept: '56.3%',
  opp: '0.94',
  runner: '0.0%',
  runnerWin: '-'
}
rogue {
  stuck: '2.5%',
  allLocked: '1.2%',
  onlyReaction: '1.6%',
  noCardPlayed: '27.5%',
  byLevel: '8 0 2 6 4 2 0 1 0 1',
  maxHand: 10
}
wizard {
  stuck: '7.2%',
  allLocked: '0.5%',
  onlyReaction: '10.1%',
  noCardPlayed: '25.7%',
  byLevel: '8 8 2 10 1 14 0 1 0 23',
  maxHand: 10
}
hide {
  hid: '24.1%',
  idle: '1.4%',
  perGame: '3.75',
  after: '34.1%',
  far: '17.7%',
  near: '48.2%'
}
adjacent 31.6%
┌─────────┬─────────────┬───────┬─────────┬─────────┬─────────┐
│ (index) │ wall        │ games │ fighter │ near    │ noAtk   │
├─────────┼─────────────┼───────┼─────────┼─────────┼─────────┤
│ 0       │ '5 9 10 14' │ 94    │ '44.7%' │ '28.4%' │ '20.4%' │
│ 1       │ '6 9 10 13' │ 90    │ '57.8%' │ '29.2%' │ '18.3%' │
│ 2       │ '4 6 13 15' │ 72    │ '56.9%' │ '35.7%' │ '8.8%'  │
│ 3       │ '5 7 12 14' │ 80    │ '51.3%' │ '37.2%' │ '8.6%'  │
└─────────┴─────────────┴───────┴─────────┴─────────┴─────────┘
turns without attack 13.6% / 12.5%
bolt 6.0% 38.3% 55.7% 0.0% | uncanny 30.5% 41.5% 28.0% 0.0% 
  outdark 28.0%, greaterinv 52.7%, reflexes 36.0%, slaying 34.8%
missile 5.2% 44.8% 50.0% 0.0% | shieldspell 21.7% 47.8% 30.5% 0.0% | thunderwave 19.5% 50.3% 30.2% 0.0% | misty 16.0% 53.0% 31.0% 0.0% 
  wall 24.7%, handcard 27.5%, cloudkill 49.5%, cone 37.2%, conjure 28.3%
┌─────────┬───────────────┬─────┬───────┬───────────────┬────────┬───────────┐
│ (index) │ id            │ lvl │ drawn │ playedIfDrawn │ impact │ winPlayed │
├─────────┼───────────────┼─────┼───────┼───────────────┼────────┼───────────┤
│ 0       │ 'steady'      │ 1   │ 494   │ 57            │ 4.6    │ 56.2      │
│ 1       │ 'bolt'        │ 1   │ 585   │ 96            │ -5.3   │ 52.1      │
│ 2       │ 'cutpurse'    │ 2   │ 504   │ 75            │ -7.8   │ 50.7      │
│ 3       │ 'hitrun'      │ 2   │ 496   │ 73            │ -3.1   │ 53        │
│ 4       │ 'shadowstep'  │ 2   │ 507   │ 94            │ 1.3    │ 50.6      │
│ 5       │ 'caltropsC'   │ 2   │ 494   │ 93            │ 5.1    │ 54.3      │
│ 6       │ 'trip'        │ 3   │ 445   │ 75            │ -7.2   │ 49.9      │
│ 7       │ 'serpent'     │ 3   │ 439   │ 80            │ 9.5    │ 59.7      │
│ 8       │ 'powder'      │ 4   │ 435   │ 68            │ 5.1    │ 55.3      │
│ 9       │ 'uncanny'     │ 5   │ 548   │ 76            │ -8.1   │ 50.4      │
│ 10      │ 'pillarfall'  │ 6   │ 449   │ 59            │ -4.7   │ 51.9      │
│ 11      │ 'venomdagger' │ 6   │ 444   │ 66            │ -3.4   │ 55        │
│ 12      │ 'pinning'     │ 7   │ 432   │ 77            │ -1.8   │ 54.5      │
│ 13      │ 'smokebottle' │ 7   │ 451   │ 89            │ 9.6    │ 54        │
│ 14      │ 'outdark'     │ 8   │ 439   │ 38            │ 9      │ 63.1      │
│ 15      │ 'greaterinv'  │ 9   │ 427   │ 74            │ -6.1   │ 57        │
│ 16      │ 'reflexes'    │ 10  │ 430   │ 50            │ 2.6    │ 64.4      │
│ 17      │ 'slaying'     │ 10  │ 442   │ 47            │ -5.3   │ 65.1      │
└─────────┴───────────────┴─────┴───────┴───────────────┴────────┴───────────┘
┌─────────┬───────────────┬─────┬───────┬───────────────┬────────┬───────────┐
│ (index) │ id            │ lvl │ drawn │ playedIfDrawn │ impact │ winPlayed │
├─────────┼───────────────┼─────┼───────┼───────────────┼────────┼───────────┤
│ 0       │ 'missile'     │ 1   │ 590   │ 96            │ 1.1    │ 48        │
│ 1       │ 'shieldspell' │ 1   │ 582   │ 81            │ -9.7   │ 48.1      │
│ 2       │ 'thunderwave' │ 2   │ 581   │ 83            │ -10.1  │ 47.4      │
│ 3       │ 'misty'       │ 3   │ 550   │ 92            │ -1.5   │ 47.2      │
│ 4       │ 'scorching'   │ 3   │ 453   │ 71            │ -6.9   │ 47.8      │
│ 5       │ 'web'         │ 4   │ 450   │ 84            │ 1.1    │ 48.4      │
│ 6       │ 'fireball'    │ 5   │ 441   │ 71            │ 6.6    │ 53.4      │
│ 7       │ 'mirror'      │ 5   │ 435   │ 85            │ 3.1    │ 46.9      │
│ 8       │ 'vampiric'    │ 6   │ 448   │ 60            │ 2.7    │ 52        │
│ 9       │ 'slowcard'    │ 6   │ 429   │ 84            │ -2     │ 47        │
│ 10      │ 'fireshield'  │ 7   │ 438   │ 79            │ -6.8   │ 48.9      │
│ 11      │ 'wall'        │ 8   │ 448   │ 33            │ -8.2   │ 37.2      │
│ 12      │ 'handcard'    │ 9   │ 452   │ 37            │ -5.2   │ 44.8      │
│ 13      │ 'cloudkill'   │ 9   │ 440   │ 68            │ 11.1   │ 62        │
│ 14      │ 'cone'        │ 10  │ 457   │ 49            │ 2.5    │ 69.5      │
│ 15      │ 'conjure'     │ 10  │ 448   │ 38            │ -0.9   │ 62.9      │
└─────────┴───────────────┴─────┴───────┴───────────────┴────────┴───────────┘
dmgBy [
  'Shortsword 23.3, Dagger 16.2, Aimed Bolt 15.2, Arrow of Slaying 10.8, Pinning Shot 10.1, Dagger of Venom 8.8, Out of the Dark 8.5, Hit and Run 6.8, Serpent Venom 6.4, Cutpurse 5.9, Falling Pillar 5.4, Venom 3.2, Trip 1.7',
  'Cloudkill 17.1, Magic Missile 15.5, Cone of Cold 13.0, Fire Bolt 11.6, Thunderwave 11.5, Fireball 9.1, Scorching Ray 5.8, Shocking Grasp 5.1, Ray of Frost 5.0, Elemental 3.7, Vampiric Touch 2.8, Clenched Fist 2.5, Arcane Hand 2.1, Fire Shield 1.7, Wall of Fire 1.5, Quarterstaff 0.4'
]
[
  {
    dagger: 1.59,
    hide: 1.79,
    shortsword: 1.82,
    fasthands: 0.92,
    disengage: 1.66
  },
  {
    firebolt: 2.12,
    frostray: 1.07,
    recovery: 0.97,
    shock: 0.31,
    fist: 0.33
  }
] 1303.2s
```
