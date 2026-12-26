// Kaveri Foods: six CHRO decisions. Shared by the page and the Node test.
(function(root){
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const sg=x=>x<-0.0499?'−':'';
const cr=x=>sg(x)+'₹'+Math.abs(Math.round(x*10)/10).toLocaleString('en-IN',{minimumFractionDigits:1,maximumFractionDigits:1})+' cr';
const lk=x=>sg(x)+'₹'+Math.abs(Math.round(x*10)/10).toLocaleString('en-IN',{maximumFractionDigits:1})+' L';
const rs=x=>(x<=-0.5?'−':'')+'₹'+Math.abs(Math.round(x)).toLocaleString('en-IN');
const pc=(x,d=1)=>(Math.round(x*Math.pow(10,d))/Math.pow(10,d)).toFixed(d)+'%';
const sc=x=>Math.round(clamp(x,0,10)*2)/2;

const ROUNDS=[
// ---------------- 1. Income statement ----------------
{id:'r1',topic:'Income statement',title:'Set the FY27 people budget',
 from:'Anil Rao, CEO',role:'CEO',
 brief:`<p>Revenue is forecast to grow 8% to <b>₹864 crore</b>. The board wants profit after tax (PAT) of at least <b>₹55 crore</b>.</p>
 <p>Competitors are giving <b>8% pay rises</b>. Attrition is 14%. Last year we spent ₹2 crore on training.</p>
 <p>Set the pay rise and the training budget. Profit is shown as you move the sliders. What happens to people shows only after you make the call.</p>`,
 levers:[
  {k:'h',label:'Pay rise for FY27',min:0,max:15,step:0.5,def:8,fmt:v=>pc(v)},
  {k:'t',label:'Training budget',min:0,max:10,step:0.5,def:2,fmt:v=>cr(v)}],
 calc(v){
  const rev=864,mat=527,sal=150*(1+v.h/100),emp=sal+12,oth=62,dep=20,int=4;
  const pbt=rev-mat-emp-v.t-oth-dep-int,tax=Math.max(0,pbt)*0.25,pat=pbt-tax;
  return{rev,mat,emp,oth,dep,int,pbt,tax,pat,ecr:100*emp/rev};},
 live(v){const c=this.calc(v);return{
  title:'Budgeted income statement, FY27',
  rows:[['Revenue',cr(c.rev)],['Materials',cr(-c.mat)],['Employee benefit expense',cr(-c.emp),'hl'],['Training',cr(-v.t),'hl'],['Other overheads',cr(-c.oth)],['Depreciation and interest',cr(-(c.dep+c.int))],['Profit before tax',cr(c.pbt),'b'],['Tax at 25%',cr(-c.tax)],['Profit after tax',cr(c.pat),'b']],
  kpis:[{l:'PAT vs ₹55 cr target',v:cr(c.pat),ok:c.pat>=55},{l:'Employee cost ratio',v:pc(c.ecr),ok:c.ecr<=20.5,note:'board guide ≤ 20.5%'}]};},
 outcome(v){
  const c=this.calc(v);
  const tr0=v.t-2,attr=clamp(14+(v.h<8?1.5*(8-v.h):-0.5*(v.h-8))-(tr0>0?0.3*Math.min(tr0,4):0.6*tr0),10,30);
  const dA=attr-14;
  const hit=dA*(0.75+1.17);                    // replacement cost + lost output this year
  const pbtA=c.pbt-hit,patA=pbtA-Math.max(0,pbtA)*0.25;
  const tr=v.t-2,next=(tr>0?1.2*Math.min(tr,4)+0.3*Math.max(0,tr-4):1.2*tr)-1.0*dA; // next-year PBT effect
  const value=patA+0.75*next;
  const fin=sc(10-Math.max(0,58-value)*1.2-(patA<55?2.5:0)), ppl=sc(9-(attr-12.5)*0.9+0.3*Math.min(Math.max(tr,0),4)-(v.t<2?1.5:0));
  const story=[];
  story.push(`Attrition ended the year at <b>${pc(attr)}</b> (budget assumed 14%).`);
  if(dA>0.4)story.push(`Paying ${v.h<8?'below':'at'} market cost you ${Math.round(dA*25)} extra exits. Replacing them and the lost output cut profit by <b>${cr(hit)}</b>.`);
  else if(dA<-0.4)story.push(`Fewer people left: ${Math.round(-dA*25)} fewer exits saved <b>${cr(-hit)}</b> in hiring cost and lost output.`);
  story.push(`Actual PAT: <b>${cr(patA)}</b> against a budget of ${cr(c.pat)}. ${patA>=55?'The board target was met.':'<b>The board target of ₹55 cr was missed.</b>'}`);
  if(tr>0.4)story.push(`The extra training lifts next year’s profit before tax by about <b>${cr(1.2*Math.min(tr,4)+0.3*Math.max(0,tr-4))}</b>${tr>4?', though spending above ₹6 cr adds little':''}.`);
  if(tr<-0.4)story.push(`Cutting training saved cash now but weakens next year’s output by about <b>${cr(-1.2*tr)}</b>.`);
  return{fin,ppl,story,
   table:[['','Budget','Actual'],['Attrition','14.0%',pc(attr)],['Profit before tax',cr(c.pbt),cr(pbtA)],['Profit after tax',cr(c.pat),cr(patA)]],
   cfo:'The budget only shows what pay and training cost. Their return comes from attrition and output, and it lands in the same income statement, a few lines lower or a year later.',
   weigh:['A pay rise below market looks cheap until exits start: each one costs about half a year’s CTC to replace.','Training is an expense today and a profit driver next year. A ₹2–4 cr increase usually pays back; very large budgets do not.','Keeping PAT at ₹55 cr and attrition near 14% means paying close to market and finding the money elsewhere.']};}
},
// ---------------- 2. Balance sheet ----------------
{id:'r2',topic:'Balance sheet',title:'The Labour Codes gratuity shock',
 from:'Meera Iyer, CFO',role:'CFO',
 brief:`<p>Under the new Labour Codes, at least 50% of pay counts as wages, so our gratuity obligation rises from <b>₹40 crore to ₹52 crore</b>. The actuary assumed salaries will grow <b>8% a year</b>, in line with our last five years.</p>
 <p>I’d like the actuary to use <b>6.5%</b> instead, which makes the number smaller. I also need to know whether we put cash into the gratuity trust this year. Contributions are tax-deductible.</p>
 <p>Cash is <b>₹24 crore</b>. The bank requires us to keep at least <b>₹10 crore</b>.</p>`,
 levers:[
  {k:'e',label:'Salary growth the actuary uses',min:6,max:10,step:0.5,def:8,fmt:v=>pc(v)},
  {k:'f',label:'Cash put into the gratuity trust',min:0,max:24,step:1,def:0,fmt:v=>cr(v)}],
 calc(v){const dbo=52*(1+0.05*(v.e-8)),net=dbo-v.f,cash=24-0.75*v.f,oci=dbo-40;return{dbo,net,cash,oci,int:0.07*net};},
 live(v){const c=this.calc(v);return{
  title:'Balance sheet extract, 31 March',
  rows:[['Cash',cr(c.cash),'hl'],['Gratuity obligation',cr(c.dbo),'hl'],['Less: assets in the gratuity trust',cr(-v.f)],['Net gratuity liability shown',cr(c.net),'b'],['Loss in other comprehensive income',cr(-c.oci)],['Interest cost next year (7%)',cr(c.int)]],
  kpis:[{l:'Cash vs ₹10 cr minimum',v:cr(c.cash),ok:c.cash>=10},{l:'Net liability',v:cr(c.net),ok:c.net<=45}]};},
 outcome(v){const c=this.calc(v);const story=[];let fin,ppl;
  const low=v.e<7.5,high=v.e>8.5;
  if(low)story.push(`<b>The auditor rejected ${pc(v.e)}.</b> Kaveri has given about 8% rises for five years, and you just budgeted one. The obligation was restated to ${cr(52)} and the audit committee asked why HR proposed the lower rate.`);
  else if(high)story.push(`The actuary accepted ${pc(v.e)}, but it is above our own pay plans. The liability (${cr(c.dbo)}) is overstated and the extra charge reduces equity without a reason.`);
  else story.push(`The auditor accepted ${pc(v.e)}: it matches the pay rises Kaveri actually gives. The ${cr(c.oci)} loss goes to other comprehensive income, not to PAT.`);
  if(c.cash<10)story.push(`<b>Cash fell to ${cr(c.cash)}, below the bank’s ₹10 cr minimum.</b> The covenant waiver cost a fee and a difficult call with the bank.`);
  else if(c.cash<13)story.push(`Cash of ${cr(c.cash)} is above the minimum, but there is little left for a bad month.`);
  if(v.f>0)story.push(`Putting ${cr(v.f)} into the trust cut the net liability to ${cr((low?52:c.dbo)-v.f)}, saved ${cr(0.25*v.f)} of tax, and lowers next year’s interest cost. Employees’ gratuity is now partly backed by real assets.`);
  else story.push('The obligation is entirely unfunded: it is a promise to employees with no assets behind it, and the interest cost runs at 7% a year.');
  fin=c.cash<10?1:c.cash<13?5.5:4+0.4*v.f; if(low)fin-=3; if(high)fin-=1;
  ppl=4+0.35*v.f-(low?5:0)-(high?1.5:0);
  return{fin:sc(fin),ppl:sc(ppl),story,
   table:[['','Before','After your call'],['Gratuity obligation',cr(40),cr(low?52:c.dbo)],['Trust assets',cr(0),cr(v.f)],['Cash',cr(24),cr(c.cash)]],
   cfo:'An actuarial assumption is an estimate, not a choice. HR owns the pay data behind it, so HR is the one the auditor will ask. Funding is a cash decision: it shrinks the liability but must leave headroom above the covenant.',
   weigh:['The salary growth assumption should match the rises the company actually gives (about 8% here).','A larger liability with no cash paid is a balance sheet event: it hits equity through OCI, not this year’s PAT.','Funding ₹10–16 cr cuts the liability and tax while keeping cash comfortably above ₹10 cr.']};}
},
// ---------------- 3. Cash flow ----------------
{id:'r3',topic:'Cash flow',title:'Profit is up, cash is down, the union wants its bonus',
 from:'R. Kumar, union secretary',role:'Union',
 brief:`<p>Kaveri made <b>₹60 crore profit</b> this year, and we want a <b>₹10 crore bonus</b> paid now.</p>
 <p><i>CFO’s note to you:</i> cash from operations is <b>−₹3 crore</b>, because a large retailer is paying late. We start with ₹25 crore cash, capex of ₹8 crore is committed, and the bank minimum is <b>₹5 crore</b>. A hiring freeze saves about ₹1 crore of cash a month.</p>
 <p>Decide how much bonus to pay now, how much to promise for the first quarter of next year, and whether to freeze hiring.</p>`,
 levers:[
  {k:'n',label:'Bonus paid now',min:0,max:12,step:0.5,def:0,fmt:v=>cr(v)},
  {k:'l',label:'Bonus promised for Q1 next year',min:0,max:12,step:0.5,def:0,fmt:v=>cr(v)},
  {k:'m',label:'Hiring freeze',min:0,max:6,step:1,def:0,fmt:v=>v+(v==1?' month':' months')}],
 calc(v){const cfo=-3-v.n+v.m,close=25+cfo-8,tot=v.n+v.l,pat=60-0.75*tot+0.75*v.m;return{cfo,close,tot,pat};},
 live(v){const c=this.calc(v);return{
  title:'Cash flow and profit, this year',
  rows:[['Opening cash',cr(25)],['Cash from operations before bonus',cr(-3)],['Bonus paid now',cr(-v.n),'hl'],['Hiring freeze saving',cr(v.m),'hl'],['Cash from operations',cr(c.cfo),'b'],['Capex',cr(-8)],['Closing cash',cr(c.close),'b'],['PAT after the full bonus cost',cr(c.pat)],['Bonus payable on the balance sheet',cr(v.l)]],
  kpis:[{l:'Closing cash vs ₹5 cr minimum',v:cr(c.close),ok:c.close>=5},{l:'Total bonus offered',v:cr(c.tot),ok:c.tot>=10&&c.tot<=11}]};},
 outcome(v){const c=this.calc(v);const story=[];let fin=9.5,ppl=9;
  if(c.tot>=10&&v.n>=4){story.push(`The union accepted: ${cr(v.n)} now${v.l>0?' and '+cr(v.l)+' in Q1':''}. Explaining the late customer payments made the instalments credible.`);}
  else if(c.tot>=10){story.push(`The union accepted the total of ${cr(c.tot)} but was angry that only ${cr(v.n)} comes now. Expect a harder negotiation next year.`);ppl-=3;}
  else if(c.tot>=7){story.push(`The union called ${cr(c.tot)} “a cut dressed as a bonus” and banned overtime for a month, costing about ₹3 cr of sales.`);ppl-=4;fin-=2;}
  else{story.push(`<b>The union began a work-to-rule.</b> Output fell for six weeks, costing about ₹8 cr of sales, and the dispute is now with the labour commissioner.`);ppl-=7;fin-=5;}
  if(c.tot>11.5){story.push(`You offered ${cr(c.tot)}, more than was asked. The extra ${cr(c.tot-10)} reduces PAT and sets next year’s starting point higher.`);fin-=1.5;}
  if(c.close<5){story.push(`<b>Cash fell to ${cr(c.close)}, below the ₹5 cr minimum.</b> Treasury had to draw an emergency overdraft at 12%.`);fin-=4;}
  else story.push(`Closing cash: ${cr(c.close)}, above the bank minimum.`);
  if(v.m>=3){story.push(`A ${v.m}-month hiring freeze left shifts short. Overtime and burnout rose in the plants.`);ppl-=0.8*(v.m-2);}
  story.push(`Note: the whole bonus (${cr(c.tot)}) is a cost in this year’s income statement, even the part paid next year. Only the timing of the cash differs.`);
  return{fin:sc(fin),ppl:sc(ppl),story,
   table:[['','Union asked','Your call'],['Paid now',cr(10),cr(v.n)],['Paid in Q1',cr(0),cr(v.l)],['Closing cash','',cr(c.close)]],
   cfo:'Profit is earned when we sell; cash arrives when customers pay. A bonus based on profit has to be paid out of cash. Splitting the payment respects the union’s claim and keeps us above the bank minimum.',
   weigh:['The union is entitled to read ₹60 cr of profit as a reason for a bonus. Explaining cash timing builds trust.','The bonus cost is recognised this year whether paid now or later. The cash flow statement shows when the money actually leaves.','About ₹5 cr now and ₹5 cr in Q1, with at most a short freeze, satisfies the union and the bank.']};}
},
// ---------------- 4. Ratios ----------------
{id:'r4',topic:'Ratios',title:'Who gets the ₹4 crore incentive pool?',
 from:'Anil Rao, CEO',role:'CEO',
 brief:`<p>Unit X’s head says his revenue per employee rose <b>15%</b>, the best in the company, and wants most of the <b>₹4 crore incentive pool</b>. Unit Y’s head points to growth.</p>
 <p>Split the pool, and decide how much weight revenue per employee should carry in next year’s unit scorecards. The rest of the weight goes to profit growth and the share of good people kept.</p>`,
 levers:[
  {k:'s',label:'Share of the pool to Unit Y',min:0,max:100,step:5,def:50,fmt:v=>v+'%'},
  {k:'w',label:'Weight on revenue per employee next year',min:0,max:100,step:10,def:50,fmt:v=>v+'%'}],
 live(v){const px=(100-v.s)/100*400/1000,py=v.s/100*400/990;return{
  title:'Unit ratios, FY26',
  grid:[['','Unit X','Unit Y'],['Revenue','₹400 cr (flat)','₹336 cr (+12%)'],['Headcount','1,000 (−150)','990 (+90)'],['Revenue per employee','₹40.0 L (+15%)','₹33.9 L (+2%)'],['EBITDA growth','+6%','+14%'],['Good people who left','22%','11%'],['Customer complaints','+30%','−5%'],['Pool per employee (your split)',lk(px),lk(py)]],
  kpis:[{l:'To Unit X',v:cr(4*(100-v.s)/100)},{l:'To Unit Y',v:cr(4*v.s/100)}]};},
 outcome(v){const story=[];
  if(v.s<40)story.push(`Unit Y’s best sales managers saw growth go unrewarded. Two of them joined a competitor within the quarter.`);
  else if(v.s>85)story.push(`Unit X’s managers felt their efficiency work was ignored, and morale in X fell further.`);
  else story.push(`The split rewarded Unit Y’s growth while recognising Unit X’s cost discipline. Both heads accepted it.`);
  if(v.s<50)story.push(`Unit X’s ratio rose because it shed 150 people while revenue stayed flat. Complaints and attrition of good people are rising there: the ratio hid the problem.`);
  if(v.w>=50)story.push(`<b>With ${v.w}% of next year’s scorecard on revenue per employee, both units froze hiring to improve the ratio.</b> Unit Y turned down new orders it could not staff.`);
  else if(v.w>30)story.push(`At ${v.w}% weight, some managers started delaying hires to protect the ratio.`);
  else story.push(`With only ${v.w}% weight on the ratio, managers are judged mainly on profit growth and keeping good people, which is harder to game.`);
  const fin=10-Math.abs(v.s-65)/7-Math.max(0,v.w-30)/10-Math.max(0,20-v.w)/10, ppl=10-Math.max(0,55-v.s)/5-Math.max(0,v.s-85)/5-Math.max(0,v.w-30)/8;
  return{fin:sc(fin),ppl:sc(ppl),story,
   table:[['','Unit X','Unit Y'],['Your pool',cr(4*(100-v.s)/100),cr(4*v.s/100)]],
   cfo:'A ratio has a numerator and a denominator. Unit X improved the denominator by shrinking; Unit Y improved the numerator by growing. Reward the second and be careful what you put on the scorecard.',
   weigh:['Look at why a ratio moved: cutting headcount on flat revenue is not productivity.','Pair revenue per employee with growth, profit and retention of good people.','Anything heavily weighted in pay will be managed to, so keep easily gamed ratios at a low weight.']};}
},
// ---------------- 5. CVP ----------------
{id:'r5',topic:'Break-even (CVP)',title:'Run the leadership programme, and how?',
 from:'Anil Rao, CEO',role:'CEO',
 brief:`<p>Business units pay a fee per seat for our leadership programme. L&D is expected to <b>at least break even</b>, and I also want as many managers as possible properly developed.</p>
 <p>Choose the format and the fee per seat. A higher fee means fewer nominations. About <b>10% of those nominated drop out</b> before the programme starts.</p>
 <table class="mini"><tr><th></th><th>Classroom</th><th>Blended</th><th>Online</th></tr><tr><td>Fixed cost</td><td>₹9.0 L</td><td>₹7.0 L</td><td>₹5.4 L</td></tr><tr><td>Cost per seat</td><td>₹6,000</td><td>₹4,000</td><td>₹2,000</td></tr><tr><td>Maximum seats</td><td>72</td><td>90</td><td>100</td></tr><tr><td>Learning impact</td><td>Highest</td><td>High</td><td>Lower</td></tr></table>`,
 levers:[
  {k:'f',label:'Format',min:0,max:2,step:1,def:0,fmt:v=>['Classroom','Blended','Online'][v],seg:['Classroom','Blended','Online']},
  {k:'p',label:'Fee per seat',min:8000,max:25000,step:500,def:15000,fmt:v=>rs(v)}],
 calc(v){const F=[900000,700000,540000][v.f],vc=[6000,4000,2000][v.f],cap=[72,90,100][v.f],base=[70,70,62][v.f],q=[1,0.9,0.6][v.f];
  const nom=base*Math.pow(15000/v.p,1.3),seats=Math.min(nom,cap),cm=v.p-vc,be=cm>0?F/cm:Infinity,res=seats*cm-F,att=0.9*seats,act=att*cm-F;
  return{F,vc,cap,nom,seats,cm,be,res,att,act,q,dev:att*q};},
 live(v){const c=this.calc(v);return{
  title:'Programme break-even',
  rows:[['Fee per seat',rs(v.p)],['Cost per seat',rs(-c.vc)],['Contribution per seat',rs(c.cm),'b'],['Fixed cost',rs(-c.F)],['Break-even seats',isFinite(c.be)?Math.ceil(c.be)+' seats':'never','hl'],['Expected nominations',Math.round(c.nom)+(c.nom>c.cap?' (capped at '+c.cap+')':''),'hl'],['Margin of safety',c.seats>0?pc(100*(c.seats-c.be)/c.seats,0):'–'],['Surplus or loss if all attend',rs(c.res),'b']],
  kpis:[{l:'Seats vs break-even',v:Math.round(c.seats)+' / '+(isFinite(c.be)?Math.ceil(c.be):'∞'),ok:c.seats>=c.be},{l:'Margin of safety',v:c.seats>0?pc(100*(c.seats-c.be)/c.seats,0):'–',ok:c.seats>0&&(c.seats-c.be)/c.seats>=0.1,note:'drop-outs run at 10%'}]};},
 outcome(v){const c=this.calc(v);const story=[];
  story.push(`${Math.round(c.seats)} managers enrolled and <b>${Math.round(c.att)} attended</b> after drop-outs.`);
  story.push(c.act>=0?`The programme made a surplus of <b>${rs(c.act)}</b>.`:`<b>The programme lost ${rs(-c.act)}.</b> ${c.res>=0?'It would have broken even if everyone attended: the margin of safety was too thin to absorb the drop-outs.':'It was below break-even even before drop-outs.'}`);
  story.push(`Leadership impact: about <b>${Math.round(c.dev)}</b> managers developed to the standard of the classroom programme${v.f==2?'. Online reached many people but changed less behaviour':v.f==1?'. Blended kept most of the classroom impact at lower cost':''}.`);
  if(c.nom>c.cap*1.15)story.push(`Nominations (${Math.round(c.nom)}) far exceeded the ${c.cap} seats: you could have charged more.`);
  const fin=6+c.act/50000, ppl=(c.dev-25)/4.5;
  return{fin:sc(fin),ppl:sc(ppl),story,
   table:[['','Plan','Actual'],['Seats',Math.round(c.seats),Math.round(c.att)],['Break-even',Math.ceil(c.be),Math.ceil(c.be)],['Surplus or loss',rs(c.res),rs(c.act)]],
   cfo:'Break-even tells you the minimum. The margin of safety tells you whether you can absorb what usually goes wrong, here a 10% drop-out rate. A format change that cuts fixed cost can matter more than the fee.',
   weigh:['Classroom at ₹15,000 needs 100 seats against 70 nominations: it cannot break even at any fee.','Blended and online change the cost structure. Check the break-even against seats after drop-outs, not nominations.','The cheapest format is not automatically best: weigh the surplus against how many managers are really developed.']};}
},
// ---------------- 6. ABC ----------------
{id:'r6',topic:'Activity-based costing',title:'Sales is angry about its HR charge',
 from:'Vikram Shah, Head of Sales',role:'Sales head',
 brief:`<p>Your new activity-based charge bills Sales <b>₹107 lakh</b> for HR services. Under the old per-head method it was <b>₹80 lakh</b>. Go back to the old method.</p>
 <p><i>Your analyst’s note:</i> Sales has 160 people and <b>35% attrition</b>, so it needs 56 hires a year. Each hire costs ₹0.8 lakh in agency fees and about ₹1.2 lakh in lost sales while the new person ramps up. A retention plan for Sales (better onboarding, manager coaching) would cut attrition, with diminishing returns.</p>
 <p>Choose the charging method and how much to spend on retention in Sales.</p>`,
 levers:[
  {k:'b',label:'HR charging method',min:0,max:1,step:1,def:1,fmt:v=>['Per head (old)','Activity-based (new)'][v],seg:['Per head (old)','Activity-based (new)']},
  {k:'r',label:'Retention spend in Sales',min:0,max:40,step:5,def:0,fmt:v=>lk(v)}],
 calc(v){const a=35-14*(1-Math.exp(-v.r/15)),hires=160*a/100,abc=hires*0.8+24+38,charge=v.b?abc:80,saving=(56-hires)*2-v.r;return{a,hires,abc,charge,saving};},
 live(v){const c=this.calc(v);return{
  title:'Sales: HR charge and cost of attrition',
  rows:[['Sales attrition',pc(c.a)],['Hires needed',Math.round(c.hires)],['Recruitment (₹0.8 L per hire)',lk(c.hires*0.8)],['Payroll and admin',lk(24)],['Training',lk(38)],['Charge to Sales (activity-based)',lk(c.abc)],['Charge to Sales (your method)',lk(c.charge),'b'],['Retention spend',lk(-v.r),'hl'],['Net saving to the company',lk(c.saving),'b']],
  kpis:[{l:'Charge to Sales',v:lk(c.charge)},{l:'Net saving to the company',v:lk(c.saving),ok:c.saving>0}]};},
 outcome(v){const c=this.calc(v);const story=[];
  story.push(`Sales attrition fell to <b>${pc(c.a)}</b>${v.r?'':' (it did not fall: there was no retention plan)'}. The company ${c.saving>=0?'saved':'lost'} <b>${lk(Math.abs(c.saving))}</b> net of retention spend.`);
  if(v.b===0)story.push(`Going back to per-head charging pleased Vikram, but other departments now pay about ₹27 L of Sales’ hiring cost and Sales has no reason to care about attrition.`);
  else if(v.r===0)story.push(`Keeping the activity-based charge with no plan to help felt like a penalty. Vikram escalated to the CEO.`);
  else story.push(`Keeping the activity-based charge and funding retention turned the dispute into a joint plan. Vikram now sees his charge fall as attrition falls.`);
  if(v.r>25)story.push(`Spending above about ₹20 L added little: most of the attrition you can fix cheaply was already fixed.`);
  const fin=3+c.saving/2-(v.b===0?2:0), ppl=10-(c.a-20)*0.6-(v.b===1&&v.r===0?3:0)-(v.b===0?1:0);
  return{fin:sc(fin),ppl:sc(ppl),story,
   table:[['','Before','After your call'],['Sales attrition','35.0%',pc(c.a)],['Charge to Sales',lk(107),lk(c.charge)],['Net saving','–',lk(c.saving)]],
   cfo:'Activity-based costing shows what causes the cost. Sales pays more because it uses more recruiting. Hiding that in a per-head charge does not remove the cost; working on the driver does.',
   weigh:['The ABC charge is not a penalty: it shows the cost of 35% attrition.','The fix is to reduce the driver (hires), which lowers the charge and the real cost together.','Retention spend has diminishing returns: ₹15–20 L captures most of the saving here.']};}
}];
const api={ROUNDS,clamp};
if(typeof module!=='undefined')module.exports=api;else root.KAVERI=api;
})(this);
