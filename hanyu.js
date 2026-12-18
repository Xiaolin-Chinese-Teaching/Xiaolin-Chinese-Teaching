const hanyuLessons=[
[1,"你好","Hello!"],[2,"我爱爸爸妈妈","I Love Dad and Mom"],[3,"爸爸是老师","Dad Is a Teacher"],[4,"你叫什么名字","What Is Your Name?"],[5,"我爱我家","I Love My Family · Unit 1 Review"],[6,"哥哥去学校","Older Brother Goes to School"],[7,"我们上课吧","Let's Start Class!"],[8,"我们吃午饭","We Eat Lunch"],[9,"小华打球","Xiaohua Plays Ball"],[10,"我的一天","My Day · Unit 2 Review"],[11,"这是我的书","This Is My Book"],[12,"我有两本书","I Have Two Books"],[13,"你家有电脑吗","Does Your Family Have a Computer?"],[14,"书在书架上","The Books Are on the Bookshelf"],[15,"我的房间","My Room · Unit 3 & Book 1 Review"]
];
const sections=[
["生词 · Vocabulary","Chinese characters, pinyin, part of speech, English meaning and Burmese translation."],
["课文 · Text & Translation","The reading text or dialogue with pinyin, English translation and Burmese translation."],
["语法 · Grammar","Core sentence patterns, word-order rules and example sentences."],
["写汉字 · Character Writing","Target Chinese characters, stroke names, stroke counts and writing tips."],
["文化 · Culture","Culture, etiquette and language insights connected with the lesson."],
["综合练习 · Exercises","Reading, pinyin, listening, matching, writing and other comprehensive practice."]
];
const root=document.getElementById('hanyuLessons');
root.innerHTML=hanyuLessons.map(([n,zh,en])=>'<article class="hanyu-lesson-card" id="lesson-'+n+'"><button class="hanyu-lesson-toggle" type="button" aria-expanded="false" aria-controls="lesson-content-'+n+'"><span><span class="lesson-index">LESSON '+String(n).padStart(2,'0')+'</span><span class="lesson-name">'+zh+' · '+en+'</span></span><span class="lesson-open">Study lesson ＋</span></button><div class="hanyu-lesson-content" id="lesson-content-'+n+'"><div class="hanyu-sections">'+sections.map(([title,desc])=>'<section class="hanyu-section"><h3>'+title+'</h3><p>'+desc+'</p></section>').join('')+'</div><button class="hanyu-speak" type="button" data-speak="'+zh+'">🔊 Listen to lesson title</button></div></article>').join('');
root.addEventListener('click',e=>{const btn=e.target.closest('.hanyu-lesson-toggle');if(btn){const card=btn.closest('.hanyu-lesson-card');const open=card.classList.toggle('open');btn.setAttribute('aria-expanded',String(open));btn.querySelector('.lesson-open').textContent=open?'Close lesson −':'Study lesson ＋';}});
root.addEventListener('click',e=>{const btn=e.target.closest('[data-speak]');if(!btn)return;if(!('speechSynthesis'in window)){alert('Text-to-speech is not supported in this browser.');return;}speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(btn.dataset.speak);utterance.lang='zh-CN';utterance.rate=.85;const voices=speechSynthesis.getVoices();const voice=voices.find(v=>v.lang.toLowerCase().startsWith('zh'));if(voice)utterance.voice=voice;speechSynthesis.speak(utterance);});
document.getElementById('year').textContent=new Date().getFullYear();