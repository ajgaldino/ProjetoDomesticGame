import test from 'node:test';
import assert from 'node:assert/strict';
import { languageFor, messages } from './language.ts';
import { add, complete, empty, points, read , change, routine } from './tasks.ts';

import { sku, entitlement } from './access.ts';
import { extra } from './extra.ts';

test('seleciona idioma regional e mantém a mesma cobertura de textos', () => {
  assert.equal(languageFor('pt-BR'), 'pt');
  assert.equal(languageFor('es_MX'), 'es');
  assert.equal(languageFor('de'), 'en');
  for (const labels of Object.values(messages)) {
    assert.deepEqual(Object.keys(labels), Object.keys(messages.pt));
    assert.ok(Object.values(labels).every(value => value.trim()));
  }
});

test('uma conclusão pontua uma vez mesmo após reabrir', () => {
  const first = add(read(null), '  Louça  ');
  assert.equal(first.tasks[0].name, 'Louça');
  const restored = read(JSON.stringify(complete(first, 1)));
  assert.equal(complete(restored, 1), restored);
  assert.equal(points(restored), 10);
  assert.equal(points(complete(add(restored, 'Louça'), 2)), 20);
  assert.equal(points(empty), 0);
});

test('rejeita entradas vazias e dados danificados', () => {
  assert.throws(() => add(empty, ' '));
  assert.throws(() => add(empty, 'x'.repeat(81)));
  assert.throws(() => read('{'));
  assert.throws(() => read('{"version":2,"tasks":[]}'));
  const task = add(empty, 'Lavar').tasks[0];
  assert.throws(() => read(JSON.stringify({ version: 1, tasks: [task, task] })));
});

test('editar, reabrir e excluir recalculam os pontos após backup', () => {
  const done = complete(add(empty,'A'),1);
  const renamed = read(JSON.stringify(change(done,1,'rename',' B ')));
  assert.equal(renamed.tasks[0].name,'B');
  assert.equal(points(renamed),10);
  assert.equal(points(change(renamed,1,'delete')),0);
  const undone = change(renamed,1,'undo');
  assert.equal(points(change(undone,1,'undo')),0);
  assert.equal(points(complete(undone,1)),10);
});

test('rotinas ignoram pendentes e preservam histórico nos três idiomas', () => {
  for (const locale of Object.values(extra)) for (const names of Object.values(locale.rooms)) {
    const initial = routine(empty,names);
    assert.equal(routine(initial,names),initial);
    const next = routine(complete(initial,1),names);
    assert.equal(next.tasks.length,4);
    assert.equal(points(read(JSON.stringify(next))),10);
  }
});

test('compra pendente, removida, inválida ou de outro produto não libera Plus', () => {
  const row = {productId:sku,purchaseToken:'test',purchaseStateAndroid:1};
  assert.equal(entitlement([row,row]),'owned');
  assert.equal(entitlement([{...row,purchaseStateAndroid:2}]),'pending');
  assert.equal(entitlement([{...row,productId:'other'}]),'free');
  assert.equal(entitlement([]),'free');
  assert.throws(() => entitlement([{...row,purchaseToken:''}]));
});
