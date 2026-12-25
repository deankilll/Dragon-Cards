# דוח איזון, גרסה 0.9.2

Rogue עם 40 HP בהתחלה. 600 משחקים בכל תא. ניצחונות של Rogue. היעד: 45-55%.

| | 0.9.1 (45 HP) | 0.9.2 (40 HP) | הסתתרות בלי התקפה |
|---|---|---|---|
| מול Fighter, רגיל | 57.8% | 54.2% | 0.0% |
| מול Wizard, רגיל | 58.7% | 53.2% | 0.0% |
| מול Fighter, קשה | 53.7% | 47.0% | 1.1% |
| מול Wizard, קשה | 52.2% | 47.0% | 1.4% |

## מול Fighter, רגיל

```
rogue leads in HP%
┌─────────┬───────┬───────┬─────────┬─────────┬─────┐
│ (index) │ round │ games │ fighter │ pct     │ tie │
├─────────┼───────┼───────┼─────────┼─────────┼─────┤
│ 0       │ 2     │ 600   │ 269     │ '44.8%' │ 27  │
│ 1       │ 4     │ 598   │ 215     │ '36.0%' │ 3   │
│ 2       │ 6     │ 546   │ 191     │ '35.0%' │ 0   │
│ 3       │ 8     │ 455   │ 232     │ '51.0%' │ 0   │
└─────────┴───────┴───────┴─────────┴─────────┴─────┘
{
  pair: 'rogue-fighter',
  games: 600,
  unfinished: 0,
  winA: '54.2%',
  firstWin: '52.2%',
  firstA: '56.3%',
  firstB: '48.0%',
  rounds: 'avg 9.3, p10 7, median 10, p90 11, max 16',
  reach10: '52.7%',
  turnsPerGame: '18.1',
  actionsPerTurn: '1.71',
  cardsPerTurn: '1.08',
  winnerHp: '48',
  dmg: 'rogue 140, fighter 94',
  endDist: '1: 60.8%, 2: 12.5%, 3: 12.8%, 4: 13.8%',
  zones: 'wall 0.00, web 0.00, cloud 0.00, caltrops 0.00',
  coverTurns: '15.7%',
  coverPerGame: '0.92',
  coverMedian: 1,
  games2: '19.8%',
  noAttack: '5.0%'
}
cover rogue {"endTotal":"11.1%","endHalf":"7.0%","split":"10.9%","peek":"8.1%","blocked":0.26,"gaveUp":0.05,"noAttack":"5.0%","savedAC":0.03,"savedDEX":0.01,"hider":"2.7%","hiderWin":"43.8%"}
cover fighter {"endTotal":"9.0%","endHalf":"4.1%","split":"7.4%","peek":"3.3%","blocked":0.59,"gaveUp":0.19,"noAttack":"5.0%","savedAC":0.04,"savedDEX":0,"hider":"0.7%","hiderWin":"25.0%"}
move rogue {
  moved: '48.2%',
  closer: '17.8%',
  away: '19.1%',
  kept: '28.4%',
  opp: '0.00',
  runner: '0.0%',
  runnerWin: '-'
}
move fighter {
  moved: '44.2%',
  closer: '26.4%',
  away: '5.2%',
  kept: '8.4%',
  opp: '0.09',
  runner: '0.0%',
  runnerWin: '-'
}
rogue {
  stuck: '4.6%',
  allLocked: '2.5%',
  onlyReaction: '3.5%',
  noCardPlayed: '18.3%',
  byLevel: '7 1 6 13 6 3 1 3 0 1',
  maxHand: 10
}
fighter {
  stuck: '5.2%',
  allLocked: '3.9%',
  onlyReaction: '2.8%',
  noCardPlayed: '22.0%',
  byLevel: '12 0 3 2 4 13 10 2 0 4',
  maxHand: 10
}
hide {
  hid: '13.8%',
  idle: '0.0%',
  perGame: '5.31',
  after: '19.4%',
  far: '9.8%',
  near: '70.8%'
}
adjacent 60.8%
┌─────────┬─────────────┬───────┬─────────┬─────────┬────────┐
│ (index) │ wall        │ games │ fighter │ near    │ noAtk  │
├─────────┼─────────────┼───────┼─────────┼─────────┼────────┤
│ 0       │ '5 9 10 14' │ 114   │ '58.8%' │ '62.1%' │ '7.5%' │
│ 1       │ '6 9 10 13' │ 107   │ '56.1%' │ '65.7%' │ '5.7%' │
│ 2       │ '4 6 13 15' │ 70    │ '50.0%' │ '62.5%' │ '2.3%' │
│ 3       │ '5 7 12 14' │ 76    │ '57.9%' │ '61.0%' │ '4.6%' │
└─────────┴─────────────┴───────┴─────────┴─────────┴────────┘
turns without attack 5.1% / 13.3%
bolt 11.0% 45.0% 44.0% 0.0% | uncanny 15.8% 42.7% 41.5% 0.0% 
  outdark 13.0%, greaterinv 47.7%, reflexes 22.8%, slaying 33.5%
handaxe 3.0% 37.8% 59.0% 0.2% | brace 5.5% 33.5% 61.0% 0.0% | potion 15.0% 46.5% 38.5% 0.0% | javelins 16.8% 51.0% 32.2% 0.0% 
  speed 50.2%, necklace 9.7%, giantstr 45.2%, skull 43.3%, vorpal 18.0%, onslaught 22.5%
┌─────────┬───────────────┬─────┬───────┬───────────────┬────────┬───────────┐
│ (index) │ id            │ lvl │ drawn │ playedIfDrawn │ impact │ winPlayed │
├─────────┼───────────────┼─────┼───────┼───────────────┼────────┼───────────┤
│ 0       │ 'steady'      │ 1   │ 480   │ 93            │ -1.5   │ 53.7      │
│ 1       │ 'bolt'        │ 1   │ 582   │ 92            │ -13.5  │ 53.6      │
│ 2       │ 'cutpurse'    │ 2   │ 486   │ 94            │ 2.5    │ 56.1      │
│ 3       │ 'hitrun'      │ 2   │ 471   │ 94            │ 2.5    │ 55.9      │
│ 4       │ 'shadowstep'  │ 2   │ 505   │ 95            │ -7.8   │ 53.6      │
│ 5       │ 'caltropsC'   │ 2   │ 484   │ 94            │ -6.4   │ 53.1      │
│ 6       │ 'trip'        │ 3   │ 402   │ 89            │ -6.9   │ 51.7      │
│ 7       │ 'serpent'     │ 3   │ 398   │ 98            │ 7.4    │ 56        │
│ 8       │ 'powder'      │ 4   │ 401   │ 89            │ -8.1   │ 52.9      │
│ 9       │ 'uncanny'     │ 5   │ 529   │ 95            │ 2.3    │ 54.7      │
│ 10      │ 'pillarfall'  │ 6   │ 425   │ 55            │ -8.8   │ 51.1      │
│ 11      │ 'venomdagger' │ 6   │ 421   │ 91            │ -0.9   │ 54        │
│ 12      │ 'pinning'     │ 7   │ 423   │ 47            │ 5.3    │ 66.3      │
│ 13      │ 'smokebottle' │ 7   │ 421   │ 88            │ 7.8    │ 57.6      │
│ 14      │ 'outdark'     │ 8   │ 413   │ 19            │ -4.9   │ 66.7      │
│ 15      │ 'greaterinv'  │ 9   │ 389   │ 74            │ 6      │ 67.5      │
│ 16      │ 'reflexes'    │ 10  │ 423   │ 32            │ 2.3    │ 65        │
│ 17      │ 'slaying'     │ 10  │ 399   │ 50            │ 2.6    │ 73.6      │
└─────────┴───────────────┴─────┴───────┴───────────────┴────────┴───────────┘
┌─────────┬───────────────┬─────┬───────┬───────────────┬────────┬───────────┐
│ (index) │ id            │ lvl │ drawn │ playedIfDrawn │ impact │ winPlayed │
├─────────┼───────────────┼─────┼───────┼───────────────┼────────┼───────────┤
│ 0       │ 'handaxe'     │ 1   │ 590   │ 99            │ 0.1    │ 45.4      │
│ 1       │ 'heavy'       │ 1   │ 493   │ 95            │ -1     │ 46.7      │
│ 2       │ 'hook'        │ 2   │ 514   │ 95            │ 1.4    │ 45.8      │
│ 3       │ 'brace'       │ 2   │ 578   │ 98            │ 0.6    │ 45.7      │
│ 4       │ 'slam'        │ 3   │ 417   │ 85            │ -5.8   │ 45.9      │
│ 5       │ 'potion'      │ 3   │ 523   │ 98            │ -0.8   │ 47.1      │
│ 6       │ 'net'         │ 4   │ 415   │ 86            │ 0.9    │ 48.7      │
│ 7       │ 'javelins'    │ 4   │ 553   │ 90            │ 8.7    │ 46.9      │
│ 8       │ 'flametongue' │ 5   │ 429   │ 94            │ -2.9   │ 50.4      │
│ 9       │ 'leapcard'    │ 7   │ 409   │ 33            │ 4.3    │ 41.9      │
│ 10      │ 'speed'       │ 8   │ 375   │ 80            │ 0.6    │ 47.5      │
│ 11      │ 'necklace'    │ 8   │ 408   │ 14            │ -0.7   │ 37.9      │
│ 12      │ 'giantstr'    │ 9   │ 409   │ 66            │ -1.8   │ 49.8      │
│ 13      │ 'skull'       │ 9   │ 404   │ 64            │ 4.5    │ 53.5      │
│ 14      │ 'vorpal'      │ 10  │ 407   │ 27            │ -2.4   │ 54.6      │
│ 15      │ 'onslaught'   │ 10  │ 410   │ 33            │ 0.4    │ 57.8      │
└─────────┴───────────────┴─────┴───────┴───────────────┴────────┴───────────┘
dmgBy [
  'Shortsword 45.3, Aimed Bolt 13.7, Dagger of Venom 12.7, Arrow of Slaying 11.8, Serpent Venom 9.0, Cutpurse 8.8, Pinning Shot 8.4, Hit and Run 7.9, Falling Pillar 6.1, Out of the Dark 5.3, Dagger 4.8, Venom 4.7, Trip 1.3',
  'Longsword 57.1, Twin Javelins 8.6, Skullsplitter 7.2, Heavy Strike 5.1, Handaxe 4.7, Shield Slam 4.4, Vorpal Sword 4.2, Chain Hook 2.6, Necklace of Fireballs 0.4, Charge 0.2'
]
[
  {
    dagger: 0.61,
    shortsword: 2.82,
    disengage: 0.76,
    hide: 0.46,
    fasthands: 0.02
  },
  { sword: 4.62, surge: 1, wind: 0.99, charge: 0.04 }
] 1.1s
```

