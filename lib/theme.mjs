export const THEME_STORAGE_KEY = 'ay-appearance';
export const THEME_CHOICES = ['auto', 'light', 'dark'];

// Must stay self-contained: it is also serialized into the pre-paint script in pages/_document.js.
export function resolveTheme(choice, date) {
  if (choice === 'light' || choice === 'dark') return choice;
  const hour = date.getHours();
  return hour < 7 || hour >= 19 ? 'dark' : 'light';
}

// Runs before first paint so the page never renders in the wrong theme.
export const themeScript = `(function(){try{var c;try{c=JSON.parse(localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)})||'{}').theme}catch(e){}var t=(${resolveTheme.toString()})(c,new Date());var d=document.documentElement;d.setAttribute('data-theme',t);d.style.colorScheme=t}catch(e){}})()`;
