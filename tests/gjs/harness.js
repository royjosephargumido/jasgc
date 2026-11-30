export const tests = [];
export function test(name, fn) { tests.push({name, fn}); }
export function assertEqual(actual, expected) {
    if (actual !== expected)
        throw new Error(`expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
}
