/* Math Quest — KSSM curriculum helpers (extracted from the legacy self-contained app) */
let currentAge = 10;
export function setAge(a){ currentAge = a; }
export function getAge(){ return currentAge; }

function levelFor(age){
  if (age <= 10) return {name:'Primary 3–4 (9–10)', topic:['addition','subtraction','multiply','division','word']};
  if (age === 11) return {name:'Primary 5 (11)', topic:['addition','subtraction','multiply','division','fraction','decimal','word']};
  if (age === 12) return {name:'Primary 6 (12)', topic:['fraction','decimal','percent','order','word','multiply','division','volume']};
  if (age === 13) return {name:'Form 1 (13)', topic:['percent','ratio','average','volume','fraction','decimal','order','word']};
  if (age === 14) return {name:'Form 2 (14)', topic:['equation','expand','simplify','percent','order','word','ratio']};
  return {name:'Form 3 (15)', topic:['equation','expand','simplify','ratio','average','percent','order','word','volume']};
}
function curriculumLabel(age){
  if (age <= 10) return 'KSSM · Primary 3–4';
  if (age === 11) return 'KSSM · Primary 5';
  if (age === 12) return 'KSSM · Primary 6';
  if (age === 13) return 'KSSM · Form 1';
  if (age === 14) return 'KSSM · Form 2';
  return 'KSSM · Form 3';
}

/* ---------- problem generators ---------- */
const rnd = (a,b)=>Math.floor(Math.random()*(b-a+1))+a;
function shuffle(a){ return a.slice().sort(()=>Math.random()-.5); }

function numOptions(ans, spread){
  const set = new Set([ans]);
  let tries = 0;
  while(set.size<4 && tries<200){
    tries++;
    const d = rnd(Math.max(1,Math.round(spread/2)), spread);
    const sign = Math.random()<0.5?-1:1;
    const v = Math.max(0, ans + sign*d);
    if (v!==ans) set.add(v);
  }
  let fallback = 5;
  while (set.size < 4) set.add(ans + fallback++);
  return shuffle([...set].slice(0, 4));
}

