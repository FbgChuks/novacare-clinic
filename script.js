document.getElementById('navBtn').onclick=()=>document.querySelector('nav').classList.toggle('open');

const bf=document.getElementById('bookForm');
if(bf){bf.onsubmit=e=>{e.preventDefault();const msg=bf.querySelector('.msg');
if(!bf.checkValidity()){msg.textContent='Please complete the highlighted fields correctly.';bf.reportValidity();return;}
msg.textContent='Thank you. Your request has been received and we will confirm shortly.';bf.reset();};}