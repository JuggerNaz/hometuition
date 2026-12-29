<script>
  import { setAge, rnd, GENERATORS, makeChoices, levelFor, curriculumLabel } from './lib/math-core.js';
  import './style.css';

  const STORE_KEY = 'mathquest_v1';
  const QUESTION_COUNT = 10;
  const AGE_MIN = 9;
  const AGE_MAX = 15;

  function loadState() {
    try {
      const s = JSON.parse(localStorage.getItem(STORE_KEY));
      if (s && Array.isArray(s.kids)) return s;
    } catch (_e) { /* fall through */ }
    return { kids: [], active: null };
  }

  function save() {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  }

  let state = $state(loadState());
  let screen = $state(state.active ? 'home' : 'setup');
  let pickedAge = $state(9);
  let kidName = $state('');
  let session = $state(null);
  let feedback = $state(null);
  let pickedIndex = $state(null);
  let confettiKey = $state(0);
  let confettiParts = $state([]);

  const activeKid = $derived(state.kids.find(k => k.id === state.active) || null);
  const currentQ = $derived(session ? session.questions[session.current] : null);
  const currentKid = $derived(session ? session.kid : null);

  const levels = AGE_MIN >= 9 ? [9, 10, 11, 12, 13, 14, 15] : [];

  function addOrPickKid() {
    const name = kidName.trim();
    if (!name) return;
    const existing = state.kids.find(k => k.name.toLowerCase() === name.toLowerCase());
    if (existing) {
      existing.age = pickedAge;
      state.active = existing.id;
    } else {
      const kid = { id: Date.now(), name, age: pickedAge, total: 0, best: 0, streak: 0 };
      state.kids = [...state.kids, kid];
      state.active = kid.id;
    }
    kidName = '';
    save();
    screen = 'home';
  }

  function pickKid(id) {
    state.active = id;
    save();
    screen = 'home';
  }

  function removeKid(id) {
    state.kids = state.kids.filter(k => k.id !== id);
    if (state.active === id) state.active = state.kids[0]?.id || null;
    save();
  }

  function startSession() {
    const kid = activeKid;
    if (!kid) return;
    setAge(kid.age);
    const lv = levelFor(kid.age);
    const questions = [];
    for (let i = 0; i < QUESTION_COUNT; i++) {
      const key = lv.topic[rnd(0, lv.topic.length - 1)];
      const q = GENERATORS[key]();
      q.choices = makeChoices(q.ans);
      questions.push(q);
    }
    session = {
      kid: { id: kid.id, name: kid.name, age: kid.age },
      age: kid.age,
      level: lv,
      questions,
      current: 0,
      score: 0,
      streak: 0,
      best: 0
    };
    feedback = null;
    pickedIndex = null;
    screen = 'game';
  }

  const CONFETTI_COLORS = ['#38bdf8', '#a78bfa', '#34d399', '#fbbf24', '#fb7185', '#f1f5fd'];

  function fireConfetti() {
    confettiKey += 1;
    confettiParts = Array.from({ length: 42 }, () => ({
      left: Math.random() * 100,
      bg: CONFETTI_COLORS[rnd(0, CONFETTI_COLORS.length - 1)],
      dur: 1.2 + Math.random() * 1.6,
      delay: Math.random() * 0.3
    }));
    setTimeout(() => { confettiParts = []; }, 3200);
  }

  function answer(i) {
    if (!session || feedback) return;
    const q = currentQ;
    const isCorrect = String(q.choices[i]) === String(q.ans);
    const newScore = session.score + (isCorrect ? 1 : 0);
    const newStreak = isCorrect ? session.streak + 1 : 0;
    session = { ...session, score: newScore, streak: newStreak, best: Math.max(session.best, newStreak) };
    pickedIndex = i;
    feedback = {
      good: isCorrect,
      ans: q.ans,
      expl: q.expl
    };
    if (isCorrect) fireConfetti();
  }

  function nextQuestion() {
    if (!feedback) return;
    if (session.current + 1 >= session.questions.length) {
      const kid = state.kids.find(k => k.id === session.kid.id);
      if (kid) {
        kid.total = (kid.total || 0) + session.score;
        kid.best = Math.max(kid.best || 0, session.score);
        kid.streak = session.streak;
        save();
      }
      screen = 'end';
      feedback = null;
      pickedIndex = null;
      return;
    }
    session = { ...session, current: session.current + 1 };
    feedback = null;
    pickedIndex = null;
  }

  function backToHome() {
    session = null;
    feedback = null;
    pickedIndex = null;
    screen = 'home';
  }

  function changeKid() {
    screen = 'setup';
  }

  function endMessage(score, total) {
    const pct = total ? score / total : 0;
    if (pct >= 0.9) return 'Outstanding work! 🎯';
    if (pct >= 0.7) return 'Great job! 🔥';
    if (pct >= 0.5) return 'Good effort — keep practicing! 💪';
    return 'Keep going — practice makes perfect! 🌱';
  }
</script>

