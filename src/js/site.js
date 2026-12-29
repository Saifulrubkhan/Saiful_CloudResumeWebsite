import { initChrome } from './main.js';
import { initMotion } from './motion.js';
import './theme-toggle.js';
import './visitor-counter.js';
import './contact-form.js';

initChrome();
initMotion();

if (document.querySelector('pre.mermaid')) {
	import('./mermaid-flow.js').catch((err) => {
		console.error('Mermaid load failed:', err);
	});
}
