const courses = [
 {id:'hsk1',cover:'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=1000&q=85',title:'HSK 1 · Beginner',level:'BEGINNER',desc:'Build your foundation with essential words and simple sentences.',playlist:'PL-xEf99u1CLAh9yMdNkYlGiL7cSn8XvcJ',videoCount:44,type:'playlist'},
 {id:'hsk2',cover:'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1000&q=85',title:'HSK 2 · Elementary',level:'ELEMENTARY',desc:'Expand everyday vocabulary and communicate in familiar situations.',playlist:'PL-xEf99u1CLCCLw5msAli-QpVSiSg26pJ',videoCount:38,type:'playlist'},
 {id:'hsk3',cover:'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1000&q=85',title:'HSK 3 · Pre-intermediate',level:'PRE-INTERMEDIATE',desc:'Build longer sentences and strengthen reading and listening skills.',playlist:'PL-xEf99u1CLDb07zt6ec5oWYTJzTJaBc5',videoCount:61,type:'playlist'},
 {id:'hsk4a',cover:'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=1000&q=85',title:'HSK 4 上 · Intermediate',level:'INTERMEDIATE · PART 1',desc:'Study the first part of HSK 4 vocabulary, grammar and practical communication.',playlist:'PL-xEf99u1CLBhAwsUphT2_NPqlllbfwQf',videoCount:35,type:'playlist'},
 {id:'hsk4b',cover:'https://images.unsplash.com/photo-1519682337058-a94d519337bc?auto=format&fit=crop&w=1000&q=85',title:'HSK 4 下 · Intermediate',level:'INTERMEDIATE · PART 2',desc:'Continue HSK 4 with the second part of the course.',playlist:'PL-xEf99u1CLDe4v2LaMTXIly3IkSGf7hJ',videoCount:31,type:'playlist'},
 {id:'hsk5a',cover:'https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=1000&q=85',title:'HSK 5 上 · Upper intermediate',level:'UPPER INTERMEDIATE · PART 1',desc:'Develop advanced reading, vocabulary and expression in the first part of HSK 5.',playlist:'PL-xEf99u1CLAtQ0c2E3aznv74MUAHynHY',videoCount:73,type:'playlist'},
 {id:'hsk5b',cover:'https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=1000&q=85',title:'HSK 5 下 · Upper intermediate',level:'UPPER INTERMEDIATE · PART 2',desc:'Continue your HSK 5 studies with the second part of the course.',playlist:'PL-xEf99u1CLDn66TTalCF-uiWHKl78igD',videoCount:51,type:'playlist'},
 {id:'hsk6',cover:'https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?auto=format&fit=crop&w=1000&q=85',title:'HSK 6 · Advanced',level:'ADVANCED',desc:'Challenge yourself with advanced Chinese and exam preparation.',playlist:'PL-xEf99u1CLBhzKejzQkvF5UfiT87SW7c',videoCount:13,type:'playlist'},
 {id:'hskk',title:'HSKK · Speaking tests',level:'SPEAKING',desc:'Practise spoken Chinese with elementary, intermediate and advanced mock tests.',query:'HSKK mock test',type:'search'},
 {id:'listening',title:'HSK Listening & Mock Tests',level:'EXAM PRACTICE',desc:'Find listening practice and mock tests across HSK levels 1–6.',query:'HSK listening mock test',type:'search'},
 {id:'grammar',title:'Grammar, vocabulary & podcasts',level:'EXTRA PRACTICE',desc:'Explore grammar explanations, vocabulary lessons, podcasts and other channel topics.',query:'Chinese grammar vocabulary podcast',type:'search'}
];
const progressKey='xiaolinCourseProgressV2';
let completed=JSON.parse(localStorage.getItem(progressKey)||'[]');
const courseGrid=document.getElementById('courseGrid');
let currentCourse=null;
function isComplete(id){return completed.includes(id);}

