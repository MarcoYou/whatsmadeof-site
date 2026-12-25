// Measure the actual stop centers so the route also fits narrow and zoomed views.
function drawRoad(id){
 const svg=el('roads');
 const bounds=svg.getBoundingClientRect();
 if(!bounds.width)return;
 const [branch,index]=id.split('-');
 const centers={};
 for(const key of ids){
  const tile=el('tile-'+key);
  const [group,n]=key.split('-');
  tile.toggleAttribute('data-visited',group===branch?+n<=+index:group==='fab');
  const pin=tile.querySelector('.pin').getBoundingClientRect();
  centers[key]={x:pin.left-bounds.left+pin.width/2,y:pin.top-bounds.top+pin.height/2};
 }
 for(const exit of document.querySelectorAll('[data-exit]')){
  const kind=exit.dataset.exit;
  const target=kind===branch?id:kind==='ddr'?'ddr-4':'hbm-3';
  if(exit.dataset.target===target)continue;
  exit.dataset.target=target;
  exit.innerHTML=['structure','supply','trade'].map(v=>a(route(v,target),title[v])).join('');
 }
 const gutter=(el('fab').getBoundingClientRect().left-bounds.left)/2;
 const right=bounds.width-gutter;
 const turn=el('junction').getBoundingClientRect();
 const mid=turn.top-bounds.top+turn.height/2;
 const fab=centers['fab-4'], ddr=centers['ddr-1'], hbm=centers['hbm-1'];
 const radius=Math.min(22,ddr.x-gutter-10);
 const lanes=[],highlight=[],arrows=[];
 function lane(d,active){
  const layer=active?highlight:lanes;
  layer.push('<path class="lane'+(active?' active':'')+'" d="'+d+'"/><path class="stripe" d="'+d+'"/>');
 }
 function arrow(x,y,angle=0){
  arrows.push('<path class="direction" transform="translate('+x+' '+y+') rotate('+angle+')" d="M-3 -3L1 0L-3 3"/>');
 }
 for(const group of Object.keys(steps)){
  for(let i=1;i<steps[group].length;i++){
   const from=centers[group+'-'+i], to=centers[group+'-'+(i+1)];
   lane('M'+from.x+' '+from.y+'H'+to.x,group===branch?i<+index:group==='fab');
   arrow((from.x+to.x)/2,from.y);
  }
 }
 const r=radius;
 const start='M'+fab.x+' '+fab.y+'H'+(right-r)+'q'+r+' 0 '+r+' '+r+
  'V'+(mid-r)+'q0 '+r+' -'+r+' '+r+'H'+(gutter+r)+'q-'+r+' 0 -'+r+' '+r;
 lane(start+'V'+(ddr.y-r),branch!=='fab');
 lane('M'+gutter+' '+(ddr.y-r)+'V'+(hbm.y-r)+'q0 '+r+' '+r+' '+r+'H'+hbm.x,branch==='hbm');
 lane('M'+gutter+' '+(ddr.y-r)+'q0 '+r+' '+r+' '+r+'H'+ddr.x,branch==='ddr');
 arrow(right,(fab.y+mid)/2,90);
 arrow(bounds.width*.74,mid,180);
 arrow(bounds.width*.26,mid,180);
 arrow(gutter,(mid+ddr.y)/2,90);
 arrow(gutter,(ddr.y+hbm.y)/2,90);
 svg.innerHTML=[...lanes,...highlight,...arrows].join('');
}
new ResizeObserver(()=>{
 const selected=el('plan').querySelector('[aria-pressed=true]');
 if(selected&&!el('process').hidden)drawRoad(selected.id.slice(5));
}).observe(el('roadmap'));