function genAddition(){
  const age = getAge();
  let a,b;
  if (age<=10){ a=rnd(20,99); b=rnd(10,89); }
  else if (age===11){ a=rnd(100,499); b=rnd(100,499); }
  else { a=rnd(500,999); b=rnd(200,999); }
  return {type:'ADDITION', text:`${a} + ${b} = ?`, ans:a+b, expl:`Add column by column.`, type_key:'add'};
}
function genSubtraction(){
  const age = getAge();
  let a,b;
  if (age<=10){ a=rnd(50,199); b=rnd(10,a); }
  else if (age===11){ a=rnd(300,699); b=rnd(100,a); }
  else { a=rnd(700,999); b=rnd(300,a); }
  return {type:'SUBTRACTION', text:`${a} − ${b} = ?`, ans:a-b, expl:`Take the smaller from the larger.`, type_key:'sub'};
}
function genMultiplication(){
  const age = getAge();
  let a,b;
  if (age<=10){ a=rnd(3,11); b=rnd(3,11); }
  else if (age===11){ a=rnd(12,25); b=rnd(3,9); }
  else { a=rnd(25,99); b=rnd(11,25); }
  return {type:'MULTIPLICATION', text:`${a} × ${b} = ?`, ans:a*b, expl:`Multiply and check using place value.`, type_key:'mul'};
}
function genDivision(){
  const age = getAge();
  let divisor, quotient;
  if (age<=10){ divisor=rnd(2,9); quotient=rnd(3,12); }
  else if (age===11){ divisor=rnd(3,12); quotient=rnd(8,19); }
  else { divisor=rnd(11,25); quotient=rnd(6,15); }
  return {type:'DIVISION', text:`${divisor*quotient} ÷ ${divisor} = ?`, ans:quotient, expl:`Find a number that, multiplied by the divisor, gives the dividend.`, type_key:'div'};
}
function fracSimplify(n, d){
  const g = (a,b)=> b ? g(b, a%b) : a;
  const x = g(Math.abs(n), Math.abs(d));
  return `${n/x}/${d/x}`;
}
function genFraction(){
  const denominators = [2,3,4,5,6,8,10,12];
  let d = denominators[rnd(0, denominators.length-1)];
  let a, b, n, p, tries = 0;
  if (Math.random()<0.5){
    // addition: pick a proper fraction answer (a+b < d)
    let b, a, n, ok = false;
    for (let tries = 0; tries < 20 && !ok; tries++){
      d = denominators[rnd(0, denominators.length-1)];
      b = rnd(1, d-1);
      const maxA = d - 1 - b;
      if (maxA < 1) continue;
      a = rnd(1, maxA);
      n = a + b;
      if (n < d) ok = true;
    }
    if (!ok) {
      // fall back to multiplication
      a = rnd(1, d-1); b = rnd(1, d-1);
      return {type:'FRACTION ✦', text:`${a}/${d} × ${b}/${d} = ?`, ans:fracSimplify(a*b, d*d), textFmt:'text', expl:`Multiply numerators, multiply denominators, then simplify.`, type_key:'frac_mul'};
    }
    return {type:'FRACTION ✦', text:`${a}/${d} + ${b}/${d} = ?`, ans:fracSimplify(n, d), textFmt:'text', expl:`Same denominator: add the numerators, then simplify. ${n}/${d} = ${fracSimplify(n, d)}.`, type_key:'frac_add'};
  }
  a = rnd(1, d-1); b = rnd(1, d-1);
  p = a*b;
  return {type:'FRACTION ✦', text:`${a}/${d} × ${b}/${d} = ?`, ans:fracSimplify(p, d*d), textFmt:'text', expl:`Multiply numerators, multiply denominators, then simplify.`, type_key:'frac_mul'};
}
function genDecimal(){
  const age = getAge();
  const scale = age<=10 ? 10 : 10;
  let a = rnd(11,99)/10, b = rnd(11,99)/10;
  if (Math.random()<0.5){
    const ans = a+b;
    return {type:'DECIMAL', text:`${a.toFixed(1)} + ${b.toFixed(1)} = ?`, ans:ans.toFixed(1), expl:`Line up the decimal points.`, type_key:'dec_add'};
  }
  const ans = a-b;
  return {type:'DECIMAL', text:`${a.toFixed(1)} − ${b.toFixed(1)} = ?`, ans:ans.toFixed(1), expl:`Line up the decimal points.`, type_key:'dec_sub'};
}
function genPercent(){
  const base = [50,80,100,120,150,200,250,300][rnd(0,7)];
  const p = [10,20,25,30,40,50,60,75][rnd(0,7)];
  const ans = base*p/100;
  const dec = (ans % 1 === 0) ? ans.toFixed(0) : ans.toFixed(2).replace(/0+$/,'').replace(/\.$/,'');
  return {type:'PERCENT', text:`What is ${p}% of ${base}?`, ans:dec, expl:`${p}% = ${p/100}; ${base} × ${p/100}. Give the answer as a number (e.g. 30 or 12.5).`, type_key:'percent'};
}
function genOrder(){
  const a=rnd(2,9), b=rnd(2,9), c=rnd(2,9);
  const ops = [['+','*'],['*','+']][Math.floor(Math.random()*2)];
  // simple two-step
  if (Math.random()<0.5){
    const ans = a*b + c;
    return {type:'ORDER OF OPERATIONS', text:`${a} × ${b} + ${c} = ?`, ans:ans, expl:`Multiply first, then add.`, type_key:'order1'};
  }
  const ans = (a+b)*c;
  return {type:'ORDER OF OPERATIONS', text:`(${a} + ${b}) × ${c} = ?`, ans:ans, expl:`Parentheses first, then multiply.`, type_key:'order2'};
}
function genWord(){
  const age = getAge();
  if (age<=10){
    const items = ['apples','oranges','stickers','marbles','cookies','pencils'][rnd(0,5)];
    const a = rnd(8,39), b = rnd(3,19);
    if (Math.random()<0.5){
      const ans = a+b;
      return {type:'WORD PROBLEM', text:`Maya has ${a} ${items} and gets ${b} more. How many does she have?`, ans:ans, expl:`Add: ${a} + ${b}.`, type_key:'word_add'};
    }
    const ans = a-b;
    return {type:'WORD PROBLEM', text:`Maya has ${a} ${items} and gives away ${b}. How many remain?`, ans:ans, expl:`Subtract: ${a} − ${b}.`, type_key:'word_sub'};
  }
  if (age===11){
    const items = ['students','toys','cups','books'][rnd(0,3)];
    const groups = rnd(3,8), per = rnd(3,9);
    const ans = groups*per;
    return {type:'WORD PROBLEM', text:`There are ${groups} boxes with ${per} ${items} in each box. How many ${items} in total?`, ans:ans, expl:`Multiply: ${groups} × ${per}.`, type_key:'word_mul'};
  }
  const per = [10,20,25,30,40][rnd(0,4)];
  const n = [4,5,6,7,8][rnd(0,4)];
  const ans = per*n;
  return {type:'WORD PROBLEM', text:`A teacher packs ${per} candies in each bag. If she packs ${n} bags, how many candies in total?`, ans:ans, expl:`Multiply: ${per} × ${n}.`, type_key:'word_mul2'};
}