const categoryParam=new URLSearchParams(location.search).get('category')||'all';
if(categoryParam==='hanyu'){location.replace('hanyu.html');}
const comingSoonCategories={
 hanyu:{title:'Hanyu',subtitle:'A thoughtful Chinese learning journey is on its way.'},
 'developing-chinese':{title:'Developing Chinese',subtitle:'We are preparing a structured programme to support your next step in Chinese.'},
 psle:{title:'PSLE Chinese',subtitle:'Focused learning resources for Singapore PSLE Chinese students are coming soon.'}
};
const comingSoon=comingSoonCategories[categoryParam];
if(comingSoon){
 document.title=comingSoon.title+' | Coming Soon | Xiaolin Chinese Teaching';
 const heading=document.querySelector('#courses h2');
 if(heading)heading.textContent=comingSoon.title;
 const intro=document.querySelector('#courses .section-heading p');
 if(intro)intro.textContent='A new learning experience is being prepared for you.';
 document.querySelector('.course-intro-banner')?.remove();
 courseGrid.hidden=true;
 document.getElementById('lessonWorkspace')?.setAttribute('hidden','');
 document.querySelector('#courses .table-note')?.setAttribute('hidden','');
 const panel=document.createElement('section');
 panel.className='course-coming-soon';
 panel.setAttribute('aria-labelledby','comingSoonTitle');
 panel.innerHTML='<div class="coming-panda" role="img" aria-label="A cheerful panda greeting with its paws clasped together"><svg viewBox="0 0 220 230" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><ellipse cx="110" cy="214" rx="65" ry="9" fill="#d8c7b5" opacity=".5"/><g class="panda-body"><path d="M53 147Q55 112 110 110Q165 112 167 147L178 203Q110 225 42 203Z" fill="#fff"/><path d="M67 145Q83 128 110 130Q137 128 153 145L160 204Q110 218 60 204Z" fill="#242124"/><path d="M75 151Q110 137 145 151L151 199Q110 211 69 199Z" fill="#fff"/><path d="M63 162Q35 156 39 187Q43 207 70 198L84 176Z" fill="#252226"/><path d="M157 162Q185 156 181 187Q177 207 150 198L136 176Z" fill="#252226"/><circle cx="110" cy="171" r="22" fill="#fff"/><path d="M95 174Q110 190 125 174" fill="none" stroke="#29252a" stroke-width="3" stroke-linecap="round"/></g><g class="panda-head"><circle cx="64" cy="52" r="29" fill="#252226"/><circle cx="156" cy="52" r="29" fill="#252226"/><ellipse cx="110" cy="77" rx="67" ry="61" fill="#fff"/><ellipse cx="82" cy="83" rx="19" ry="25" transform="rotate(28 82 83)" fill="#252226"/><ellipse cx="138" cy="83" rx="19" ry="25" transform="rotate(-28 138 83)" fill="#252226"/><circle cx="86" cy="83" r="5" fill="#fff"/><circle cx="134" cy="83" r="5" fill="#fff"/><ellipse cx="110" cy="103" rx="7" ry="5" fill="#252226"/><path d="M110 108Q102 119 94 110M110 108Q118 119 126 110" fill="none" stroke="#252226" stroke-width="3" stroke-linecap="round"/><ellipse cx="57" cy="105" rx="10" ry="5" fill="#f5b7ae" opacity=".65"/><ellipse cx="163" cy="105" rx="10" ry="5" fill="#f5b7ae" opacity=".65"/></g><g class="panda-greeting"><path d="M71 143Q82 117 98 132L110 155Q116 169 104 176Q91 181 84 164Z" fill="#252226"/><path d="M149 143Q138 117 122 132L110 155Q104 169 116 176Q129 181 136 164Z" fill="#252226"/><ellipse cx="102" cy="158" rx="13" ry="20" transform="rotate(-22 102 158)" fill="#fff"/><ellipse cx="118" cy="158" rx="13" ry="20" transform="rotate(22 118 158)" fill="#fff"/><path d="M110 145V171" stroke="#e7d8ca" stroke-width="2" stroke-linecap="round"/></g><path d="M44 34Q28 21 34 10M176 34Q192 21 186 10" fill="none" stroke="#d6a64f" stroke-width="4" stroke-linecap="round" class="panda-spark"/></svg><span class="panda-greeting-label">你好！</span></div><div class="coming-soon-copy"><span class="eyebrow">A NEW LEARNING EXPERIENCE</span><h3 id="comingSoonTitle"><span class="coming-word">Coming</span> <span class="soon-word">Soon</span><span class="coming-dots" aria-hidden="true">...</span></h3><p class="coming-soon-subtitle"></p><p class="coming-soon-thanks">Thank you for your interest, patience, and understanding.</p><span class="coming-soon-note">We look forward to learning Chinese together with you.</span></div>';
 panel.querySelector('.coming-soon-subtitle').textContent=comingSoon.subtitle;
 document.querySelector('#courses .section-heading').after(panel);
 const motionStyle=document.createElement('style');
 motionStyle.textContent=`
 #courses .course-coming-soon{position:relative;isolation:isolate;overflow:hidden;min-height:390px;margin-top:12px;padding:58px 30px;display:flex;align-items:center;justify-content:center;gap:clamp(30px,7vw,90px);background:linear-gradient(125deg,#fbf6f0 0%,#fff 52%,#f5eee6 100%);border:1px solid #eee3d7;border-radius:18px;text-align:center}
 #courses .course-coming-soon:before,#courses .course-coming-soon:after{content:"";position:absolute;width:260px;height:260px;border:1px solid rgba(169,50,44,.09);border-radius:50%;z-index:-1}
 #courses .course-coming-soon:before{left:-100px;top:-120px}
 #courses .course-coming-soon:after{right:-100px;bottom:-150px;width:340px;height:340px}
 .coming-panda{position:relative;width:190px;flex:0 0 190px;display:flex;flex-direction:column;align-items:center;filter:drop-shadow(0 12px 15px rgba(91,58,35,.12));animation:comingFloat 3.6s ease-in-out infinite}
 .coming-panda svg{display:block;width:100%;overflow:visible}
 .panda-body{transform-origin:110px 205px;animation:pandaBody 3.6s ease-in-out infinite}
 .panda-head{transform-origin:110px 105px;animation:pandaNod 3.6s ease-in-out infinite}
 .panda-greeting{transform-origin:110px 155px;animation:pandaGreeting 1.8s ease-in-out infinite}
 .panda-spark{animation:pandaSpark 1.8s ease-in-out infinite}
 .panda-greeting-label{margin-top:-5px;padding:5px 14px;border-radius:20px;background:#fff8eb;color:#a9322c;font-size:13px;font-weight:800;letter-spacing:.12em;border:1px solid #f0dfc8}
 @keyframes pandaBody{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
 @keyframes pandaNod{0%,100%{transform:rotate(0)}35%{transform:rotate(-3deg)}65%{transform:rotate(3deg)}}
 @keyframes pandaGreeting{0%,100%{transform:translateY(0) scale(1)}50%{transform:translateY(-3px) scale(1.04)}}
 @keyframes pandaSpark{0%,100%{opacity:.4}50%{opacity:1}}
 .coming-soon-copy{max-width:570px}
 .coming-soon-copy>.eyebrow{justify-content:center}
 .coming-soon-copy h3{margin:18px 0 16px;font-size:clamp(42px,6vw,68px);line-height:1.05;letter-spacing:-.065em;color:#292522}
 .coming-word{color:#a9322c;display:inline-block;animation:comingReveal 1.1s both}
 .soon-word{display:inline-block;animation:comingReveal 1.1s .2s both}
 .coming-dots{display:inline-block;color:#c69b58;animation:dotPulse 1.5s ease-in-out infinite}
 .coming-soon-subtitle{margin:0 auto 14px;max-width:460px;color:#71685f;font-size:15px;line-height:1.8}
 .coming-soon-thanks{margin:0 0 10px;color:#a9322c;font-size:14px;font-weight:700}
 .coming-soon-note{font-size:11px;letter-spacing:.04em;color:#93877b}
 @keyframes comingFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-9px)}}
 @keyframes comingReveal{from{opacity:0;transform:translateY(15px);filter:blur(5px)}to{opacity:1;transform:translateY(0);filter:blur(0)}}
 @keyframes dotPulse{0%,100%{opacity:.35;transform:translateY(0)}50%{opacity:1;transform:translateY(-3px)}}
 @media(max-width:680px){#courses .course-coming-soon{min-height:350px;padding:42px 20px;flex-direction:column;gap:25px}.coming-panda{width:145px;flex-basis:145px}.coming-soon-copy h3{font-size:clamp(40px,12vw,56px)}.coming-soon-subtitle{font-size:13px}}
 @media(prefers-reduced-motion:reduce){.coming-panda,.panda-body,.panda-head,.panda-greeting,.panda-spark,.coming-word,.soon-word,.coming-dots{animation:none!important}}
 `;
 document.head.appendChild(motionStyle);
}

