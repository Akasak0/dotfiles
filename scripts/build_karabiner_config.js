'use strict';

const fs = require('node:fs');
const path = require('node:path');

const repoRoot = path.resolve(__dirname, '..');
const files = path.join(repoRoot, 'configurations', 'files');
const configPath = path.join(files, 'karabiner.json');
const vimRulePath = path.join(files, 'capslock_vim_layer.json');
const outputPath = process.argv[2] || path.join(process.env.HOME, '.config', 'karabiner', 'karabiner.json');

function makeDigitManipulator(digit) {
  return {
    conditions: [{ name: 'vim_layer', type: 'variable_if', value: 1 }],
    description: `Vim count: collect digit ${digit}`,
    from: { key_code: String(digit), modifiers: { optional: ['caps_lock'] } },
    to: [{
      set_variable: {
        name: 'vim_count',
        expression: `vim_count == 0 ? ${digit} : (vim_count < 10 ? vim_count * 10 + ${digit} : vim_count)`,
      },
    }],
    type: 'basic',
  };
}

function makeMotionManipulator(count, key, arrow) {
  const to = [];
  for (let i = 0; i < count; i += 1) {
    to.push({ key_code: arrow, repeat: false });
  }
  to.push({ set_variable: { name: 'vim_count', value: 0 } });

  return {
    conditions: [
      { name: 'vim_layer', type: 'variable_if', value: 1 },
      { name: 'vim_visual_mode', type: 'variable_unless', value: 1 },
      { name: 'vim_count', type: 'variable_if', value: count },
    ],
    description: `Vim count: ${count}${key} moves ${count} lines`,
    from: { key_code: key, modifiers: { optional: ['caps_lock'] } },
    to,
    type: 'basic',
  };
}

const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
const vimRule = JSON.parse(fs.readFileSync(vimRulePath, 'utf8'));
const rules = config.profiles[0].complex_modifications.rules;
if (rules.some((rule) => rule.description === vimRule.description)) {
  throw new Error('karabiner.json source already contains the Vim rule');
}

const generated = [];
for (let digit = 0; digit <= 9; digit += 1) {
  generated.push(makeDigitManipulator(digit));
}
for (const [key, arrow] of [['j', 'down_arrow'], ['k', 'up_arrow']]) {
  for (let count = 1; count <= 99; count += 1) {
    generated.push(makeMotionManipulator(count, key, arrow));
  }
}

const insertAt = vimRule.manipulators.findIndex((manipulator) =>
  (manipulator.description || '').startsWith('Escape / Ctrl+['));
if (insertAt < 0) {
  throw new Error('Could not find the Vim rule insertion point');
}
vimRule.manipulators.splice(insertAt, 0, ...generated);
rules.unshift(vimRule);

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
const temporaryPath = `${outputPath}.tmp-${process.pid}`;
fs.writeFileSync(temporaryPath, `${JSON.stringify(config, null, 4)}\n`, { mode: 0o600 });
fs.chmodSync(temporaryPath, 0o600);
fs.renameSync(temporaryPath, outputPath);
console.log(`Generated ${outputPath} with ${generated.length} count manipulators.`);
