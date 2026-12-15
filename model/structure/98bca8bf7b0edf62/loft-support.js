const $=id=>document.getElementById(id);
const mm=x=>x.toFixed(1)+' mm',pct=x=>Math.round(x*100)+'%',kn=x=>x.toFixed(1)+' kN';
const tr=values=>'<tr>'+values.map(v=>'<td>'+v+'</td>').join('')+'</tr>';
const d=await fetch('./loft-support.json').then(r=>r.json());
if(!d){$('load').textContent='This model revision has no loft study.';throw Error('No KW01 data');}
const xy=([x,y])=>[x*21,-y*21];
const line=([a,b],color,w)=>`<path d="M${xy(a)} L${xy(b)}" fill="none" stroke="${color}" stroke-width="${w}"/>`;
const names=['Side wing rear','Side wing front','Wing east','Folded link','Courtyard hip','Entrance north','End hip','Entrance south','Dormer deck','Wing west','West hip','House rear','House front','East hip','House west return'];
function render(key){
 const [,g,q]=d.config.cases.find(v=>v[0]===key);
 for(const b of document.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.case===key));
 $('load').textContent=`Permanent ${g.toFixed(2)} kN/m² on slope  ·  Variable ${q.toFixed(2)} kN/m² on plan`;
 const r=d.ridge[key],c=d.counts[key],x=d.west.map(p=>p.cases[key]);
 $('plan').innerHTML=d.lines.filter(l=>l.kind==='rafter').map(l=>line(l.axis,l.ratios[key]>1?'#c44824':'#bbc6be',l.ratios[key]>1?2:1.3)).join('')+
 d.lines.filter(l=>l.kind!=='rafter').map(l=>line(l.axis,l.kind==='wing'?'#ad7521':'#0c8169',l.kind==='wing'?7:4)).join('')+
 line([[9.455,4.405],[9.455,-11.781]],'#345981',4)+
 '<circle cx="198.555" cy="69.96" r="8" stroke="#345981" fill="#fff" stroke-width="3"/><text x="20" y="-117">ORIGINAL HOUSE</text><text x="120" y="294">NEW WING</text><text x="-66" y="76">Courtyard return</text><path d="M65 71H189" stroke="#345981" stroke-dasharray="4 4"/><text x="-66" y="194">West lining</text><path d="M31 190H146" stroke="#ad7521" stroke-dasharray="4 4"/>';
 $('ridge').innerHTML=`<div class="row"><div><small>End supports only</small><span class="value warn">${mm(r.deflectionMm)}</span></div><div><small>With rigid support</small><span class="value">${mm(r.proppedMm)}</span></div></div><p>The 16.19 m ridge exceeds the ${mm(r.comparisonMm)} comparison target on partial loading from ${r.directEnds} direct ends. An ideal support at the courtyard return divides it into 8.45 m and 7.74 m spans.</p><p><b>${kn(r.reactionKN)} service · ${kn(r.gravityUlsKN)} factored</b> at that point. The floor steel is offset 85 mm from the ridge. A post would intrude into the access route. The transfer and foundations remain unresolved.</p>`;
 $('wing').innerHTML=`<p class="quiet">If rigidly supported, these courses would deliver ${kn(x.reduce((a,c)=>a+c.gKN+c.qKN,0))} to the wall before its own weight. See the movement comparison below.</p>`;
 $('original').textContent=`The wall beside the stair would put about ${kn(Math.max(...d.original.map(v=>v.cases[key].gKN+v.cases[key].qKN)))} per course onto replacement joists. There is no verified bearing line directly below. Keep these walls as linings. Their concealed heads have been lowered clear of the rafters.`;
 $('count').textContent=`${c.flagged} of ${c.total} pieces exceed a screening target`;
 $('wide').textContent=`Testing a wider 72 × 220 mm section at unchanged depth leaves ${c.widerFlagged} over target. This is a comparison only. Check actual wall plates and opening loads before changing timber sizes or adding more walls.`;
 $('rows').innerHTML=d.groups.map((g,i)=>{const f=g.cases[key],s=d.critical[f.critical],v=s.cases[key];return tr([names[i],g.count,`<a href="./?element=${f.critical}">${f.critical}</a>`,s.lengthM.toFixed(2)+' m',pct(v.bendingRatio),v.finalMm.toFixed(1)+' / '+mm(v.limitMm),f.flagged?`<b class="warn">${f.flagged}</b>`:'0']);}).join('');
 $('props').innerHTML=x.map((v,i)=>tr([d.west[i].id,kn(v.gKN+v.qKN),kn(v.gravityUlsKN),mm(v.freeContactMovementMm),mm(v.seatMovementMm)])).join('');
 $('steel').innerHTML=d.steel[key].map(v=>tr([v.id,mm(v.floorOnlyMm),mm(v.withPropMm),mm(v.targetMm),pct(v.bendingRatio)])).join('');
 $('other').textContent='Other ridges under partial loading only. '+d.otherRidges[key].map(r=>r.id+' has '+r.directEnds+' directly assigned ends and '+mm(r.deflectionMm)+' estimated movement over '+r.lengthM.toFixed(2)+' m.').join(' ');
}
document.querySelectorAll('[data-case]').forEach(b=>b.onclick=()=>render(b.dataset.case));
render('reference');
