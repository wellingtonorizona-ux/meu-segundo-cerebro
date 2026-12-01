export const reviewLimit = 40;
export const reviewFields = ["id","title","pieceText","factId","proofId","attachmentId","sourceId","gapId","period","notes"];
const fieldLimits = {title:180,pieceText:4000,period:80,notes:1500};
const idPattern = /^[\w-]{1,90}$/;
export const moneyFields = ["due","paid","credited"];
const states = ["blocked","ready","approved"];
export const reviewStatus = {blocked:"Conferência pendente",ready:"A validar",approved:"Validado pelo advogado"};
const validMoney = amount => amount === null || Number.isSafeInteger(amount) && amount >= 0 && amount <= 99999999999;

export function normalizeReview(input) {
  if (!input || typeof input !== "object") return null;
  const row = Object.fromEntries(reviewFields.map(key=>[key,typeof input[key] === "string"?input[key].trim():""]));
  if (!idPattern.test(row.id) || !row.title) return null;
  if (Object.entries(fieldLimits).some(([field,max])=>row[field].length>max)) return null;
  if (["factId","proofId","attachmentId","sourceId","gapId"].some(key=>row[key] && !idPattern.test(row[key]))) return null;
  row.needsAttachment = input.needsAttachment === true;
  for (const field of moneyFields) {
    row[field] = input[field] ?? null;
    if (!validMoney(row[field])) return null;
  }
  const approval = input.approval;
  if (typeof approval?.signature==="string" && approval.signature.length<=40000 &&
      typeof approval.note==="string" && approval.note.trim() && approval.note.length<=1500 &&
      typeof approval.date==="string" && /^\d{4}-\d{2}-\d{2}$/.test(approval.date)) {
    row.approval = {signature:approval.signature,note:approval.note.trim(),date:approval.date};
  }
  return row;
}

export function readMoney(input) {
  const value = input.trim();
  if (!value) return null;
  if (!/^\d{1,9}(?:[,.]\d{1,2})?$/.test(value)) throw new Error("Informe os valores sem separador de milhar e com até duas casas decimais.");
  const [whole, cents=""] = value.split(/[,.]/);
  return Number(whole)*100 + Number(cents.padEnd(2,"0"));
}

export function evaluateReview(row,c,attachments,sources) {
  const fact = c.facts.find(item=>item.id===row.factId);
  const proof = c.proofs.find(item=>item.id===row.proofId);
  const source = sources.find(item=>item.id===row.sourceId && c.savedIds.includes(item.id));
  const gap = c.gaps.find(item=>item.id===row.gapId);
  const attachment = attachments.find(item=>item.id===row.attachmentId);
  const pieceMatch = !!row.pieceText && Boolean(c.piece?.blocks.some(block=>block.text===row.pieceText));
  const issues = [];
  const flag = (code,message)=>issues.push({code,message});
  if (!pieceMatch) flag("piece","Vincule o trecho atual do pedido na peça.");
  if (fact?.status!=="confirmed") flag("fact","Confirme o fato que sustenta o pedido.");
  if (!proof || proof.status!=="checked" || !proof.location || proof.factId!==fact?.id || proof.relation!=="supports") {
    flag("proof","Vincule uma prova conferida que sustente o fato e tenha página ou trecho.");
  }
  if ((row.needsAttachment || row.attachmentId) && !attachment) flag("attachment","Anexe e vincule o documento necessário para conferir este pedido.");
  if (source?.status!=="confirmed" || !source.origin || !source.ref || !source.location) flag("source","Vincule um fundamento conferido com origem, referência e localização.");
  if (row.gapId && gap?.status!=="done") flag("gap",gap?.action || "Confira a pendência vinculada ao pedido.");
  const moneyUsed = !!row.period || moneyFields.some(field=>row[field]!==null);
  if (moneyUsed && (!row.period || moneyFields.some(field=>row[field]===null))) flag("amounts","Preencha a competência e os três valores. Informe zero quando aplicável.");
  if (row.paid!==null && row.credited!==null && row.paid!==row.credited) flag("credit","Concilie o pagamento informado com o abatimento no demonstrativo.");
  if (row.due!==null && row.credited!==null && row.credited>row.due) flag("balance","Confira o abatimento superior ao valor previsto.");
  const balance = row.due===null || row.credited===null ? null : row.due-row.credited;
  const values = (...fields)=>fields.map(field=>field ?? "");
  const signature = JSON.stringify([
    row.title,row.pieceText,c.piece?.revision || "",row.notes,row.period,row.due,row.paid,row.credited,row.needsAttachment,
    fact && values(fact.id,fact.title,fact.date,fact.origin,fact.detail,fact.status),
    proof && values(proof.id,proof.title,proof.origin,proof.location,proof.detail,proof.status,proof.factId,proof.relation),
    source && values(source.id,source.title,source.origin,source.ref,source.location,source.status,source.auditDate,source.scope,source.position,source.fit,source.analysis,source.url),
    gap && values(gap.id,gap.title,gap.impact,gap.action,gap.status,gap.note,gap.validatedAt),
    attachment && [attachment.version || attachment.id,attachment.name,attachment.size]
  ]);
  const status = states[issues.length ? 0 : row.approval?.signature===signature ? 2 : 1];
  return {fact,proof,source,gap,attachment,balance,issues,signature,status};
}
