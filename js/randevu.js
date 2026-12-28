import { $ } from './dom.js';
import { wizard } from './wizard.js';
const q = new URLSearchParams(location.search);
wizard($('#akis'), { sube: q.get('sube'), ders: q.get('ders') });
