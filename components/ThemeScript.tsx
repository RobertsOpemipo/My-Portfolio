import { ALLOW_VISITOR_THEME_SWITCH, DEFAULT_THEME, STORAGE_KEYS, THEMES } from "@/lib/themes";

/**
 * Blocking inline script: resolves theme + mode before first paint (prevents FOUC / CLS).
 * Priority: ?theme= URL param → saved choice → DEFAULT_THEME. Mode: saved → theme's native mode.
 */
export function ThemeScript() {
  const native = Object.fromEntries(Object.values(THEMES).map((t) => [t.id, t.nativeMode]));
  const code = `(function(){try{
var N=${JSON.stringify(native)},d=document.documentElement,q=new URLSearchParams(location.search).get('theme');
var allow=${ALLOW_VISITOR_THEME_SWITCH};
var t=(allow&&q&&N[q])?q:(allow&&N[localStorage.getItem('${STORAGE_KEYS.theme}')])?localStorage.getItem('${STORAGE_KEYS.theme}'):'${DEFAULT_THEME}';
if(q&&N[q]&&allow){localStorage.setItem('${STORAGE_KEYS.theme}',q);localStorage.removeItem('${STORAGE_KEYS.mode}');}
var m=localStorage.getItem('${STORAGE_KEYS.mode}');if(m!=='light'&&m!=='dark')m=N[t];
d.dataset.theme=t;d.dataset.mode=m;
}catch(e){document.documentElement.dataset.theme='${DEFAULT_THEME}';document.documentElement.dataset.mode='${THEMES[DEFAULT_THEME].nativeMode}';}})();`;
  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}