const visibleCourses=categoryParam==='hsk'?courses.filter(c=>/^hsk[1-6]/.test(c.id)):categoryParam==='all'?courses:[];
function renderCourses(){
 const heading=document.querySelector('#courses h2');if(heading)heading.textContent=categoryParam==='hsk'?'HSK Courses':categoryParam==='all'?'Explore our courses':categoryParam.toUpperCase()+' Courses';
 const intro=document.querySelector('#courses .section-heading p');if(intro&&categoryParam==='hsk')intro.textContent='Choose your HSK level to view its lessons and enter the online classroom.';
 courseGrid.innerHTML=visibleCourses.map((c,i)=>{const done=isComplete(c.id),pct=done?100:0;return '<article class="course-card '+(i<3?'beginner':i<6?'intermediate':'advanced')+' '+(currentCourse&&currentCourse.id===c.id?'selected-course':'')+'"><img class="course-cover" src="'+(c.cover||'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=1000&q=85')+'" alt="'+c.title+' course cover" loading="lazy"><div class="course-card-content"><div class="course-top"><span class="level-tag">'+c.level+'</span></div><h3>'+c.title+'</h3><p>'+c.desc+'</p><div class="course-card-progress"><div><span>Course progress</span><strong>'+pct+'%</strong></div><div class="course-mini-track"><span style="width:'+pct+'%"></span></div></div><div class="course-card-foot"><span>'+(done?'✓ Completed':(c.videoCount?c.videoCount+' videos':'Explore videos'))+'</span><button type="button" data-course="'+c.id+'">'+(currentCourse&&currentCourse.id===c.id?'Selected · Open':'Open classroom →')+'</button></div></div></article>';}).join('');

}
function openCourse(id){
 currentCourse=courses.find(c=>c.id===id)||visibleCourses[0]||courses[0];
 location.href='classroom.html?course='+encodeURIComponent(currentCourse.id);
 return;let url,title;
 if(currentCourse.type==='playlist'){url='https://www.youtube-nocookie.com/embed/videoseries?list='+currentCourse.playlist;title=currentCourse.title+' playlist';document.getElementById('openPlaylist').href='https://www.youtube.com/playlist?list='+currentCourse.playlist;}
 else{url='https://www.youtube-nocookie.com/embed?listType=search&list='+encodeURIComponent('Xiaolin Chinese Teaching '+currentCourse.query);title=currentCourse.title+' videos';document.getElementById('openPlaylist').href='https://www.youtube.com/results?search_query='+encodeURIComponent('Xiaolin Chinese Teaching '+currentCourse.query);}
 document.getElementById('coursePlayer').src=url;document.getElementById('lessonTitle').textContent=title;document.getElementById('lessonDescription').textContent=currentCourse.desc+(currentCourse.type==='search'?' Select a relevant result in YouTube to start learning.':' Play the playlist below; use the playlist menu to choose a lesson.');
 const done=isComplete(id),pct=done?100:0;document.getElementById('lessonStatus').textContent=done?'Course completed':'In progress · 0%';
 document.getElementById('selectedCourseProgress').innerHTML='<div class="selected-progress-label"><strong>'+currentCourse.title+'</strong><span>'+pct+'% complete</span></div><div class="selected-progress-track"><span style="width:'+pct+'%"></span></div><small>'+(done?'You have marked this course as complete.':'Mark this course complete when you finish studying its playlist.')+'</small>';
 document.getElementById('completeLesson').textContent=done?'✓ Completed — mark incomplete':'✓ Mark this course complete';
 renderCourses();

}
courseGrid.addEventListener('click',event=>{const button=event.target.closest('[data-course]');if(button){openCourse(button.dataset.course);}});

