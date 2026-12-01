import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import test from "node:test";
import {evaluateReview, normalizeReview, readMoney} from "../../modulos/elaboracao-de-pecas/revisao.mjs";

const fixture = JSON.parse(readFileSync(new URL("./revisao-alimentos.json", import.meta.url),"utf8"));
const {before,after} = fixture.editedPiece;
const fact = {id:"fato",status:"confirmed"};
const proof = {id:"prova",status:"checked",location:"p. 1",factId:fact.id,relation:"supports"};
const source = {id:"fonte",status:"confirmed",origin:"Fonte simulada",ref:"Cláusula A",location:"p. 1"};
const attachment = {id:"arquivo",name:"comprovante-ficticio.txt",size:50};
const c = {piece:{revision:"minuta-a",blocks:[{type:"item",text:before}]},facts:[fact],proofs:[proof],savedIds:[source.id],gaps:[]};
const row = normalizeReview({id:"pedido",title:"Pedido fictício",pieceText:before,factId:fact.id,proofId:proof.id,sourceId:source.id,attachmentId:attachment.id,needsAttachment:true,due:60000,paid:20000,credited:20000,period:"Competência A"});
const evaluate = (r=row,record=c,files=[attachment])=>evaluateReview(r,record,files,[source]);

test("os cenários publicados detectam comprovante ausente e abatimento divergente",()=>{
  assert.equal(fixture.synthetic,true);
  for (const scenario of fixture.periods) {
    const result = evaluate({...row,period:scenario.label,due:scenario.due,paid:scenario.paid,credited:scenario.credited},c,scenario.attachment?[attachment]:[]);
    assert.deepEqual(result.issues.map(issue=>issue.code),scenario.expected);
    assert.equal(result.status,"blocked");
  }
});

test("uma alteração do texto perde o vínculo com o pedido anterior",()=>{
  const edited = {...c,piece:{revision:"minuta-b",blocks:[{type:"item",text:after}]}};
  assert.deepEqual(evaluate(row,edited).issues.map(issue=>issue.code),fixture.editedPiece.expected);
});

test("a validação humana perde vigência com a troca de versão ou prova",()=>{
  const result = evaluate();
  assert.equal(result.status,"ready");
  assert.equal(result.balance,40000);
  const approved = {...row,approval:{note:"Conferência fictícia",date:"2026-12-01",signature:result.signature}};
  assert.equal(evaluate(approved).status,"approved");
  assert.equal(evaluateReview(approved,c,[attachment],[{...source,scope:"",fit:""}]).status,"approved");
  assert.equal(evaluate(approved,{...c,piece:{...c.piece,revision:"minuta-b"}}).status,"ready");
  assert.equal(evaluate(approved,{...c,proofs:[{...proof,location:"p. 2"}]}).status,"ready");
  assert.equal(evaluate(approved,c,[]).status,"blocked");
});

test("valores em centavos admitem zero e preservam casas decimais",()=>{
  assert.equal(readMoney("0"),0);
  assert.equal(readMoney("210,05"),21005);
  assert.equal(readMoney(""),null);
  assert.throws(()=>readMoney("1.000,50"));
  assert.equal(normalizeReview({...row,credited:-1}),null);
});
