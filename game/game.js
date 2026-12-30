// Game rules. No DOM access here, so the same file runs in the browser and in node tests.
(function () {
  const PODS = ['7d9f', 'x2kq', 'm8rt'];
  // Kept under 37 characters wide so it doesn't wrap on a phone.
  const podTable = (ready, status, restarts) =>
    'POD       READY STATUS           RST\n' +
    PODS.map((p, i) => `api-${p}  ${ready}   ${status.padEnd(17)}${restarts + i}`).join('\n');

  // Fixes stay hidden until the player has looked at something.
  const LOOK = ['kubectl get pods', 'kubectl describe pod', 'kubectl logs --previous', 'argocd app history payment-api'];
  const FIX = ['kubectl delete pod', 'kubectl rollout restart', 'kubectl rollout undo', 'git revert HEAD'];
  const CLOSE = ['close', 'rca', 'raise limit'];

  function choices(s) {
    if (s.stage === 'followup') return CLOSE;
    if (s.stage !== 'incident') return [];
    return s.seen.length ? [...LOOK, ...FIX] : LOOK;
  }

  function help(s) {
    const screen = 'Screen: clear (or cls), restart';
    if (s.stage === 'followup') return [...CLOSE, screen].join('\n');
    if (!s.seen.length) return [...LOOK, screen, 'Find some evidence to unlock the fixes.'].join('\n');
    return [...LOOK, ...FIX, 'kubectl scale', 'argocd app set payment-api --sync-policy none', screen].join('\n');
  }

  // Plain-language explanation, shown after a win or a loss.
  const debrief = s => ({
    title: s.stage === 'won' ? '🎉 Congratulations, you saved the cluster!' : '💥 Incident lost. Here is what happened.',
    points: [
      'A new release added a report cache that needed more memory than the app was allowed (256Mi).',
      'Each copy of the app was stopped when it hit that limit, restarted, and failed again. Customers saw errors.',
      'Read the evidence first. Deleting or restarting only repeats the crash.',
      'Argo CD keeps the cluster matching Git, so the lasting fix is to revert the release in Git. A manual rollback gets undone.',
      'Then fix the memory problem, add an alert and write it up, or it happens again.'
    ]
  });

  const newGame = () => ({ time: 120, health: 100, score: 0, seen: [], paused: false, stage: 'incident' });

  // Accept the ways people really type it: the k alias, and a namespace flag anywhere.
  function normalise(raw) {
    return raw.trim().toLowerCase()
      .replace(/\s+(-n\s+\S+|--namespace(=|\s+)\S+)/g, '')
      .replace(/\s+/g, ' ')
      .replace(/^k /, 'kubectl ');
  }

  const out = (text, tone) => ({ text, tone });

  function hurt(s, points, text) {
    s.health = Math.max(0, s.health - points);
    return [out(text, 'r')];
  }

  function evidence(s, key, points) {
    if (!s.seen.includes(key)) { s.seen.push(key); s.score += points; }
  }

  function restored(s, text) {
    if (s.seen.length) s.score += 40;
    s.stage = 'followup';
    const lines = [out(text, 'g'), out('Pods are Running. Errors are dropping. The clock has stopped.', 'g')];
    if (!s.seen.length) lines.push(out('You acted without any evidence. It worked, but that was luck.', 'y'));
    lines.push(out('Now what? Choose: close, rca or raise limit.'));
    return lines;
  }

  // Each rule: [pattern, stage, action]. First match wins.
  const RULES = [
    [/^help$/, '*', s => [out(help(s))]],

    [/^kubectl get (pods?|po)\b/, 'incident', s => {
      evidence(s, 'get', 10);
      return [out(podTable('0/1', 'CrashLoopBackOff', 6), 'r')];
    }],
    [/^kubectl describe (pods?|po)\b/, 'incident', s => {
      evidence(s, 'describe', 30);
      return [out('Last State: Terminated\n  Reason:    OOMKilled\n  Exit Code: 137\nLimits:  memory: 256Mi', 'y')];
    }],
    [/^kubectl logs\b.*(--previous|\s-p\b)/, 'incident', s => {
      evidence(s, 'logs', 30);
      return [out('INFO  loading report cache (new in this release)\nWARN  heap at 94%\n(log ends abruptly)', 'y')];
    }],
    [/^kubectl logs\b/, 'incident', () => [out('The container just restarted. Nothing useful yet. What about the previous one?', 'd')]],
    [/^(argocd app history\b|git log\b|kubectl rollout history\b)/, 'incident', s => {
      evidence(s, 'history', 20);
      return [out('a1f3c9e  release 2.4.0   20 min ago\n9b7d210  release 2.3.1   9 days ago\nArgo CD: auto-sync and self-heal ON', 'y')];
    }],

    [/^git revert\b/, 'incident', s => restored(s, 'Release commit reverted and pushed. Argo CD syncs the last good version.')],
    [/^argocd app set \S+ --sync-policy[ =]none$/, 'incident', s => {
      s.paused = true;
      return [out('Auto-sync paused. Argo CD will not undo manual changes now.', 'y')];
    }],
    [/^kubectl rollout undo\b/, 'incident', s => {
      if (!s.paused) return hurt(s, 10, 'Rolled back... then Argo CD self-heal put the broken release straight back. Git is the source of truth.');
      s.gitStillBroken = true;
      return restored(s, 'Rolled back by hand. Git still points at the broken release.');
    }],
    [/^kubectl rollout restart\b/, 'incident', s => hurt(s, 15, 'Same image, same crash.')],
    [/^kubectl delete (pods?|po)\b/, 'incident', s => hurt(s, 20, 'New pods crash the same way, and the previous logs are gone.')],
    [/^kubectl delete\b/, 'incident', s => hurt(s, 50, 'You deleted more than pods. Now there is less of the service to recover.')],
    [/^kubectl scale\b/, 'incident', s => hurt(s, 15, 'More copies of a broken build. All crashing.')],

    [/^git revert\b/, 'followup', s => {
      if (!s.gitStillBroken) return [out('Already reverted.', 'd')];
      s.gitStillBroken = false; s.score += 20;
      return [out('Git now matches what is running. Turn auto-sync back on.', 'g')];
    }],
    [/^rca$/, 'followup', s => {
      if (s.gitStillBroken) return hurt(s, 10, 'Not yet. Git still has the broken release, so the next sync brings it back.');
      s.score += 50 + s.time + s.health;
      s.stage = 'won';
      return [out('You reproduce the leak under load, fix it, set requests and limits, add a memory alert and write it up.', 'g'),
              out('Incident closed. Final score: ' + s.score, 'g')];
    }],
    [/^close$/, 'followup', s => hurt(s, 30, 'The same build ships again on Monday.')],
    [/^raise limit$/, 'followup', s => hurt(s, 20, 'A leak will fill a bigger limit too.')]
  ];

  const over = s => s.stage === 'won' || s.stage === 'lost';

  function lose(s) {
    const restoredAlready = s.stage === 'followup';
    s.stage = 'lost';
    return out(restoredAlready
      ? 'Service came back, but the incident was never closed properly.'
      : 'Outage escalated. Customers noticed before you fixed it.', 'r');
  }

  // One line saying where the game stands, so a cleared screen still makes sense.
  function status(s) {
    if (s.stage === 'won') return out('You already won this one. Final score: ' + s.score + '. Type restart to play again.', 'g');
    if (s.stage === 'lost') return out('This incident was lost. Type restart to try again.', 'r');
    if (s.stage === 'followup') return out('Service is restored. Choose: close, rca or raise limit.', 'y');
    return out('Incident still open and the clock is running.', 'y');
  }

  function step(s, raw) {
    const c = normalise(raw);
    if (!c) return [];
    if (over(s)) return [status(s)];
    const rule = RULES.find(([re, stage]) => (stage === '*' || stage === s.stage) && re.test(c));
    let lines;
    if (rule) lines = rule[2](s);
    else if (s.stage === 'followup') lines = [out('Service is stable. Choose: close, rca or raise limit.', 'y')];
    else lines = [out('Command not recognised. Type help.', 'd')];
    if (s.health <= 0) lines.push(lose(s));
    return lines;
  }

  // The clock only runs while the service is down.
  function tick(s) {
    if (s.stage !== 'incident') return [];
    s.time = Math.max(0, s.time - 1);
    return s.time === 0 ? [lose(s)] : [];
  }

  const api = { newGame, step, tick, normalise, status, choices, debrief };
  if (typeof module !== 'undefined') module.exports = api;
  else window.Game = api;
})();
