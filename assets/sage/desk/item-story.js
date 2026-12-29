// Each arrow is either a real process or a path down the drawing.
// Sibling components are deliberately shown side by side without arrows.
const ai={
 heading:'AI 모델을 실행할 때',
 steps:[['L5-6','SSD','저장'],['L5-4','메모리','불러오기'],['L5-3','GPU','연산']],
 text:'한 번 내려받은 AI 모델은 다음에도 SSD에서 바로 불러올 수 있습니다.',
 question:'SSD가 빠르면 답변도 빨라질까요?',
 answer:'모델은 빨리 불러옵니다. 답변 속도는 주로 GPU와 메모리가 좌우합니다.'
}
const memory={
 ...ai,
 text:'CPU와 GPU는 같은 메모리에 담긴 모델과 데이터를 함께 읽습니다.',
 question:'메모리가 크면 무엇이 좋을까요?',
 answer:'더 큰 모델을 메모리에 올리거나 한 번에 더 긴 대화 내용을 처리할 수 있습니다.'
}
const gpu={
 ...ai,
 text:'GPU는 메모리에서 모델의 가중치를 읽고 여러 계산을 동시에 수행합니다.',
 question:'AI 계산에 GPU를 왜 쓸까요?',
 answer:'한 번에 많은 수를 곱하고 더해야 합니다. GPU는 같은 연산을 병렬로 처리하는 데 유리합니다.'
}
const drive={
 heading:'가속 페달을 밟을 때',
 steps:[['L0','배터리','전력 공급'],['L1','구동 장치','회전'],['L3','바퀴','주행']],
 text:'배터리에서 나온 전기로 모터가 돌고, 감속기와 구동축을 거쳐 바퀴에 힘이 전달됩니다.',
 question:'속도를 줄일 때는 어떻게 될까요?',
 answer:'회생 제동을 할 때는 바퀴가 모터를 돌립니다. 이때 만들어진 전기가 배터리에 다시 저장됩니다.'
}
const launch={
 heading:'스타십이 이륙할 때',
 steps:[['L0-3','엔진','이륙'],['L1-8','핫스테이지 고리','단 분리'],['L6-2','위성','궤도 배치']],
 question:'왜 부스터를 분리할까요?',
 answer:'연료를 쓴 부스터를 떼어 내면 우주선이 더 가벼워져 남은 연료로 속도를 높일 수 있습니다.'
}
function example(slug,key){
 if(slug==='semiconductor-nvme-ssd'&&key==='root'){
  return {...ai,steps:[['root','SSD','저장'],['memory.webp','메모리','불러오기'],['gpu.webp','GPU','연산']]}
 }
 if(slug==='ai-dgx-spark'){
  if(key==='L5-4')return memory
  if(key==='L5-3')return gpu
  if(key==='root'||key==='L5-6')return ai
 }
 if(/^automotive-tesla-model-[ys]$/.test(slug)&&['root','L0','L1','L2','L3'].includes(key)){
  return key==='L2'?{...drive,steps:[drive.steps[0],['L2','전륜 모터','회전'],drive.steps[2]]}:drive
 }
 if(slug==='space-starship'&&['root','L0','L0-3','L1-8'].includes(key))return launch
}
export function storyCard({slug,nodes,name,partSpec=k=>nodes[k].spec,stage,groups,children,thumb,drawingView,esc,ic}){
 const story=document.getElementById('story')
 function context(key){
  const whole=key==='root',parent=key.split(/[-~]/)[0]
  const parts=whole?groups:children(key)
  if(stage){
   const i=Math.max(0,Math.min(groups.indexOf(key)-1,groups.length-3))
   const steps=groups.slice(i,i+3).map(k=>[k,name(k)])
   return {heading:'공정 순서',steps,question:whole?'첫 단계에서는 무엇을 하나요?':'',answer:whole?partSpec(groups[0]):''}
  }
  if(!parts.length){
   const path=[...new Set(['root',parent,key])]
   const position={heading:'구조 위치',steps:path.map(k=>[k,name(k)])}
   // Use the local explanatory quote, never supplier claims from a different node.
   for(const {quote} of nodes[key].materials||[]){
    const match=quote?.match(/^([^:：]{2,22})[:：] (.{6,90}다\.)$/u)
    if(match&&match[2]!==partSpec(key))return {...position,question:match[1]+'의 역할은?',answer:match[2]}
   }
   if(parent!==key&&partSpec(parent)&&partSpec(parent)!==partSpec(key)){
    return {...position,question:name(parent)+'의 구성은?',answer:partSpec(parent)}
   }
   return position
  }
  const keys=parts.slice(0,3)
  const focus=keys.find(k=>partSpec(k)&&partSpec(k)!==partSpec(key))
  const answer=focus?partSpec(focus):''
  return {heading:'주요 구성',steps:keys.map(k=>[k,name(k)]),siblings:true,
   question:answer?name(focus)+'의 특징은?':'',answer}
 }
 return key=>{
  const {heading,steps,text,question,answer,siblings}=example(slug,key)||context(key)
  // A picture of another part leads to that part. The one on screen is only marked.
  const stepsHTML=steps.map(([k,title,caption])=>{
   const face=`<span></span><b class="kit-label">${esc(title)}</b>${caption?'<small class="kit-caption">'+esc(caption)+'</small>':''}`
   return k!==key&&nodes[k]?`<button type="button" class="story-step" ${k==='root'?'data-action="vehicle"':`data-key="${esc(k)}"`} aria-label="${esc(title)} 보기">${face}</button>`:
    `<div class="story-step"${k===key&&key!=='root'?' aria-current="true"':''}>${face}</div>`
  }).join(siblings?'':ic('arrow-right'))
  story.innerHTML=`<h3 class="story-title kit-caption">${ic('flow')}${esc(heading)}</h3>
   <div class="story-flow">${stepsHTML}</div>
   ${text?'<p class="kit-body">'+esc(text)+'</p>':''}
   ${answer?'<div class="story-qa"><h3 class="kit-label">'+esc(question)+'</h3><p class="kit-body">'+esc(answer)+'</p></div>':''}`
  story.querySelectorAll('.story-step span').forEach((el,i)=>{
   const [k]=steps[i]
   if(k==='root'||k.endsWith('.webp')){
    const img=new Image()
    img.alt='';img.src=k==='root'?thumb(slug):'assets/sage/desk/'+k
    el.append(img)
   }else drawingView.sample(el,k)
  })
  return heading==='구조 위치'
 }
}
