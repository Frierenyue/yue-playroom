// The same film print is used in the game reel and the live editor.
export function gameFrame(project){
  const film=document.createElement('span');
  film.className='game-frame';
  film.innerHTML=`<span class="game-window"><img alt="" draggable="false">
    <span class="game-copy">
      <span class="game-name"></span>
      <span class="game-kind"></span>
      <span class="game-subtitle"></span>
    </span>
  </span>`;
  film.querySelector('img').src=project.wideCoverUrl||project.coverUrl;
  const values=[project.title,project.kind,project.subtitle].map(v=>(v||'').trim());
  [...film.querySelector('.game-copy').children].forEach((node,i)=>node.textContent=values[i]);
  // Scale long edits in proportion to the available print area, keeping manual line breaks.
  const lines=(text,cols)=>text?text.split('\n').reduce((n,line)=>n+Math.max(1,Math.ceil(Array.from(line).length/cols)),0):0;
  const load=lines(values[0],11)*1.8+lines(values[1],20)+lines(values[2],21);
  if(load>5)film.style.setProperty('--copy-size',Math.max(.65,Math.sqrt(5/load)));
  return film;
}