## מול Wizard, רגיל

```
rogue leads in HP%
┌─────────┬───────┬───────┬─────────┬─────────┬─────┐
│ (index) │ round │ games │ fighter │ pct     │ tie │
├─────────┼───────┼───────┼─────────┼─────────┼─────┤
│ 0       │ 2     │ 600   │ 183     │ '30.5%' │ 7   │
│ 1       │ 4     │ 598   │ 230     │ '38.5%' │ 11  │
│ 2       │ 6     │ 548   │ 209     │ '38.1%' │ 1   │
│ 3       │ 8     │ 483   │ 192     │ '39.8%' │ 0   │
└─────────┴───────┴───────┴─────────┴─────────┴─────┘
{
  pair: 'rogue-wizard',
  games: 600,
  unfinished: 0,
  winA: '53.2%',
  firstWin: '52.5%',
  firstA: '55.7%',
  firstB: '49.3%',
  rounds: 'avg 9.7, p10 7, median 10, p90 12, max 17',
  reach10: '61.8%',
  turnsPerGame: '18.9',
  actionsPerTurn: '1.54',
  cardsPerTurn: '1.04',
  winnerHp: '47',
  dmg: 'rogue 124, wizard 100',
  endDist: '1: 50.0%, 2: 22.7%, 3: 20.0%, 4: 7.3%',
  zones: 'wall 0.52, web 0.60, cloud 0.41, caltrops 0.01',
  coverTurns: '23.0%',
  coverPerGame: '2.02',
  coverMedian: 1,
  games2: '48.2%',
  noAttack: '5.0%'
}
cover rogue {"endTotal":"10.8%","endHalf":"9.2%","split":"5.9%","peek":"6.1%","blocked":0.58,"gaveUp":0.09,"noAttack":"5.4%","savedAC":0.05,"savedDEX":0.04,"hider":"1.3%","hiderWin":"37.5%"}
cover wizard {"endTotal":"17.2%","endHalf":"8.8%","split":"0.8%","peek":"12.2%","blocked":1.29,"gaveUp":0.48,"noAttack":"4.6%","savedAC":0.04,"savedDEX":0,"hider":"3.0%","hiderWin":"55.6%"}
move rogue {
  moved: '61.6%',
  closer: '35.8%',
  away: '14.7%',
  kept: '30.8%',
  opp: '0.00',
  runner: '0.0%',
  runnerWin: '-'
}
move wizard {
  moved: '37.7%',
  closer: '14.3%',
  away: '10.0%',
  kept: '41.2%',
  opp: '0.13',
  runner: '0.0%',
  runnerWin: '-'
}
rogue {
  stuck: '2.9%',
  allLocked: '1.7%',
  onlyReaction: '3.3%',
  noCardPlayed: '18.9%',
  byLevel: '8 2 2 6 4 4 0 1 0 1',
  maxHand: 10
}
wizard {
  stuck: '7.9%',
  allLocked: '0.7%',
  onlyReaction: '8.8%',
  noCardPlayed: '22.5%',
  byLevel: '6 14 2 11 1 11 0 2 0 30',
  maxHand: 10
}
hide {
  hid: '19.2%',
  idle: '0.0%',
  perGame: '3.97',
  after: '28.6%',
  far: '15.4%',
  near: '56.0%'
}
adjacent 50.0%
┌─────────┬─────────────┬───────┬─────────┬─────────┬─────────┐
│ (index) │ wall        │ games │ fighter │ near    │ noAtk   │
├─────────┼─────────────┼───────┼─────────┼─────────┼─────────┤
│ 0       │ '5 9 10 14' │ 112   │ '49.1%' │ '47.8%' │ '10.2%' │
│ 1       │ '6 9 10 13' │ 116   │ '47.4%' │ '46.5%' │ '10.0%' │
│ 2       │ '4 6 13 15' │ 79    │ '58.2%' │ '56.5%' │ '3.1%'  │
│ 3       │ '5 7 12 14' │ 83    │ '55.4%' │ '54.3%' │ '2.7%'  │
└─────────┴─────────────┴───────┴─────────┴─────────┴─────────┘
turns without attack 6.4% / 7.4%
bolt 9.2% 40.7% 50.2% 0.0% | uncanny 32.2% 43.3% 24.5% 0.0% 
  outdark 21.0%, greaterinv 53.2%, reflexes 29.7%, slaying 38.8%
missile 4.3% 40.7% 55.0% 0.0% | shieldspell 23.2% 49.5% 27.3% 0.0% | thunderwave 8.5% 43.0% 48.5% 0.0% | misty 47.0% 40.3% 12.7% 0.0% 
  wall 51.7%, handcard 29.0%, cloudkill 40.5%, cone 26.8%, conjure 29.5%
┌─────────┬───────────────┬─────┬───────┬───────────────┬────────┬───────────┐
│ (index) │ id            │ lvl │ drawn │ playedIfDrawn │ impact │ winPlayed │
├─────────┼───────────────┼─────┼───────┼───────────────┼────────┼───────────┤
│ 0       │ 'steady'      │ 1   │ 487   │ 86            │ 8.3    │ 55.7      │
│ 1       │ 'bolt'        │ 1   │ 582   │ 94            │ -16.5  │ 52.5      │
│ 2       │ 'cutpurse'    │ 2   │ 504   │ 93            │ 4.3    │ 55        │
│ 3       │ 'hitrun'      │ 2   │ 487   │ 85            │ 1.4    │ 53.3      │
│ 4       │ 'shadowstep'  │ 2   │ 500   │ 95            │ -0.1   │ 54        │
│ 5       │ 'caltropsC'   │ 2   │ 497   │ 94            │ 2.2    │ 53.8      │
│ 6       │ 'trip'        │ 3   │ 419   │ 92            │ -3.4   │ 54.1      │
│ 7       │ 'serpent'     │ 3   │ 419   │ 95            │ -5.6   │ 54.9      │
│ 8       │ 'powder'      │ 4   │ 421   │ 86            │ -5.4   │ 51.4      │
│ 9       │ 'uncanny'     │ 5   │ 542   │ 75            │ 3      │ 53.8      │
│ 10      │ 'pillarfall'  │ 6   │ 437   │ 48            │ 9      │ 55.7      │
│ 11      │ 'venomdagger' │ 6   │ 427   │ 89            │ -4.4   │ 54.2      │
│ 12      │ 'pinning'     │ 7   │ 428   │ 61            │ -6.1   │ 57.4      │
│ 13      │ 'smokebottle' │ 7   │ 437   │ 89            │ -3.4   │ 54        │
│ 14      │ 'outdark'     │ 8   │ 409   │ 31            │ 2.4    │ 61.9      │
│ 15      │ 'greaterinv'  │ 9   │ 398   │ 80            │ 2.2    │ 58        │
│ 16      │ 'reflexes'    │ 10  │ 413   │ 43            │ -3.8   │ 64.6      │
│ 17      │ 'slaying'     │ 10  │ 433   │ 54            │ 3.8    │ 76        │
└─────────┴───────────────┴─────┴───────┴───────────────┴────────┴───────────┘
┌─────────┬───────────────┬─────┬───────┬───────────────┬────────┬───────────┐
│ (index) │ id            │ lvl │ drawn │ playedIfDrawn │ impact │ winPlayed │
├─────────┼───────────────┼─────┼───────┼───────────────┼────────┼───────────┤
│ 0       │ 'missile'     │ 1   │ 590   │ 97            │ 0.4    │ 46.9      │
│ 1       │ 'shieldspell' │ 1   │ 573   │ 80            │ 7.4    │ 46        │
│ 2       │ 'thunderwave' │ 2   │ 578   │ 95            │ 3.2    │ 46.3      │
│ 3       │ 'misty'       │ 3   │ 540   │ 59            │ -8.3   │ 46.2      │
│ 4       │ 'scorching'   │ 3   │ 421   │ 63            │ -0.9   │ 48.1      │
│ 5       │ 'web'         │ 4   │ 438   │ 84            │ -12.4  │ 42.3      │
│ 6       │ 'fireball'    │ 5   │ 437   │ 71            │ 4.9    │ 50.5      │
│ 7       │ 'mirror'      │ 5   │ 418   │ 73            │ 6.3    │ 50        │
│ 8       │ 'vampiric'    │ 6   │ 430   │ 77            │ -3.2   │ 48.6      │
│ 9       │ 'slowcard'    │ 6   │ 415   │ 85            │ -4.6   │ 47.5      │
│ 10      │ 'fireshield'  │ 7   │ 418   │ 84            │ -2.6   │ 47.6      │
│ 11      │ 'wall'        │ 8   │ 438   │ 71            │ -7.3   │ 48.7      │
│ 12      │ 'handcard'    │ 9   │ 433   │ 40            │ 6.1    │ 42        │
│ 13      │ 'cloudkill'   │ 9   │ 423   │ 57            │ 8.8    │ 62.1      │
│ 14      │ 'cone'        │ 10  │ 443   │ 36            │ 4.4    │ 73.9      │
│ 15      │ 'conjure'     │ 10  │ 420   │ 42            │ 1.2    │ 57.1      │
└─────────┴───────────────┴─────┴───────┴───────────────┴────────┴───────────┘
dmgBy [
  'Shortsword 30.9, Arrow of Slaying 15.2, Aimed Bolt 11.7, Dagger of Venom 9.4, Pinning Shot 8.9, Dagger 8.3, Serpent Venom 7.7, Cutpurse 7.4, Hit and Run 7.3, Out of the Dark 6.7, Falling Pillar 5.3, Venom 3.8, Trip 1.8',
  'Magic Missile 15.8, Thunderwave 15.0, Cloudkill 12.8, Fireball 9.9, Cone of Cold 9.1, Fire Bolt 8.3, Shocking Grasp 5.7, Scorching Ray 4.6, Ray of Frost 4.2, Elemental 3.6, Vampiric Touch 3.1, Fire Shield 2.4, Wall of Fire 2.3, Clenched Fist 2.1, Arcane Hand 1.8'
]
[
  {
    dagger: 0.89,
    shortsword: 2.54,
    disengage: 0.51,
    hide: 1.03,
    fasthands: 0.13
  },
  {
    firebolt: 1.5,
    frostray: 0.95,
    recovery: 0.95,
    shock: 0.72,
    fist: 0.27
  }
] 1.3s
```

