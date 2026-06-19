const canvas=document.getElementById("lifeCanvas"),ctx=canvas.getContext("2d");
const playPause=document.getElementById("playPause"),stepBtn=document.getElementById("step"),clearBtn=document.getElementById("clear"),randomBtn=document.getElementById("random"),speed=document.getElementById("speed"),cellSizeInput=document.getElementById("cellSize"),generationEl=document.getElementById("generation"),populationEl=document.getElementById("population");
let cellSize=Number(cellSizeInput.value),cols=0,rows=0,grid=[],running=false,timer=null,generation=0,drawing=false,drawValue=1;

const makeGrid=(r,c)=>Array.from({length:r},()=>Array(c).fill(0));

function resizeCanvas(){
  const rect=canvas.getBoundingClientRect(),dpr=window.devicePixelRatio||1;
  canvas.width=Math.floor(rect.width*dpr); canvas.height=Math.floor(rect.height*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);
  const nc=Math.floor(rect.width/cellSize),nr=Math.floor(rect.height/cellSize),ng=makeGrid(nr,nc);
  for(let r=0;r<Math.min(rows,nr);r++)for(let c=0;c<Math.min(cols,nc);c++)ng[r][c]=grid[r]?.[c]??0;
  cols=nc; rows=nr; grid=ng; draw();
}

function population(){return grid.reduce((a,row)=>a+row.reduce((b,v)=>b+v,0),0)}

function draw(){
  const rect=canvas.getBoundingClientRect();
  ctx.clearRect(0,0,rect.width,rect.height);
  ctx.fillStyle="#1e3a5f";
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)if(grid[r][c])ctx.fillRect(c*cellSize,r*cellSize,cellSize,cellSize);
  ctx.strokeStyle="#d8dee7"; ctx.lineWidth=.6;
  for(let c=0;c<=cols;c++){ctx.beginPath();ctx.moveTo(c*cellSize,0);ctx.lineTo(c*cellSize,rows*cellSize);ctx.stroke()}
  for(let r=0;r<=rows;r++){ctx.beginPath();ctx.moveTo(0,r*cellSize);ctx.lineTo(cols*cellSize,r*cellSize);ctx.stroke()}
  generationEl.textContent=generation; populationEl.textContent=population();
}

function neighbors(r,c){
  let n=0;
  for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){
    if(dr===0&&dc===0)continue;
    n+=grid[(r+dr+rows)%rows][(c+dc+cols)%cols];
  }
  return n;
}

function next(){
  const ng=makeGrid(rows,cols);
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
    const n=neighbors(r,c),alive=grid[r][c]===1;
    ng[r][c]=(alive&&(n===2||n===3))||(!alive&&n===3)?1:0;
  }
  grid=ng; generation++; draw();
}

function setRunning(value){
  running=value; playPause.textContent=running?"Pausar":"Iniciar";
  clearInterval(timer);
  if(running)timer=setInterval(next,Number(speed.value));
}

function eventCell(e){
  const rect=canvas.getBoundingClientRect();
  return {c:Math.floor((e.clientX-rect.left)/cellSize),r:Math.floor((e.clientY-rect.top)/cellSize)};
}
function paint(e){
  const {r,c}=eventCell(e);
  if(r>=0&&r<rows&&c>=0&&c<cols){grid[r][c]=drawValue;draw()}
}

canvas.addEventListener("pointerdown",e=>{drawing=true;const {r,c}=eventCell(e);if(r>=0&&r<rows&&c>=0&&c<cols)drawValue=grid[r][c]?0:1;canvas.setPointerCapture(e.pointerId);paint(e)});
canvas.addEventListener("pointermove",e=>{if(drawing)paint(e)});
canvas.addEventListener("pointerup",()=>drawing=false);
canvas.addEventListener("pointercancel",()=>drawing=false);

playPause.addEventListener("click",()=>setRunning(!running));
stepBtn.addEventListener("click",()=>{if(!running)next()});
clearBtn.addEventListener("click",()=>{setRunning(false);grid=makeGrid(rows,cols);generation=0;draw()});
randomBtn.addEventListener("click",()=>{setRunning(false);grid=grid.map(row=>row.map(()=>Math.random()<.28?1:0));generation=0;draw()});
speed.addEventListener("input",()=>{if(running)setRunning(true)});
cellSizeInput.addEventListener("input",()=>{cellSize=Number(cellSizeInput.value);resizeCanvas()});
window.addEventListener("resize",resizeCanvas);
resizeCanvas();