<main class="wrap">
  <h1><span class="grad">Math Quest</span> · Home Tuition</h1>
  <p class="sub">Ages 9–15 · KSSM curriculum · arithmetic, algebra &amp; real-world math</p>

  {#if screen === 'setup'}
    <section class="card">
      <h2 style="margin:0 0 6px">Who's practicing?</h2>
      <p class="sub" style="margin:0 0 12px">Type a name and pick their age — the questions adapt to their level.</p>
      <form onsubmit={(e) => { e.preventDefault(); addOrPickKid(); }}>
        <input type="text" bind:value={kidName} placeholder="Kid's name" maxlength="20" />
        <div class="age-grid" role="group" aria-label="Age">
          {#each levels as a}
            <button type="button" class={['age-btn', pickedAge === a && 'sel']} onclick={() => (pickedAge = a)}>{a}</button>
          {/each}
        </div>
        <button type="submit" class="btn-primary" style="width:100%">Start practice</button>
      </form>
      <div style="margin-top:16px">
        {#if state.kids.length}
          <h3 style="margin:0 0 8px; font-size:.9rem; color:var(--muted); letter-spacing:.1em; text-transform:uppercase">Saved kids</h3>
          {#each state.kids as k}
            <div class="kid-chip">
              <div class="grow">
                <strong>{k.name}</strong> <span class="pill">Age {k.age}</span><br />
                <small class="sub" style="margin:0">{k.total || 0} solved · best {k.best || 0}</small>
              </div>
              <button type="button" class="choose-kid" onclick={() => pickKid(k.id)}>Pick</button>
              <button type="button" class="del-kid" onclick={() => removeKid(k.id)}>✕</button>
            </div>
          {/each}
        {:else}
          <p class="empty" style="padding:0">No kids yet — add one above.</p>
        {/if}
      </div>
    </section>
  {/if}

  {#if screen === 'home' && activeKid}
    <section>
      <div class="card">
        <div class="kid-chip">
          <div class="grow">
            <strong>👦 {activeKid.name}</strong>
            <span class="pill kid-pill">Age {activeKid.age}</span>
            <span class="pill">{curriculumLabel(activeKid.age)} · {levelFor(activeKid.age).name}</span>
          </div>
          <button type="button" onclick={changeKid}>Switch</button>
        </div>
        <div class="score-row">
          <div class="stat"><div class="v">{activeKid.streak || 0}</div><div class="k">Streak</div></div>
          <div class="stat"><div class="v">{activeKid.total || 0}</div><div class="k">Solved</div></div>
          <div class="stat"><div class="v">{activeKid.best || 0}</div><div class="k">Best session</div></div>
        </div>
        <div class="row" style="margin-top:14px">
          <button type="button" class="btn-primary" style="flex:1" onclick={startSession}>▶ Play 10 questions</button>
        </div>
        <h3 style="margin:18px 0 4px; font-size:1rem; color:var(--muted); text-transform:uppercase; letter-spacing:.1em;">Practice topics</h3>
        <span class="pill">➕ Addition</span><span class="pill">➖ Subtraction</span><span class="pill">✖️ Multiplication</span><span class="pill">➗ Division</span><span class="pill">🔺 Fractions</span><span class="pill">Decimal</span><span class="pill">📊 Percent</span><span class="pill">📐 Order of operations</span><span class="pill">🧪 Word problems</span>
      </div>
    </section>
  {/if}

  {#if screen === 'game' && session && currentQ}
    <section>
      <div class="card">
        <div class="score-row">
          <div class="stat"><div class="v">{session.score}</div><div class="k">Score</div></div>
          <div class="stat"><div class="v">{session.streak}</div><div class="k">Streak 🔥</div></div>
          <div class="stat"><div class="v">{session.current + 1}/{session.questions.length}</div><div class="k">Question</div></div>
        </div>
        <div class="q-box">
          <div class="q-num">{currentQ.type}</div>
          <div class="q-text">{currentQ.text}</div>
          <div class="choices">
            {#each currentQ.choices as c, i}
              <button
                type="button"
                class={['btn-choice', feedback && String(c) === String(currentQ.ans) && 'correct', feedback && pickedIndex === i && !feedback.good && 'wrong']}
                disabled={feedback !== null}
                onclick={() => answer(i)}
              >{c}</button>
            {/each}
          </div>
          {#if feedback}
            <div class={['feedback', feedback.good ? 'good' : 'bad']}>
              <strong>{feedback.good ? '🎉 Correct!' : `Not quite — the answer is ${feedback.ans}.`}</strong>
              <div class="expl">{feedback.expl}</div>
            </div>
            <button type="button" class="btn-primary" style="margin-top:14px; padding:10px 26px; width:100%" onclick={nextQuestion}>Next →</button>
          {/if}
        </div>
      </div>
    </section>
  {/if}

  {#if screen === 'end' && session}
    <section>
      <div class="card">
        <div class="q-num" style="text-align:center">SESSION COMPLETE</div>
        <div class="end-score">{session.score}/{session.questions.length}</div>
        <div class="end-msg">{endMessage(session.score, session.questions.length)}</div>
        <p class="sub" style="text-align:center">{session.kid.name} · {curriculumLabel(session.kid.age)}</p>
        <button type="button" class="btn-primary" style="width:100%" onclick={startSession}>Play again</button>
        <button type="button" class="btn-ghost" style="width:100%; margin-top:10px" onclick={backToHome}>Back to home</button>
      </div>
    </section>
  {/if}

  <div class="footer">Local-only · no accounts · progress saved in this browser</div>
</main>

{#if confettiKey}
  <div class="confetti" key={confettiKey}>
    {#each confettiParts as p, i}
      <span style="left:{p.left}%;background:{p.bg};animation-duration:{p.dur}s;animation-delay:{p.delay}s"></span>
    {/each}
  </div>
{/if}
