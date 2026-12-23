import { createRoot } from 'react-dom/client';
import '@fontsource-variable/rubik';
import 'katex/dist/katex.min.css';
import './index.css';
import { App } from './App';
import { watchPlace } from './lib/place';
watchPlace();
createRoot(document.getElementById('root')!).render(<App />);
