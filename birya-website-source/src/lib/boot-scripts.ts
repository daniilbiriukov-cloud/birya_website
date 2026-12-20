// Plain (server-safe) module: inline scripts that run in <head> before first paint.
// Kept out of the "use client" modules so the server layout receives strings, not client references.
const KEY = "birya-theme";

/** Sets data-theme from the stored choice, or from the OS on first visit — prevents a theme flash. */
export const themeBootScript = `(function(){try{var d=document.documentElement,t=localStorage.getItem('${KEY}');if(t!=='light'&&t!=='dark'){t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}d.dataset.theme=t;d.style.colorScheme=t}catch(e){document.documentElement.dataset.theme='light'}})();`;

/** Skips the intro loader on repeat visits and for reduced motion. */
export const loaderBootScript = `try{if(sessionStorage.getItem('birya-loaded')==='1'||matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.dataset.loaded='1';document.documentElement.dataset.intro='fast'}}catch(e){}`;
