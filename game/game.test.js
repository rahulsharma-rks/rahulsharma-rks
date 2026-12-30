// Run with: node --test game/*.test.js
const test = require('node:test');
const assert = require('node:assert');
const { newGame, step, tick, normalise, status, choices, debrief } = require('./game.js');

const play = (...cmds) => { const s = newGame(); cmds.forEach(c => step(s, c)); return s; };
const text = lines => lines.map(l => l.text).join('\n');

test('evidence, git revert, rca wins', () => {
  assert.equal(play('kubectl describe pod', 'kubectl logs --previous', 'git revert HEAD', 'rca').stage, 'won');
});
test('manual rollback is undone while self-heal is on', () => {
  const s = play('kubectl rollout undo');
  assert.equal(s.stage, 'incident');
  assert.equal(s.health, 90);
});
test('paused rollback still needs git fixed before closing', () => {
  const s = play('argocd app set payment-api --sync-policy none', 'kubectl rollout undo', 'rca');
  assert.equal(s.stage, 'followup');
  step(s, 'git revert HEAD');
  step(s, 'rca');
  assert.equal(s.stage, 'won');
});
test('namespace flags and the k alias are accepted', () => {
  assert.equal(normalise('k -n payments get pods'), 'kubectl get pods');
  assert.equal(normalise('kubectl get pods --namespace=payments'), 'kubectl get pods');
});
test('deleting a deployment has its own message', () => {
  assert.match(text(step(newGame(), 'kubectl delete deployment payment-api')), /more than pods/);
});
test('repeated wrong moves lose', () => {
  assert.equal(play(...Array(5).fill('kubectl delete pod')).stage, 'lost');
});
test('the full 120 seconds can be used', () => {
  const s = newGame();
  for (let i = 0; i < 119; i++) tick(s);
  assert.equal(s.stage, 'incident');
  tick(s);
  assert.equal(s.stage, 'lost');
});
test('clock stops once service is restored', () => {
  const s = play('git revert HEAD');
  for (let i = 0; i < 500; i++) tick(s);
  assert.equal(s.stage, 'followup');
  assert.equal(s.time, 120);
});
test('evidence only scores once', () => {
  assert.equal(play('kubectl get pods', 'kubectl get pods').score, 10);
});
test('status says whether the game was won or is still open', () => {
  assert.match(status(newGame()).text, /still open/);
  assert.match(status(play('git revert HEAD', 'rca')).text, /already won/);
});
test('fixes unlock only after evidence, in buttons and in help', () => {
  assert.ok(!choices(newGame()).includes('git revert HEAD'));
  assert.doesNotMatch(text(step(newGame(), 'help')), /git revert/);
  assert.ok(choices(play('kubectl describe pod')).includes('git revert HEAD'));
});
test('pod table fits a phone', () => {
  const lines = text(step(newGame(), 'kubectl get pods')).split('\n');
  assert.ok(lines.every(l => l.length <= 37));
});
test('winning and losing both get an explanation', () => {
  for (const s of [play('git revert HEAD', 'rca'), play(...Array(5).fill('kubectl delete pod'))]) {
    assert.ok(debrief(s).points.length > 0);
  }
});