function genVolume(){
  const dims = [rnd(2,6), rnd(2,5), rnd(2,5)];
  const ans = dims[0]*dims[1]*dims[2];
  const unit = dims[1]>2?'cubic units':'cubic units';
  return {type:'VOLUME', text:`A box is ${dims[0]} cm × ${dims[1]} cm × ${dims[2]} cm. What is its volume?`, ans:ans, expl:`Volume = length × width × height = ${dims[0]} × ${dims[1]} × ${dims[2]} = ${ans} cm³.`, type_key:'volume'};
}
function genRatio(){
  const ratios = [[1,2],[1,3],[2,3],[1,4],[3,4],[2,5]];
  const [m,n] = ratios[rnd(0, ratios.length-1)];
  const totalParts = m + n;
  const per = rnd(3, 12);
  const total = totalParts * per;
  const first = m * per;
  const item = ['sweets','bands','books','shells','stickers','flowers'][rnd(0,5)];
  return {type:'RATIO', text:`${total} ${item} are shared between two people in the ratio ${m}:${n}. How many does the first person get?`, ans:first, expl:`Total parts = ${m} + ${n} = ${totalParts}; 1 part = ${total} ÷ ${totalParts} = ${per}; first person gets ${m} × ${per} = ${first}.`, type_key:'ratio'};
}
function genAverage(){
  const n = 3;
  const m = rnd(5, 20);
  let a, b, c;
  for (let tries = 0; tries < 30; tries++){
    a = rnd(m-4, m+4); b = rnd(m-4, m+4);
    c = 3*m - a - b;
    if (c >= 1 && c <= 40) break;
  }
  if (c < 1 || c > 40){ a = m; b = m; c = m; }
  const nums = [a, b, c];
  const sum = a + b + c;
  const avg = sum/3;
  const avgStr = (avg % 1 === 0) ? String(avg) : avg.toFixed(1);
  return {type:'AVERAGE', text:`Find the average of ${a}, ${b} and ${c}.`, ans:avgStr, expl:`Add: ${a} + ${b} + ${c} = ${sum}; divide by 3: ${sum} ÷ 3 = ${avgStr}.`, type_key:'avg'};
}
function genEquation(){
  const kind = ['clear_x','x_plus_b','ax_plus_b','ax'][rnd(0,3)];
  if (kind === 'clear_x'){
    const a = rnd(2,9), b = rnd(1,20);
    const ans = b - a;
    return {type:'EQUATION ✦', text:`Solve: x + ${a} = ${b}`, ans:ans, expl:`Subtract ${a} from both sides: x = ${b} − ${a} = ${ans}.`, type_key:'eq_plus'};
  }
  if (kind === 'x_plus_b'){
    const b = rnd(2,15), ans = rnd(1,12);
    const c = ans + b;
    if (Math.random()<0.5){
      return {type:'EQUATION ✦', text:`Solve: x − ${b} = ${ans}`, ans:ans+b, expl:`Add ${b} to both sides: x = ${ans} + ${b} = ${ans+b}.`, type_key:'eq_minus'};
    }
    return {type:'EQUATION ✦', text:`Solve: x + ${b} = ${c}`, ans:c-b, expl:`Subtract ${b} from both sides: x = ${c} − ${b} = ${c-b}.`, type_key:'eq_plus2'};
  }
  if (kind === 'ax_plus_b'){
    const a = rnd(2,6), ans = rnd(1,9);
    const b = rnd(1,12);
    const c = a*ans + b;
    return {type:'EQUATION ✦', text:`Solve: ${a}x + ${b} = ${c}`, ans:ans, expl:`Subtract ${b}: ${a}x = ${c} − ${b} = ${a*ans}; then divide both sides by ${a}: x = ${ans}.`, type_key:'eq_axp'};
  }
  const a = rnd(2,7), ans = rnd(2,9);
  const b = a*ans;
  return {type:'EQUATION ✦', text:`Solve: ${a}x = ${b}`, ans:ans, expl:`Divide both sides by ${a}: x = ${b} ÷ ${a} = ${ans}.`, type_key:'eq_mul'};
}
function genSimplify(){
  const sym = ['x','y','a'][rnd(0,2)];
  if (Math.random()<0.5){
    const a = rnd(2,6), b = rnd(2,6);
    const n = a + b;
    if (Math.random()<0.5){
      return {type:'SIMPLIFY ✦', text:`Simplify: ${a}${sym} + ${b}${sym}`, ans:`${n}${sym}`, expl:`Combine like terms: ${a} + ${b} = ${n}, so the answer is ${n}${sym}.`, type_key:'simplify'};
    }
    return {type:'SIMPLIFY ✦', text:`Simplify: ${n}${sym} − ${b}${sym}`, ans:`${a}${sym}`, expl:`Combine like terms: ${n} − ${b} = ${a}, so the answer is ${a}${sym}.`, type_key:'simplify'};
  }
  const a = rnd(2,6), b = rnd(2,6);
  let c = rnd(1,4);
  if (a + b - c < 1) c = 1;
  const n = a + b - c;
  const ans = n === 1 ? sym : n + sym;
  return {type:'SIMPLIFY ✦', text:`Simplify: ${a}${sym} + ${b}${sym} − ${c}${sym}`, ans:ans, expl:`First add and subtract: ${a} + ${b} − ${c} = ${n}.`, type_key:'simplify'};
}
function genExpand(){
  const a = rnd(2,5), b = rnd(1,8);
  const sym = ['x','y'][rnd(0,1)];
  const ans = `${a}${sym} + ${a*b}`;
  return {type:'EXPAND ✦', text:`Expand: ${a}(${sym} + ${b})`, ans:ans, expl:`Multiply each term by ${a}: ${a} × ${b} = ${a*b}.`, type_key:'expand'};
}

