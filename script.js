const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),3400)};

/* Mobile menu */
const burger=$('#burger'),links=$('#links');
burger.addEventListener('click',()=>{const o=links.classList.toggle('open');burger.setAttribute('aria-expanded',o)});
links.addEventListener('click',()=>links.classList.remove('open'));

/* Counters */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);
  const end=+e.target.dataset.count;let n=0;const step=Math.max(1,Math.round(end/36));
  const iv=setInterval(()=>{n+=step;if(n>=end){n=end;clearInterval(iv)}e.target.textContent=n},28)}),{threshold:.5});
$$('[data-count]').forEach(el=>io.observe(el));

/* Doctors */
const DOCTORS={
 'Family Medicine':[{name:'Dr. Amara Eze',role:'Consultant Family Physician',bio:'15 years in family medicine. Chronic disease, preventive care and care for the whole household.',img:'1559839734-2b71ea197ec2'},
  {name:'Dr. Yusuf Bello',role:'Family Physician',bio:'Focused on men\u2019s health, hypertension and diabetes management.',img:'1612349317150-e413f6a5b16d'}],
 'Paediatrics':[{name:'Dr. Funmi Adeleke',role:'Consultant Paediatrician',bio:'Newborn care, immunisations and childhood asthma. Gentle with nervous little patients.',img:'1594824476967-48c8b964273f'}],
 'Cardiology':[{name:'Dr. Chidi Okonkwo',role:'Consultant Cardiologist',bio:'Heart failure, hypertension and preventive cardiology. Echo and stress-test lead.',img:'1622253692010-333f2da6031d'}],
 "Women's Health":[{name:'Dr. Ngozi Obi',role:'Consultant Obstetrician & Gynaecologist',bio:'Antenatal care, fertility support and minimally invasive gynaecology.',img:'1582750433449-648ed127bb54'}],
 'Dental':[{name:'Dr. Tayo Ajayi',role:'Dental Surgeon',bio:'Family dentistry, implants and smile restoration in our dental suite.',img:'1622253692010-333f2da6031d'}],
 'Physiotherapy':[{name:'Dr. Halima Sani',role:'Lead Physiotherapist',bio:'Sports injuries, post-surgery rehabilitation and chronic back pain.',img:'1559839734-2b71ea197ec2'}]
};
const grid=$('#doctorGrid');
Object.entries(DOCTORS).forEach(([spec,docs])=>docs.slice(0,1).forEach(d=>{
  const el=document.createElement('article');el.className='doc';
  el.innerHTML=`<img src="https://images.unsplash.com/photo-${d.img}?auto=format&fit=crop&w=700&q=80" alt="${d.name}, ${spec} at NovaCare" loading="lazy">
  <div><span class="spec">${spec.toUpperCase()}</span><h3>${d.name}</h3><p><strong>${d.role}.</strong> ${d.bio}</p>
  <button class="btn btn-ghost" data-doc="${spec}|${d.name}">Book with ${d.name.split(' ')[1]}</button></div>`;
  grid.appendChild(el);
}));

/* Booking */
const specSel=$('#specialty'),docSel=$('#doctor'),dateIn=$('#date'),slotsEl=$('#slots'),hint=$('#slotHint');
let chosenSlot='';
const today=new Date();const iso=d=>d.toISOString().slice(0,10);
dateIn.min=iso(today);const max=new Date(today);max.setDate(max.getDate()+30);dateIn.max=iso(max);

function fillDoctors(){const s=specSel.value;docSel.innerHTML='';
  if(!s){docSel.disabled=true;docSel.innerHTML='<option value="">Choose specialty first</option>';return}
  docSel.disabled=false;docSel.innerHTML='<option value="">Any available doctor</option>'+DOCTORS[s].map(d=>`<option>${d.name}</option>`).join('');}
