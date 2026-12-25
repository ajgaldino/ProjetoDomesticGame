import test from 'node:test';
import assert from 'node:assert/strict';
import {allowed,insert,parseGroup} from './groups.ts';
import {empty,add,complete,points,read} from './tasks.ts';

const home={id:'home-1',owner:true,name:'Casa',list:complete(add(empty,'Lavanderia'),1)};
const friend={...home,id:'home-2',owner:false};
const other={...friend,id:'home-3'};

test('Free só entra em um grupo e não cria',()=>{
  assert.deepEqual(insert([],home,false),[]);
  const groups=insert([],friend,false);
  assert.equal(groups.length,1);
  assert.equal(insert(groups,other,false),groups);
});
test('Pro cria e participa, downgrade mantém dados e bloqueia extras',()=>{
  const groups=[home,friend,other].reduce((a,g)=>insert(a,g,true),[]);
  assert.equal(insert(groups,home,true),groups);
  assert.deepEqual(allowed(groups,false),[friend]);
  assert.equal(allowed(groups,true).length,3);
});
test('cópia do convite preserva pontos e exclui campos não autorizados',()=>{
  const group=parseGroup({...home,owner:false,pro:true},read);
  assert.deepEqual(group,{...home,owner:false});
  assert.equal(points(group.list),10);
  assert.notEqual(group.list,home.list);
  assert.throws(()=>parseGroup({...home,list:{version:2}},read));
  assert.throws(()=>parseGroup({...home,name:' '},read));
});
