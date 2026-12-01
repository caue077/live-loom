const test = require('node:test');
const assert = require('node:assert/strict');
const { analysisWindow, selectMoment } = require('../lib/moment-selection.cjs');

test('adiciona contexto preservando a duração escolhida', () => {
 assert.deepEqual(analysisWindow(45), { target: 45, overlap: 15, window: 60 });
 assert.deepEqual(selectMoment({ inicio_segundos: 35, fim_segundos: 42 }, 60, 30, 0, []), { start: 23.5, length: 30, momentStart: 35, momentEnd: 42 });
});

test('rejeita momentos inválidos ou que não cabem no clipe', () => {
 assert.equal(selectMoment({ inicio_segundos: 1, fim_segundos: 40 }, 60, 30, 0, []), null);
 assert.equal(selectMoment({ inicio_segundos: 58, fim_segundos: 60.4 }, 60, 30, 0, []), null);
 assert.equal(selectMoment({ inicio_segundos: -1, fim_segundos: 10 }, 60, 30, 0, []), null);
});

test('evita repetir momentos nas janelas sobrepostas', () => {
 const prior = [{ start: 35, end: 42 }];
 assert.equal(selectMoment({ inicio_segundos: 5, fim_segundos: 12 }, 60, 30, 30, prior), null);
 assert.ok(selectMoment({ inicio_segundos: 20, fim_segundos: 27 }, 60, 30, 30, prior));
});
