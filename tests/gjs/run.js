import System from 'system';
import {tests} from './harness.js';

let failed = 0;
for (const file of ['./labels.test.js', './format.test.js']) {
    try {
        await import(file);
    } catch (e) {
        failed++;
        print(`FAIL load ${file}: ${e.message}`);
    }
}
let passed = 0;
for (const {name, fn} of tests) {
    try {
        fn();
        passed++;
        print(`PASS ${name}`);
    } catch (e) {
        failed++;
        print(`FAIL ${name}: ${e.message}`);
    }
}
print(`${passed} passed, ${failed} failed`);
System.exit(failed ? 1 : 0);
