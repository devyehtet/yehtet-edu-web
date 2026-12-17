import { registerShan } from './shan';
import lessons from './shan-lessons.json';
import texts from './shan.json';

/** Imported first by every page under app/shn, for the parts written on the server. */
registerShan(texts);
registerShan(lessons);