function renderSlots(){chosenSlot='';const s=specSel.value,d=dateIn.value;
  if(!s||!d){slotsEl.innerHTML='<p class="slot-empty">Select a specialty, doctor and date to see open times.</p>';hint.textContent='— pick a date';return}
  const day=new Date(d+'T12:00:00');
  if(day.getDay()===0){slotsEl.innerHTML='<p class="slot-empty">Specialist clinics rest on Sundays. Emergency care remains open 24 hours.</p>';hint.textContent='— Sunday';return}
  hint.textContent='— '+day.toLocaleDateString('en-NG',{weekday:'short',day:'numeric',month:'short'});
  const times=['8:30 am','9:15 am','10:00 am','10:45 am','11:30 am','1:00 pm','1:45 pm','2:40 pm','3:30 pm','4:15 pm','5:00 pm','5:45 pm'];
  const seed=(d+specSel.value+docSel.value).split('').reduce((a,c)=>a+c.charCodeAt(0),0);
  slotsEl.innerHTML=times.map((t,i)=>{const booked=(seed+i*3)%4===0;
    return `<button type="button" class="slot" data-t="${t}" ${booked?'disabled title="Already booked"':''}>${t}</button>`}).join('');
  slotsEl.querySelectorAll('.slot:not(:disabled)').forEach(b=>b.addEventListener('click',()=>{
    slotsEl.querySelectorAll('.slot').forEach(x=>x.classList.remove('sel'));b.classList.add('sel');chosenSlot=b.dataset.t;$('#formError').textContent='';}));
}
specSel.addEventListener('change',()=>{fillDoctors();renderSlots()});
docSel.addEventListener('change',renderSlots);
dateIn.addEventListener('change',renderSlots);

function preselect(spec,doc){specSel.value=spec;fillDoctors();if(doc)docSel.value=doc;
  if(!dateIn.value){const t=new Date(today);t.setDate(t.getDate()+1);dateIn.value=iso(t)}renderSlots();
  document.getElementById('book').scrollIntoView({behavior:'smooth',block:'center'});
  toast(spec+' selected — now pick a time that suits you.');}
