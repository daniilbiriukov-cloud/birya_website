// Plain (server-safe) module: inline scripts that run in <head> before first paint.
// Kept out of the "use client" modules so the server layout receives strings, not client references.
const KEY = "birya-theme";

/** Sets data-theme from the stored choice; the black version is what new visitors see. Also marks that scripts run (reveal styles depend on it). */
export const themeBootScript = `(function(){var d=document.documentElement,t='dark';d.classList.add('js');try{if(localStorage.getItem('${KEY}')==='light')t='light'}catch(e){}d.dataset.theme=t;d.style.colorScheme=t})();`;

/** Skips the intro loader on repeat visits and for reduced motion. */
export const loaderBootScript = `try{if(sessionStorage.getItem('birya-loaded')==='1'||matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.dataset.loaded='1';document.documentElement.dataset.intro='fast'}}catch(e){}`;