const params=new URLSearchParams(location.search);const requestedCourse=params.get('course');if(requestedCourse&&courses.some(c=>c.id===requestedCourse))openCourse(requestedCourse);else renderCourses();
document.getElementById('menuToggle').addEventListener('click',()=>document.getElementById('mainNav').classList.toggle('open'));
document.querySelectorAll('#mainNav a').forEach(a=>a.addEventListener('click',()=>document.getElementById('mainNav').classList.remove('open')));
document.getElementById('year').textContent=new Date().getFullYear();

// Admin-managed course catalogue (published records from Supabase).
// This catalogue contains course metadata only; lesson content is connected separately.
(async function loadManagedCourseCatalogue(){
 const grid=document.getElementById('courseGrid');
 if(!grid)return;
 const config=window.XIAOLIN_SUPABASE_CONFIG||{};
 if(!window.supabase||!config.url||!config.anonKey)return;
 const client=window.supabase.createClient(config.url,config.anonKey,{
   auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}
 });
 let catalogue;
 try{
   const {data,error}=await client.rpc('list_published_courses');
   if(error)throw error;
   catalogue=data||[];
 }catch(error){
   console.error('Could not load published course catalogue:',error);
   return;
 }
 if(!catalogue.length)return;

 const section=document.createElement('section');
 section.className='managed-course-section';
 section.innerHTML='<div class="managed-course-heading"><div><div class="eyebrow">NEW COURSE CATALOGUE</div><h2>Courses from Xiaolin</h2></div><p>Courses published by the teaching team.</p></div><div class="managed-course-grid" id="managedCourseGrid"></div><p class="managed-course-note" id="managedCourseMessage" role="status" aria-live="polite"></p>';
 grid.insertAdjacentElement('afterend',section);
 const managedGrid=section.querySelector('#managedCourseGrid');
 const message=section.querySelector('#managedCourseMessage');

 let user=null;
 let premium=false;
 try{
   const {data}=await client.auth.getUser();
   user=data?.user||null;
   if(user){
     const {data:access,error}=await client.rpc('has_premium_access',{check_user_id:user.id});
     if(!error)premium=access===true;
   }
 }catch(error){console.warn('Could not check course entitlement:',error);}

 const escapeHtml=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
 managedGrid.innerHTML=catalogue.map(course=>{
   const isPremium=course.access_level==='premium';
   const locked=isPremium&&!premium;
   const accessLabel=isPremium?'PREMIUM':'FREE';
   const actionLabel=locked?(user?'Premium access required':'Sign in for Premium'):'View course';
   return '<article class="managed-course-card"><div class="managed-course-card-top"><span class="managed-course-access '+(isPremium?'premium':'free')+'">'+accessLabel+'</span><span class="managed-course-published">PUBLISHED</span></div><h3>'+escapeHtml(course.title)+'</h3><p>'+escapeHtml(course.description||'Explore this Chinese learning course.')+'</p><button type="button" data-managed-course="'+escapeHtml(course.id)+'" data-managed-slug="'+escapeHtml(course.slug)+'" data-locked="'+String(locked)+'">'+actionLabel+' →</button></article>';
 }).join('');

 managedGrid.addEventListener('click',async event=>{
   const button=event.target.closest('[data-managed-course]');
   if(!button)return;
   const course=catalogue.find(item=>item.id===button.dataset.managedCourse);
   if(!course)return;
   const isPremium=course.access_level==='premium';
   if(isPremium&&!user){
     location.href='student-login.html?next='+encodeURIComponent('courses.html');
     return;
   }
   if(isPremium&&!premium){
     message.textContent='This is a Premium course. Please choose a membership plan to request Premium access.';
     return;
   }
   message.textContent='“'+course.title+'” is published in the course catalogue. Its lessons and learning materials have not been connected yet.';
 });
 const style=document.createElement('style');
 style.textContent=`
 .managed-course-section{max-width:1840px;margin:46px auto 20px;padding:0 clamp(18px,4vw,60px)}
 .managed-course-heading{display:flex;justify-content:space-between;align-items:end;gap:18px;flex-wrap:wrap;margin-bottom:20px}
 .managed-course-heading h2{font-size:clamp(24px,3vw,34px);margin:7px 0}
 .managed-course-heading p,.managed-course-note{color:var(--muted);font-size:13px;line-height:1.7}
 .managed-course-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}
 .managed-course-card{border:1px solid var(--line);background:#fff;padding:22px;display:flex;flex-direction:column;min-height:210px}
 .managed-course-card-top{display:flex;justify-content:space-between;gap:8px;align-items:center}
 .managed-course-access,.managed-course-published{font-size:10px;font-weight:800;letter-spacing:.07em}
 .managed-course-access{padding:6px 9px;border-radius:20px}
 .managed-course-access.free{background:#edf7ef;color:#246b36}
 .managed-course-access.premium{background:#f8eee4;color:#895522}
 .managed-course-published{color:var(--muted)}
 .managed-course-card h3{font-size:19px;margin:18px 0 8px}
 .managed-course-card p{font-size:13px;line-height:1.7;color:var(--muted);margin:0 0 20px}
 .managed-course-card button{margin-top:auto;align-self:flex-start;border:0;background:#982b2d;color:#fff;padding:11px 15px;font:700 12px "DM Sans";cursor:pointer}
 .managed-course-note:empty{display:none}
 .managed-course-note{margin-top:15px;padding:12px;background:#f8f3ec}
 @media(max-width:800px){.managed-course-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
 @media(max-width:540px){.managed-course-grid{grid-template-columns:1fr}}
 `;
 document.head.appendChild(style);
})();