## מול Fighter, קשה

```
rogue leads in HP%
┌─────────┬───────┬───────┬─────────┬─────────┬─────┐
│ (index) │ round │ games │ fighter │ pct     │ tie │
├─────────┼───────┼───────┼─────────┼─────────┼─────┤
│ 0       │ 2     │ 600   │ 227     │ '37.8%' │ 105 │
│ 1       │ 4     │ 596   │ 217     │ '36.4%' │ 30  │
│ 2       │ 6     │ 535   │ 199     │ '37.2%' │ 1   │
│ 3       │ 8     │ 444   │ 192     │ '43.2%' │ 0   │
└─────────┴───────┴───────┴─────────┴─────────┴─────┘
{
  pair: 'rogue-fighter',
  games: 600,
  unfinished: 0,
  winA: '47.0%',
  firstWin: '51.0%',
  firstA: '48.0%',
  firstB: '54.0%',
  rounds: 'avg 9.2, p10 6, median 9, p90 11, max 16',
  reach10: '48.0%',
  turnsPerGame: '18.0',
  actionsPerTurn: '1.74',
  cardsPerTurn: '1.04',
  winnerHp: '54',
  dmg: 'rogue 131, fighter 95',
  endDist: '1: 43.3%, 2: 24.2%, 3: 18.0%, 4: 14.5%',
  zones: 'wall 0.00, web 0.00, cloud 0.00, caltrops 0.64',
  coverTurns: '33.5%',
  coverPerGame: '1.95',
  coverMedian: 1,
  games2: '49.8%',
  noAttack: '3.3%'
}
cover rogue {"endTotal":"24.8%","endHalf":"15.1%","split":"28.8%","peek":"14.0%","blocked":0.56,"gaveUp":0.13,"noAttack":"2.7%","savedAC":0.14,"savedDEX":0,"hider":"24.8%","hiderWin":"40.9%"}
cover fighter {"endTotal":"15.8%","endHalf":"11.3%","split":"21.7%","peek":"3.4%","blocked":1.15,"gaveUp":0.43,"noAttack":"3.9%","savedAC":0.1,"savedDEX":0,"hider":"4.7%","hiderWin":"35.7%"}
move rogue {
  moved: '78.6%',
  closer: '20.9%',
  away: '28.8%',
  kept: '54.2%',
  opp: '1.14',
  runner: '1.2%',
  runnerWin: '14.3%'
}
move fighter {
  moved: '87.7%',
  closer: '39.5%',
  away: '12.2%',
  kept: '27.1%',
  opp: '1.09',
  runner: '0.0%',
  runnerWin: '-'
}
rogue {
  stuck: '2.2%',
  allLocked: '1.1%',
  onlyReaction: '1.1%',
  noCardPlayed: '27.0%',
  byLevel: '7 0 1 5 2 2 1 1 0 2',
  maxHand: 10
}
fighter {
  stuck: '4.8%',
  allLocked: '3.3%',
  onlyReaction: '2.1%',
  noCardPlayed: '24.7%',
  byLevel: '13 0 3 2 3 11 9 1 0 5',
  maxHand: 10
}
hide {
  hid: '22.7%',
  idle: '1.1%',
  perGame: '4.95',
  after: '29.5%',
  far: '13.3%',
  near: '57.3%'
}
adjacent 43.3%
┌─────────┬─────────────┬───────┬─────────┬─────────┬─────────┐
│ (index) │ wall        │ games │ fighter │ near    │ noAtk   │
├─────────┼─────────────┼───────┼─────────┼─────────┼─────────┤
│ 0       │ '5 9 10 14' │ 119   │ '42.0%' │ '39.9%' │ '19.9%' │
│ 1       │ '6 9 10 13' │ 113   │ '50.4%' │ '38.0%' │ '18.7%' │
│ 2       │ '4 6 13 15' │ 100   │ '46.0%' │ '51.1%' │ '7.8%'  │
│ 3       │ '5 7 12 14' │ 118   │ '42.4%' │ '49.5%' │ '7.0%'  │
└─────────┴─────────────┴───────┴─────────┴─────────┴─────────┘
turns without attack 13.7% / 20.3%
bolt 12.0% 43.5% 44.5% 0.0% | uncanny 19.3% 46.5% 34.2% 0.0% 
  outdark 23.5%, greaterinv 42.3%, reflexes 24.0%, slaying 21.7%
handaxe 5.0% 39.7% 55.2% 0.2% | brace 6.7% 32.7% 60.7% 0.0% | potion 17.7% 46.2% 36.2% 0.0% | javelins 15.5% 53.2% 31.3% 0.0% 
  speed 50.0%, necklace 14.5%, giantstr 42.7%, skull 38.0%, vorpal 13.8%, onslaught 18.0%
┌─────────┬───────────────┬─────┬───────┬───────────────┬────────┬───────────┐
│ (index) │ id            │ lvl │ drawn │ playedIfDrawn │ impact │ winPlayed │
├─────────┼───────────────┼─────┼───────┼───────────────┼────────┼───────────┤
│ 0       │ 'steady'      │ 1   │ 481   │ 56            │ 3.7    │ 52.2      │
│ 1       │ 'bolt'        │ 1   │ 579   │ 91            │ 1.2    │ 49.1      │
│ 2       │ 'cutpurse'    │ 2   │ 487   │ 82            │ 7.5    │ 49.3      │
│ 3       │ 'hitrun'      │ 2   │ 484   │ 83            │ -6.7   │ 46.5      │
│ 4       │ 'shadowstep'  │ 2   │ 495   │ 94            │ -1.5   │ 49        │
│ 5       │ 'caltropsC'   │ 2   │ 487   │ 94            │ -9.7   │ 44.7      │
│ 6       │ 'trip'        │ 3   │ 390   │ 79            │ 1.3    │ 48.7      │
│ 7       │ 'serpent'     │ 3   │ 401   │ 86            │ 0.9    │ 50        │
│ 8       │ 'powder'      │ 4   │ 402   │ 81            │ -6.6   │ 44.8      │
│ 9       │ 'uncanny'     │ 5   │ 530   │ 91            │ -1.8   │ 48.3      │
│ 10      │ 'pillarfall'  │ 6   │ 415   │ 36            │ 3.6    │ 52.7      │
│ 11      │ 'venomdagger' │ 6   │ 408   │ 77            │ -3.6   │ 50        │
│ 12      │ 'pinning'     │ 7   │ 414   │ 71            │ -0.2   │ 54.3      │
│ 13      │ 'smokebottle' │ 7   │ 419   │ 86            │ 3.6    │ 52.6      │
│ 14      │ 'outdark'     │ 8   │ 413   │ 34            │ 3.9    │ 65.2      │
│ 15      │ 'greaterinv'  │ 9   │ 375   │ 68            │ -1.3   │ 56.3      │
│ 16      │ 'reflexes'    │ 10  │ 423   │ 34            │ 0.6    │ 63.2      │
│ 17      │ 'slaying'     │ 10  │ 394   │ 33            │ -1.7   │ 74.6      │
└─────────┴───────────────┴─────┴───────┴───────────────┴────────┴───────────┘
┌─────────┬───────────────┬─────┬───────┬───────────────┬────────┬───────────┐
│ (index) │ id            │ lvl │ drawn │ playedIfDrawn │ impact │ winPlayed │
├─────────┼───────────────┼─────┼───────┼───────────────┼────────┼───────────┤
│ 0       │ 'handaxe'     │ 1   │ 591   │ 96            │ 1.7    │ 52.6      │
│ 1       │ 'heavy'       │ 1   │ 495   │ 91            │ -9.4   │ 52.2      │
│ 2       │ 'hook'        │ 2   │ 510   │ 91            │ -6.3   │ 52.2      │
│ 3       │ 'brace'       │ 2   │ 573   │ 98            │ 10.3   │ 53.4      │
│ 4       │ 'slam'        │ 3   │ 407   │ 85            │ -1.3   │ 54.2      │
│ 5       │ 'potion'      │ 3   │ 521   │ 95            │ 3.4    │ 53.4      │
│ 6       │ 'net'         │ 4   │ 420   │ 86            │ -0.9   │ 50.7      │
│ 7       │ 'javelins'    │ 4   │ 544   │ 93            │ -1.6   │ 53.3      │
│ 8       │ 'flametongue' │ 5   │ 432   │ 93            │ 5.4    │ 59.3      │
│ 9       │ 'leapcard'    │ 7   │ 409   │ 68            │ -3.6   │ 49.3      │
│ 10      │ 'speed'       │ 8   │ 381   │ 79            │ 5.5    │ 56.3      │
│ 11      │ 'necklace'    │ 8   │ 415   │ 21            │ -7.7   │ 37.9      │
│ 12      │ 'giantstr'    │ 9   │ 415   │ 62            │ -0.2   │ 59.4      │
│ 13      │ 'skull'       │ 9   │ 392   │ 58            │ 6.9    │ 62.7      │
│ 14      │ 'vorpal'      │ 10  │ 412   │ 20            │ -1.3   │ 65.1      │
│ 15      │ 'onslaught'   │ 10  │ 395   │ 27            │ -2.4   │ 76.9      │
└─────────┴───────────────┴─────┴───────┴───────────────┴────────┴───────────┘
dmgBy [
  'Shortsword 34.1, Aimed Bolt 18.9, Pinning Shot 12.3, Dagger of Venom 10.3, Dagger 9.8, Out of the Dark 8.1, Cutpurse 7.9, Hit and Run 7.5, Arrow of Slaying 7.4, Serpent Venom 7.0, Venom 3.7, Falling Pillar 2.7, Trip 1.2',
  'Longsword 54.7, Twin Javelins 9.2, Skullsplitter 7.8, Heavy Strike 5.7, Handaxe 5.0, Shield Slam 4.6, Vorpal Sword 2.9, Chain Hook 2.7, Charge 1.8, Necklace of Fireballs 0.5'
]
[
  {
    dagger: 0.83,
    shortsword: 2.09,
    disengage: 1.49,
    hide: 1.41,
    fasthands: 0.83
  },
  { charge: 0.4, surge: 1, sword: 3.52, wind: 0.95 }
] 660.2s
```

