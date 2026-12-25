import test from 'node:test';
import assert from 'node:assert/strict';
import {level,stars,add,change,complete,empty,read,points} from './tasks.ts';

test('cinco etapas e progresso preservado após reinício',()=>{
  let state=empty;
  for (const [i,stage] of [1,2,2,3,3,3,4,4,4,4,5,5].entries()){
    if(i) state=read(JSON.stringify(complete(add(state,'T'+i),i)));
    assert.equal(level(state),stage);
    assert.equal(stars(state),i);
  }
  assert.equal(stars(empty),0);
});

test('uma estrela por tarefa, mesmo após reabrir, apagar e reutilizar ID',()=>{
  const saved=read('{"version":1,"tasks":[{"id":1,"name":"Teste","done":true}]}');
  assert.equal(stars(saved),1);
  const again=read(JSON.stringify(change(saved,1,'undo')));
  assert.equal(points(again),0);
  assert.equal(stars(complete(again,1)),1);
  const removed=change(again,1,'delete');
  assert.equal(stars(removed),1);
  assert.equal(stars(complete(add(removed,'B'),1)),2);
  assert.throws(()=>read(JSON.stringify({...saved,stars:-1})));
});
