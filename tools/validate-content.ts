// CLI wrapper: exits 1 if any level content is inconsistent.
import { LEVELS } from '../src/server/content';
import { validateLevels } from '../src/server/content/validate';

const errs = validateLevels(LEVELS);
if (errs.length) {
  console.error(`${errs.length} content problem(s):\n- ${errs.join('\n- ')}`);
  process.exit(1);
}
const puzzles = LEVELS.reduce((n, l) => n + l.puzzles.length, 0);
const traces = LEVELS.reduce((n, l) => n + l.traces.length, 0);
console.log(`Content OK: ${LEVELS.length} levels, ${puzzles} puzzles, ${traces} traces.`);
