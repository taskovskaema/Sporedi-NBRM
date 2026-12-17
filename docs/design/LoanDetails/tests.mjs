import test from 'node:test';
import assert from 'node:assert/strict';
import {blank,installment,applyResult,validate} from './loanMath.ts';
import {getRequiredLoan} from './creditFilters.ts';
const d={nominalRate:3.3,maxAmount:300000,maxTermMonths:360};
const full={amount:120000,months:240};
const session={offerId:'A',currency:'EUR',input:blank()};
const result={...session,input:full};
for(const input of [blank(),{...full,amount:null},{...full,months:null}])
 test('Incomplete '+JSON.stringify(input),()=>assert.equal(installment(d,input),null));
test('Initial payment',()=>assert.equal(Math.round(installment(d,full)),684));
test('No interest',()=>assert.equal(installment({...d,nominalRate:0},full),500));
test('Missing rate',()=>assert.equal(installment({...d,nominalRate:null},full),null));
test('Limits',()=>{
 for(const bad of [{amount:300001},{months:361},{amount:0},{months:-1},{months:3.4}]){
 const input={...full,...bad};
 assert.ok(validate(d,input));assert.equal(installment(d,input),null);
 assert.equal(applyResult(session,{...result,input},d),session);
 }
 assert.ok(installment(d,{amount:300000,months:360})>0);
});
test('Return to matching offer',()=>assert.deepEqual(applyResult(session,result,d),result));
test('Ignore unrelated results',()=>{
 for(const change of [{currency:'MKD'},{offerId:'B'}])assert.equal(applyResult(session,{...result,...change},d),session)
});
test('Down payment',()=>{
 assert.equal(getRequiredLoan('150000','30000').amount,120000);
 assert.ok(getRequiredLoan('150000','150000').error);
 assert.equal(getRequiredLoan('','').amount,null)
});