const GENERATORS = {
  addition:genAddition, subtraction:genSubtraction, multiply:genMultiplication,
  division:genDivision, fraction:genFraction, decimal:genDecimal,
  percent:genPercent, order:genOrder, word:genWord,
  volume:genVolume, ratio:genRatio, average:genAverage,
  equation:genEquation, expand:genExpand, simplify:genSimplify,
};
function makeChoices(ans){
  // ans may be string (fraction/symbolic) or number
  if (typeof ans === 'string'){
    if (ans.includes('/')){
      // fraction: wrong numerator variants
      const [n,d] = ans.split('/').map(Number);
      const wrong = new Set();
      let tries = 0;
      while(wrong.size<3 && tries<80){
        tries++;
        const w = [n+1, n+2, n+d, d*n, n+2, n+3, n+4, n+6, n+7, n+5][rnd(0,9)];
        if (w !== n && w >= 1) wrong.add(`${w}/${d}`);
      }
      // guarantee 3 distinct wrong numerator values
      let w = n + 1;
      while (wrong.size < 3) {
        if (w !== n && w >= 1) wrong.add(`${w}/${d}`);
        w++;
      }
      return shuffle([ans, ...wrong].slice(0, 4));
    }
    if (ans.includes('x') || ans.includes('y') || ans.includes('a') || ans.includes('z')){
      // symbolic: perturb coefficients and constants
      const sym = (ans.match(/x|y|a|z/) || ['x'])[0];
      const coeff = parseInt(ans.match(/^(\d+)/)?.[1] || '1', 10);
      const constant = ans.includes('+') ? parseInt(ans.split('+').pop()?.trim() || '0', 10) || 0 : 0;
      const fmt = (c, k) => `${c === 1 ? '' : c}${sym}` + (k ? ` + ${k}` : '');
      const wrong = new Set();
      let tries = 0;
      while(wrong.size < 3 && tries < 60){
        tries++;
        const pick = rnd(0, 2);
        if (pick === 0 && constant === 0){
          // pure coefficient form: change coefficient
          const c = coeff + [-3,-2,-1,1,2,3][rnd(0,5)];
          if (c >= 1) wrong.add(fmt(c, 0));
        } else if (pick === 0){
          // keep constant, change coefficient
          const c = coeff + [-2,-1,1,2][rnd(0,3)];
          if (c >= 1) wrong.add(fmt(c, constant));
        } else {
          // keep coefficient, change constant
          const k = constant + [-2,-1,1,2][rnd(0,3)];
          if (k >= 1) wrong.add(fmt(coeff, k));
        }
      }
      // guarantee 3 distinct wrong answers
      let guard = 1;
      while (wrong.size < 3) {
        const cand = fmt(Math.max(1, coeff + guard), constant);
        if (cand !== ans) wrong.add(cand);
        guard++;
      }
      return shuffle([ans, ...wrong].slice(0, 4));
    }
    // generic string fallback
    const wrong = new Set();
    const reversed = String(ans).split('').reverse().join('');
    if (reversed !== String(ans) && reversed.length <= 6) wrong.add(reversed);
    let guard = 2;
    while (wrong.size < 3) {
      const cand = `${String(ans)}?${guard}`;
      if (cand !== String(ans)) wrong.add(cand);
      guard++;
    }
    return shuffle([ans, ...wrong].slice(0, 4));
  }
  return shuffle(numOptions(ans, Math.max(10, Math.round(ans*0.4))));
}

export { levelFor, curriculumLabel, GENERATORS, makeChoices, shuffle, rnd };
