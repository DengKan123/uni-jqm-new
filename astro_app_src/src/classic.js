import { sg, mod, diff, ruler } from './astro.js'
// Egyptian bounds, Chaldean faces and Dorothean day/night triplicities
const bounds = [
  '5 3 2 4 6',
  '3 2 5 6 4',
  '2 5 3 4 6',
  '4 3 2 5 6',
  '5 3 6 2 4',
  '2 3 5 4 6',
  '6 2 5 3 4',
  '4 3 2 5 6',
  '5 3 2 6 4',
  '2 5 3 6 4',
  '2 3 5 4 6',
  '3 5 2 4 6',
]
const intervals = [
  [6, 12, 20, 25, 30],
  [8, 14, 22, 27, 30],
  [6, 12, 17, 24, 30],
  [7, 13, 19, 26, 30],
  [6, 11, 18, 24, 30],
  [7, 17, 21, 28, 30],
  [6, 14, 21, 28, 30],
  [7, 11, 19, 24, 30],
  [12, 17, 21, 26, 30],
  [7, 14, 22, 26, 30],
  [7, 13, 20, 25, 30],
  [12, 16, 19, 28, 30],
]
export function dignities(m, i) {
  let l = m.l[i],
    s = sg(l),
    op = (s + 6) % 12,
    ex = [0, 1, null, 5, null, 2, 6, null, null, 4, null, 3]
  let trip = [
    [0, 5, 6],
    [3, 1, 4],
    [6, 2, 5],
    [3, 4, 1],
  ][s % 4]
  let row = [
    ruler(s, true),
    ex[s],
    trip[+!m.day],
    +bounds[s].split(' ')[intervals[s].findIndex((v) => v > l % 30)],
    [4, 0, 3, 2, 1, 6, 5][Math.floor(l / 10) % 7],
    ruler(op, true),
    ex[op],
  ]
  return { row, score: row.reduce((v, id, k) => v + (i === id ? [5, 4, 3, 2, 1, -5, -4][k] : 0), 0) }
}
export function receptions(m) {
  let list = []
  for (let i = 0; i < 7; i++)
    for (let j = 0; j < 7; j++)
      if (i !== j) {
        const on = (a, b) => dignities(m, a).row.slice(0, 2).includes(b)
        if (on(i, j) && (!on(j, i) || i < j)) list.push([j, on(j, i) ? '互容' : '接纳', i])
      }
  return list
}
export function parts(m) {
  let [s, l, mr, v, ma, j, st] = m.l,
    a = m.l[10],
    f = m.l[16],
    d = m.day ? 1 : -1
  return ['精神点', '福点', '物质点', '婚姻点', '死亡点', '儿子点', '女儿点'].map((n, i) => [
    n,
    mod(
      [a + d * (s - l), f, a + m.h[1] - rulerLon(), a + v - st, m.h[7] + st - l, a + j - st, a + v - l][
        i
      ],
    ),
  ])
  function rulerLon() {
    return m.l[ruler(sg(m.h[1]), true)]
  }
}