## מול Wizard, קשה

```
rogue leads in HP%
┌─────────┬───────┬───────┬─────────┬─────────┬─────┐
│ (index) │ round │ games │ fighter │ pct     │ tie │
├─────────┼───────┼───────┼─────────┼─────────┼─────┤
│ 0       │ 2     │ 600   │ 161     │ '26.8%' │ 47  │
│ 1       │ 4     │ 595   │ 201     │ '33.8%' │ 12  │
│ 2       │ 6     │ 567   │ 205     │ '36.2%' │ 0   │
│ 3       │ 8     │ 504   │ 210     │ '41.7%' │ 0   │
└─────────┴───────┴───────┴─────────┴─────────┴─────┘
{
  pair: 'rogue-wizard',
  games: 600,
  unfinished: 0,
  winA: '47.0%',
  firstWin: '48.3%',
  firstA: '45.3%',
  firstB: '51.3%',
  rounds: 'avg 9.9, p10 8, median 10, p90 12, max 18',
  reach10: '65.0%',
  turnsPerGame: '19.4',
  actionsPerTurn: '1.61',
  cardsPerTurn: '0.98',
  winnerHp: '51',
  dmg: 'rogue 118, wizard 106',
  endDist: '1: 31.9%, 2: 34.0%, 3: 22.4%, 4: 11.7%',
  zones: 'wall 0.25, web 0.82, cloud 0.53, caltrops 0.69',
  coverTurns: '34.9%',
  coverPerGame: '3.33',
  coverMedian: 3,
  games2: '76.3%',
  noAttack: '4.9%'
}
cover rogue {"endTotal":"19.8%","endHalf":"15.0%","split":"30.7%","peek":"8.9%","blocked":0.85,"gaveUp":0.24,"noAttack":"3.5%","savedAC":0.14,"savedDEX":0.03,"hider":"10.2%","hiderWin":"32.8%"}
cover wizard {"endTotal":"19.9%","endHalf":"15.1%","split":"9.6%","peek":"11.6%","blocked":2.18,"gaveUp":0.77,"noAttack":"6.3%","savedAC":0.12,"savedDEX":0,"hider":"10.8%","hiderWin":"44.6%"}
move rogue {
  moved: '83.9%',
  closer: '36.3%',
  away: '20.2%',
  kept: '56.4%',
  opp: '0.73',
  runner: '0.2%',
  runnerWin: '0.0%'
}
move wizard {
  moved: '82.3%',
  closer: '23.9%',
  away: '18.2%',
  kept: '56.6%',
  opp: '0.95',
  runner: '0.0%',
  runnerWin: '-'
}
rogue {
  stuck: '2.5%',
  allLocked: '1.2%',
  onlyReaction: '1.5%',
  noCardPlayed: '27.2%',
  byLevel: '8 0 2 6 4 2 0 1 0 1',
  maxHand: 10
}
wizard {
  stuck: '7.1%',
  allLocked: '0.5%',
  onlyReaction: '9.8%',
  noCardPlayed: '25.5%',
  byLevel: '8 8 2 11 1 14 0 1 0 24',
  maxHand: 10
}
hide {
  hid: '23.6%',
  idle: '1.4%',
  perGame: '3.65',
  after: '32.7%',
  far: '17.4%',
  near: '49.8%'
}
adjacent 31.9%
┌─────────┬─────────────┬───────┬─────────┬─────────┬─────────┐
│ (index) │ wall        │ games │ fighter │ near    │ noAtk   │
├─────────┼─────────────┼───────┼─────────┼─────────┼─────────┤
│ 0       │ '5 9 10 14' │ 95    │ '41.1%' │ '29.2%' │ '20.8%' │
│ 1       │ '6 9 10 13' │ 104   │ '47.1%' │ '30.8%' │ '16.8%' │
│ 2       │ '4 6 13 15' │ 75    │ '46.7%' │ '36.2%' │ '9.6%'  │
│ 3       │ '5 7 12 14' │ 79    │ '43.0%' │ '38.9%' │ '7.9%'  │
└─────────┴─────────────┴───────┴─────────┴─────────┴─────────┘
turns without attack 13.7% / 11.7%
bolt 6.3% 39.8% 53.8% 0.0% | uncanny 32.3% 43.2% 24.5% 0.0% 
  outdark 24.7%, greaterinv 50.3%, reflexes 35.0%, slaying 33.0%
missile 5.3% 45.5% 49.2% 0.0% | shieldspell 23.2% 45.8% 31.0% 0.0% | thunderwave 18.5% 49.0% 32.5% 0.0% | misty 16.3% 52.5% 31.2% 0.0% 
  wall 26.2%, handcard 25.0%, cloudkill 47.7%, cone 36.2%, conjure 23.8%
┌─────────┬───────────────┬─────┬───────┬───────────────┬────────┬───────────┐
│ (index) │ id            │ lvl │ drawn │ playedIfDrawn │ impact │ winPlayed │
├─────────┼───────────────┼─────┼───────┼───────────────┼────────┼───────────┤
│ 0       │ 'steady'      │ 1   │ 481   │ 60            │ 2.6    │ 53.6      │
│ 1       │ 'bolt'        │ 1   │ 587   │ 96            │ 4      │ 47.2      │
│ 2       │ 'cutpurse'    │ 2   │ 498   │ 76            │ 5.4    │ 50        │
│ 3       │ 'hitrun'      │ 2   │ 489   │ 71            │ 1.4    │ 51        │
│ 4       │ 'shadowstep'  │ 2   │ 500   │ 94            │ -6.4   │ 46.5      │
│ 5       │ 'caltropsC'   │ 2   │ 495   │ 93            │ -2.4   │ 47.9      │
│ 6       │ 'trip'        │ 3   │ 428   │ 78            │ 0      │ 48.8      │
│ 7       │ 'serpent'     │ 3   │ 417   │ 82            │ 7.4    │ 52.1      │
│ 8       │ 'powder'      │ 4   │ 433   │ 70            │ -8.4   │ 49.3      │
│ 9       │ 'uncanny'     │ 5   │ 545   │ 74            │ -8.1   │ 46.1      │
│ 10      │ 'pillarfall'  │ 6   │ 442   │ 56            │ 5.8    │ 50.6      │
│ 11      │ 'venomdagger' │ 6   │ 442   │ 69            │ -6.4   │ 52.5      │
│ 12      │ 'pinning'     │ 7   │ 440   │ 71            │ 4.6    │ 52.4      │
│ 13      │ 'smokebottle' │ 7   │ 449   │ 89            │ 4.9    │ 49.9      │
│ 14      │ 'outdark'     │ 8   │ 424   │ 35            │ 4.1    │ 56.1      │
│ 15      │ 'greaterinv'  │ 9   │ 409   │ 74            │ -1.5   │ 54.6      │
│ 16      │ 'reflexes'    │ 10  │ 434   │ 48            │ -0.1   │ 65.2      │
│ 17      │ 'slaying'     │ 10  │ 433   │ 46            │ -6.8   │ 65.7      │
└─────────┴───────────────┴─────┴───────┴───────────────┴────────┴───────────┘
┌─────────┬───────────────┬─────┬───────┬───────────────┬────────┬───────────┐
│ (index) │ id            │ lvl │ drawn │ playedIfDrawn │ impact │ winPlayed │
├─────────┼───────────────┼─────┼───────┼───────────────┼────────┼───────────┤
│ 0       │ 'missile'     │ 1   │ 589   │ 96            │ -2.3   │ 53        │
│ 1       │ 'shieldspell' │ 1   │ 577   │ 80            │ -8.1   │ 51.8      │
│ 2       │ 'thunderwave' │ 2   │ 578   │ 85            │ -0.1   │ 53.8      │
│ 3       │ 'misty'       │ 3   │ 554   │ 91            │ 1.5    │ 53.6      │
│ 4       │ 'scorching'   │ 3   │ 446   │ 72            │ -2.7   │ 53.4      │
│ 5       │ 'web'         │ 4   │ 448   │ 83            │ -3.2   │ 52        │
│ 6       │ 'fireball'    │ 5   │ 439   │ 71            │ 6.9    │ 58.7      │
│ 7       │ 'mirror'      │ 5   │ 432   │ 79            │ -4     │ 47.5      │
│ 8       │ 'vampiric'    │ 6   │ 440   │ 65            │ 7.2    │ 58        │
│ 9       │ 'slowcard'    │ 6   │ 428   │ 82            │ 0.4    │ 52.7      │
│ 10      │ 'fireshield'  │ 7   │ 435   │ 78            │ -1.6   │ 53.1      │
│ 11      │ 'wall'        │ 8   │ 439   │ 36            │ -6.3   │ 45.2      │
│ 12      │ 'handcard'    │ 9   │ 440   │ 34            │ -8     │ 46        │
│ 13      │ 'cloudkill'   │ 9   │ 438   │ 65            │ 7.2    │ 63.3      │
│ 14      │ 'cone'        │ 10  │ 448   │ 48            │ 8.1    │ 70.5      │
│ 15      │ 'conjure'     │ 10  │ 451   │ 32            │ 0.2    │ 62.9      │
└─────────┴───────────────┴─────┴───────┴───────────────┴────────┴───────────┘
dmgBy [
  'Shortsword 22.9, Aimed Bolt 14.7, Dagger 14.7, Arrow of Slaying 11.5, Dagger of Venom 9.6, Pinning Shot 9.3, Out of the Dark 7.2, Hit and Run 6.6, Serpent Venom 6.2, Cutpurse 6.2, Falling Pillar 4.8, Venom 3.0, Trip 1.7',
  'Cloudkill 16.2, Magic Missile 15.4, Cone of Cold 12.5, Thunderwave 11.8, Fire Bolt 11.1, Fireball 9.7, Scorching Ray 5.8, Shocking Grasp 5.5, Ray of Frost 4.4, Vampiric Touch 2.9, Elemental 2.8, Clenched Fist 2.5, Arcane Hand 2.1, Wall of Fire 1.6, Fire Shield 1.6, Quarterstaff 0.4'
]
[
  {
    dagger: 1.55,
    hide: 1.71,
    shortsword: 1.81,
    fasthands: 0.92,
    disengage: 1.57
  },
  {
    firebolt: 2.07,
    frostray: 1.03,
    recovery: 0.96,
    shock: 0.34,
    fist: 0.29
  }
] 693.1s
```
