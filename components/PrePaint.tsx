/**
 * Blocking inline script, runs before first paint:
 *  - colour mode: saved choice → system preference (no flash of the wrong mode)
 *  - intro: mark as seen if it already played this session, so the loader never flashes
 */
export function PrePaint() {
  const code = `(function(){var d=document.documentElement;d.classList.add('js');try{
var m=localStorage.getItem('op-mode');if(m!=='light'&&m!=='dark')m=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';d.dataset.mode=m;
if(sessionStorage.getItem('op-intro'))d.dataset.intro='seen';
}catch(e){d.dataset.mode='light';}})();`;
  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}