$$('[data-book]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();preselect(a.dataset.book)}));
grid.addEventListener('click',e=>{const b=e.target.closest('[data-doc]');if(!b)return;const[s,d]=b.dataset.doc.split('|');preselect(s,d)});

let stage=1;
$('#bookForm').addEventListener('submit',e=>{e.preventDefault();const err=$('#formError');
  if(stage===1){
    if(!specSel.value)return err.textContent='Please choose a specialty.';
    if(!dateIn.value)return err.textContent='Please choose a date.';
    if(!chosenSlot)return err.textContent='Please pick an available time slot.';
    err.textContent='';stage=2;$('#patientFields').hidden=false;$('#stepPill').textContent='Step 2 of 2';
    $('#bookBtn').textContent='Confirm appointment ✓';$('#pname').focus();return;
  }
  const name=$('#pname').value.trim(),phone=$('#pphone').value.replace(/[\s-]/g,'');
  if(name.length<3)return err.textContent='Please enter the patient\u2019s full name.';
  if(!/^(\+234|0)[789][01]\d{8}$/.test(phone))return err.textContent='Please enter a valid Nigerian phone number, e.g. 0803 123 4567.';
  err.textContent='';
  const ref='NC-'+Math.random().toString(36).slice(2,7).toUpperCase();
  const day=new Date(dateIn.value+'T12:00:00').toLocaleDateString('en-NG',{weekday:'long',day:'numeric',month:'long'});
  $('#successText').innerHTML=`<strong>${name.split(' ')[0]}</strong>, your ${$('#visitType').value.toLowerCase()} with <strong>${docSel.value||'our '+specSel.value+' team'}</strong> is set for <strong>${day} at ${chosenSlot}</strong>.`;
  $('#bookRef').textContent=ref;
  $('#bookForm').hidden=true;$('#bookSuccess').hidden=false;$('#stepPill').textContent='Confirmed';
  toast('Appointment confirmed. Reference '+ref);
});
$('#bookAgain').addEventListener('click',()=>{stage=1;$('#bookForm').reset();fillDoctors();renderSlots();
  $('#patientFields').hidden=true;$('#bookForm').hidden=false;$('#bookSuccess').hidden=true;
  $('#stepPill').textContent='Step 1 of 2';$('#bookBtn').textContent='Continue →';});

/* Pathways */
const PATHS={
 heart:{t:'Heart health pathway',img:'1631217868264-e5b90bb7e133',alt:'Cardiology diagnostics at NovaCare',
  p:'For hypertension, cholesterol and family history of heart disease, we build a monitored plan instead of one-off visits.',
  steps:[['Assess','ECG, blood pressure profiling, lipids and a consultant review.'],['Plan','Medication where needed, plus diet, exercise and sleep targets you can keep.'],['Monitor','Home BP diary reviewed monthly; echo or stress test if indicated.'],['Review','Quarterly consultant check-ins with results explained in plain language.']]},
 diabetes:{t:'Diabetes care pathway',img:'1576091160399-112ba8d25d1d',alt:'Doctor reviewing diabetes results on a tablet',
  p:'Type 2 diabetes managed as a team sport: doctor, dietitian, pharmacist and you, with targets tracked every visit.',
  steps:[['Assess','HbA1c, kidney and eye screening, foot check and medication review.'],['Plan','Personalised meal guidance built around Nigerian food you actually eat.'],['Monitor','Glucose log reviews and dose adjustments between visits by phone.'],['Review','Three-monthly HbA1c with a clear report on what improved and what is next.']]},
 mother:{t:'Mother & baby pathway',img:'1638202993928-7267aad84c31',alt:'Antenatal consultation',
  p:'From first scan to first steps: antenatal visits, delivery planning with our partner maternity unit, and postnatal care for mother and baby together.',
  steps:[['Book in','First visit before 12 weeks: dating scan, bloods and a birth plan conversation.'],['Grow','Scheduled scans, growth checks and antenatal classes for both parents.'],['Deliver','Delivery with our consultant team and 24-hour newborn support.'],['Thrive','Six-week checks, immunisations and breastfeeding support.']]},
 child:{t:'Child wellness pathway',img:'1666214280557-f1b5022eb634',alt:'Paediatrician with a young patient',
  p:'Immunisations on schedule, growth tracked on charts you can see, and same-day appointments when your child is unwell.',
  steps:[['Start','Newborn check within the first week and an immunisation calendar.'],['Protect','All national schedule vaccines plus optional extras, explained clearly.'],['Grow','Height, weight and development milestones at every visit.'],['Support','Same-day sick-child slots and a nurse helpline for worried nights.']]}
};
const panel=$('#pathPanel');
function showPath(k){const d=PATHS[k];
  panel.innerHTML=`<div><h3>${d.t}</h3><p>${d.p}</p><ol class="steps">${d.steps.map((s,i)=>`<li><b>${i+1}</b><div><strong>${s[0]}</strong><span>${s[1]}</span></div></li>`).join('')}</ol></div>
  <img src="https://images.unsplash.com/photo-${d.img}?auto=format&fit=crop&w=1000&q=80" alt="${d.alt}" loading="lazy">`;}
showPath('heart');
$$('.tab').forEach(t=>t.addEventListener('click',()=>{$$('.tab').forEach(x=>x.classList.remove('active'));t.classList.add('active');showPath(t.dataset.path)}));

/* Health check plans */
const PLANS=[
 {name:'Essential Check',tag:'Start here',price:45000,items:['Doctor consultation','Full blood count & fasting sugar','Blood pressure & BMI','Urinalysis','Written results summary']},
 {name:'Executive Check',tag:'Most popular',price:120000,featured:true,items:['Everything in Essential','Lipid profile, liver & kidney function','ECG & chest X-ray','Abdominal ultrasound','Cancer screening markers','Consultant review & health plan']},
 {name:'Premium Whole-Body',tag:'Most thorough',price:250000,items:['Everything in Executive','Echocardiogram & stress test','Thyroid & hormone panel','Dental & eye screening','Dietitian session','12 months of follow-up reviews']}
];
let family=false;
const naira=n=>'₦'+n.toLocaleString('en-NG');
function renderPlans(){$('#plans').innerHTML=PLANS.map(p=>{
  const price=family?Math.round(p.price*4*.8):p.price;
  return `<article class="plan${p.featured?' featured':''}"><span class="tag">${p.tag}</span><h3>${p.name}</h3>
  <div class="price">${naira(price)}</div><p class="per">${family?'for a family of four (20% saved)':'per person, results same day'}</p>
  <ul>${p.items.map(i=>`<li>${i}</li>`).join('')}</ul>
  <button class="btn ${p.featured?'btn-coral':'btn-ghost'}" data-plan="${p.name}">Book this check</button></article>`}).join('');
  $$('[data-plan]').forEach(b=>b.addEventListener('click',()=>{preselect('Family Medicine');
    $('#preason').value=b.dataset.plan+(family?' (family of four)':'');toast(b.dataset.plan+' added to your booking.');}));
}
renderPlans();
$('#planToggle').addEventListener('click',e=>{family=!family;e.currentTarget.classList.toggle('on',family);renderPlans()});
