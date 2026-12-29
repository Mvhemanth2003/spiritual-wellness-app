export { ThemeSync } from "./theme";

/** Runs before the first paint so the page never flashes the wrong look. */
export const themeScript = `(function(){try{var l=JSON.parse(localStorage.getItem("shlokya.look")||'"auto"')}catch(e){l="auto"}document.documentElement.dataset.mode=l==="auto"?(matchMedia("(prefers-color-scheme: light)").matches?"day":"night"):l})()`;
