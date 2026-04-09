// ============================================================
// Vishnu Anand — VS Code themed Portfolio
// Features: nested file tree, interactive terminal, command
// palette, quick open, keyboard shortcuts, resizable panels,
// breadcrumbs, minimap, switchable activity bar views, sounds.
// ============================================================

// ============ SOUND ENGINE (Web Audio) ============
const Sound = (() => {
  let ctx = null;
  let enabled = true;
  let volume = 0.15;

  function ensureCtx() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); }
      catch { return null; }
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  // Beep: simple tone
  function tone(freq, dur, type = 'sine', vol = 1, attack = 0.005, release = 0.05) {
    if (!enabled) return;
    const c = ensureCtx();
    if (!c) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    const now = c.currentTime;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(volume * vol, now + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + dur + release);
  }

  // Two-tone slide
  function slide(f1, f2, dur, type = 'sine', vol = 1) {
    if (!enabled) return;
    const c = ensureCtx();
    if (!c) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    const now = c.currentTime;
    osc.frequency.setValueAtTime(f1, now);
    osc.frequency.exponentialRampToValueAtTime(f2, now + dur);
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(volume * vol, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + dur + 0.05);
  }

  // Noise burst (key click)
  function noise(dur = 0.02, vol = 0.6) {
    if (!enabled) return;
    const c = ensureCtx();
    if (!c) return;
    const buf = c.createBuffer(1, c.sampleRate * dur, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const src = c.createBufferSource();
    src.buffer = buf;
    const gain = c.createGain();
    gain.gain.value = volume * vol;
    const filter = c.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 2000;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start();
  }

  return {
    set enabled(v) { enabled = v; },
    get enabled() { return enabled; },
    set volume(v) { volume = v; },
    get volume() { return volume; },

    click:    () => tone(800, 0.04, 'square', 0.4),
    tabOpen:  () => slide(600, 900, 0.08, 'sine', 0.5),
    tabClose: () => slide(700, 400, 0.08, 'sine', 0.5),
    keyTap:   () => noise(0.012, 0.4),
    pop:      () => { tone(900, 0.05, 'triangle', 0.6); setTimeout(() => tone(1300, 0.04, 'triangle', 0.5), 30); },
    success:  () => { tone(660, 0.08, 'sine', 0.7); setTimeout(() => tone(880, 0.12, 'sine', 0.7), 80); },
    error:    () => { tone(220, 0.1, 'sawtooth', 0.5); setTimeout(() => tone(180, 0.15, 'sawtooth', 0.5), 80); },
    notify:   () => { tone(1200, 0.06, 'sine', 0.8); setTimeout(() => tone(1600, 0.06, 'sine', 0.7), 70); },
    folder:   () => tone(500, 0.05, 'triangle', 0.4),
    toggle:   () => tone(1000, 0.04, 'square', 0.5),
    boot:     () => { tone(523, 0.1, 'sine', 0.6); setTimeout(() => tone(659, 0.1, 'sine', 0.6), 100); setTimeout(() => tone(784, 0.15, 'sine', 0.7), 200); },
  };
})();

// ============ FILE CONTENTS ============
const FILES = {
  about: {
    name: "about.md", path: "src/about.md",
    icon: "fa-brands fa-markdown", iconClass: "icon-md", lang: "Markdown",
    body: `<span class="h1"># Vishnu Anand</span>

<span class="h2">## Hi there 👋</span>

I'm <span class="bold">Vishnu Anand</span>, a B.Tech Computer Science &amp; Engineering
(<span class="bold">AI / ML</span>) student at <span class="link">Manipal University Jaipur</span>
(Aug 2023 – Jun 2027).

<span class="h2">## What I do</span>

- 🧠  Build things at the intersection of <span class="bold">AI / ML</span> and <span class="bold">full-stack web</span>
- 💻  Solve <span class="bold">500+ problems</span> on LeetCode
- 🚀  Ship side projects with modern <span class="bold">AI-powered dev tools</span>
       (Copilot, Cursor, Augment, Claude)
- 🎓  CGPA <span class="bold">9.15 / 10</span>, Dean's List for sem 2, 3 &amp; 4
- 🛠️  Currently learning React &amp; deepening my ML toolkit

<span class="h2">## Find me</span>

- 📧  <span class="link">vishnuanandchiraura@gmail.com</span>
- 💼  <span class="link">LinkedIn</span>
- 🐙  <span class="link">GitHub</span>
- 🟧  <span class="link">LeetCode</span>

<span class="c">&lt;!-- Tip: press Ctrl+P to quickly open files, or Ctrl+Shift+P for the command palette --&gt;</span>`
  },
  contact: {
    name: "contact.md", path: "src/contact.md",
    icon: "fa-brands fa-markdown", iconClass: "icon-md", lang: "Markdown",
    body: `<span class="h1"># Let's connect 👋</span>

I'm always excited to talk about <span class="bold">AI / ML</span>, <span class="bold">full-stack</span>,
side projects, or interesting problems. Reach out anytime!

<span class="h2">## Channels</span>

| Where         | How                                   |
| ------------- | ------------------------------------- |
| 📧 Email       | <span class="link">vishnuanandchiraura@gmail.com</span> |
| 💼 LinkedIn    | <span class="link">linkedin.com/in/vishnu-anand</span>  |
| 🐙 GitHub      | <span class="link">github.com/vishnu-anand</span>       |
| 🟧 LeetCode    | <span class="link">leetcode.com/u/vishnu-anand</span>   |
| 🟩 HackerRank  | <span class="link">hackerrank.com/vishnu-anand</span>   |

<span class="h2">## Status</span>

<span class="c">&gt; Currently: 3rd-year B.Tech student, open to internships &amp;
&gt; collaboration on AI / full-stack projects.</span>

<span class="bold">Thanks for stopping by! 🙏</span>`
  },
  achievements: {
    name: "achievements.md", path: "src/achievements.md",
    icon: "fa-brands fa-markdown", iconClass: "icon-md", lang: "Markdown",
    body: `<span class="h1"># Achievements 🏆</span>

<span class="h2">## Academic</span>

- 🎖️  <span class="bold">Dean's List</span> for academic excellence
   - Semester 2 ✅
   - Semester 3 ✅
   - Semester 4 ✅
- 📈  <span class="bold">CGPA: 9.15 / 10</span>

<span class="h2">## Problem Solving</span>

- 🟧  <span class="bold">500+ problems</span> solved on LeetCode
- 🟩  Active on HackerRank across algorithms, DS, SQL &amp; language tracks

<span class="h2">## Self-driven</span>

- 🛠️  Built and shipped multiple full-stack &amp; AI-assisted side projects
- 📚  Continuously upskilling with NPTEL &amp; Microsoft Learn courses`
  },
  skills: {
    name: "skills.json", path: "skills.json",
    icon: "fa-solid fa-file-code", iconClass: "icon-json", lang: "JSON",
    body: `<span class="punc">{</span>
  <span class="p">"languages"</span><span class="punc">:</span> <span class="punc">[</span><span class="s">"C"</span><span class="punc">,</span> <span class="s">"C++"</span><span class="punc">,</span> <span class="s">"Python"</span><span class="punc">,</span> <span class="s">"JavaScript"</span><span class="punc">],</span>

  <span class="p">"web"</span><span class="punc">:</span> <span class="punc">{</span>
    <span class="p">"frontend"</span><span class="punc">:</span> <span class="punc">[</span><span class="s">"HTML"</span><span class="punc">,</span> <span class="s">"CSS"</span><span class="punc">,</span> <span class="s">"JavaScript"</span><span class="punc">],</span>
    <span class="p">"frameworks"</span><span class="punc">:</span> <span class="punc">[</span><span class="s">"ReactJS (elementary)"</span><span class="punc">]</span>
  <span class="punc">},</span>

  <span class="p">"database"</span><span class="punc">:</span> <span class="punc">[</span><span class="s">"MySQL"</span><span class="punc">],</span>

  <span class="p">"tools"</span><span class="punc">:</span> <span class="punc">[</span><span class="s">"VS Code"</span><span class="punc">,</span> <span class="s">"Git"</span><span class="punc">,</span> <span class="s">"GitHub"</span><span class="punc">,</span> <span class="s">"Jupyter Notebook"</span><span class="punc">],</span>

  <span class="p">"aiPoweredDev"</span><span class="punc">:</span> <span class="punc">[</span>
    <span class="s">"GitHub Copilot"</span><span class="punc">,</span> <span class="s">"ChatGPT"</span><span class="punc">,</span>
    <span class="s">"Augment"</span><span class="punc">,</span> <span class="s">"Cursor AI"</span><span class="punc">,</span> <span class="s">"Claude"</span>
  <span class="punc">],</span>

  <span class="p">"softSkills"</span><span class="punc">:</span> <span class="punc">[</span>
    <span class="s">"Leadership"</span><span class="punc">,</span> <span class="s">"Team Collaboration"</span><span class="punc">,</span>
    <span class="s">"Problem Solving"</span><span class="punc">,</span> <span class="s">"Time Management"</span><span class="punc">,</span>
    <span class="s">"Communication"</span><span class="punc">,</span> <span class="s">"Adaptability"</span>
  <span class="punc">],</span>

  <span class="p">"keyCourses"</span><span class="punc">:</span> <span class="punc">{</span>
    <span class="p">"cs"</span><span class="punc">:</span> <span class="punc">[</span><span class="s">"DSA"</span><span class="punc">,</span> <span class="s">"DBMS"</span><span class="punc">,</span> <span class="s">"OS"</span><span class="punc">,</span> <span class="s">"OOPS"</span><span class="punc">],</span>
    <span class="p">"math"</span><span class="punc">:</span> <span class="punc">[</span><span class="s">"Probability"</span><span class="punc">,</span> <span class="s">"Discrete Math"</span><span class="punc">,</span> <span class="s">"Calculus"</span><span class="punc">,</span> <span class="s">"Linear Algebra"</span><span class="punc">]</span>
  <span class="punc">}</span>
<span class="punc">}</span>`
  },
  projects: {
    name: "projects.js", path: "projects/projects.js",
    icon: "fa-brands fa-js", iconClass: "icon-js", lang: "JavaScript",
    body: `<span class="c">// Things I've been building 🚀</span>

<span class="k">const</span> <span class="v">projects</span> <span class="punc">= [</span>
  <span class="punc">{</span>
    <span class="p">name</span><span class="punc">:</span> <span class="s">"AI-Based Personalized Training Assistant"</span><span class="punc">,</span>
    <span class="p">stack</span><span class="punc">:</span> <span class="punc">[</span><span class="s">"HTML"</span><span class="punc">,</span> <span class="s">"CSS"</span><span class="punc">,</span> <span class="s">"JavaScript"</span><span class="punc">,</span> <span class="s">"Python"</span><span class="punc">,</span> <span class="s">"Web APIs"</span><span class="punc">],</span>
    <span class="p">description</span><span class="punc">:</span> <span class="s">"A JS-based fitness app with personalized workout planning,"</span>
               <span class="punc">+</span> <span class="s">" nutrition tracking, macro calculations and QR-code food logging."</span><span class="punc">,</span>
    <span class="p">highlights</span><span class="punc">:</span> <span class="punc">[</span>
      <span class="s">"Real-time progress visualization"</span><span class="punc">,</span>
      <span class="s">"Local storage persistence"</span><span class="punc">,</span>
      <span class="s">"Built with Cursor &amp; Augment"</span>
    <span class="punc">],</span>
    <span class="p">roadmap</span><span class="punc">:</span> <span class="punc">[</span><span class="s">"NLP chatbot"</span><span class="punc">,</span> <span class="s">"Bluetooth wearables"</span><span class="punc">],</span>
    <span class="p">github</span><span class="punc">:</span> <span class="s">"github.com/vishnu"</span>
  <span class="punc">},</span>

  <span class="punc">{</span>
    <span class="p">name</span><span class="punc">:</span> <span class="s">"React Portfolio"</span><span class="punc">,</span>
    <span class="p">status</span><span class="punc">:</span> <span class="s">"ongoing"</span><span class="punc">,</span>
    <span class="p">stack</span><span class="punc">:</span> <span class="punc">[</span><span class="s">"React"</span><span class="punc">,</span> <span class="s">"CSS3"</span><span class="punc">,</span> <span class="s">"JavaScript"</span><span class="punc">],</span>
    <span class="p">features</span><span class="punc">:</span> <span class="punc">[</span>
      <span class="s">"Smooth animations"</span><span class="punc">,</span>
      <span class="s">"Rotating signatures"</span><span class="punc">,</span>
      <span class="s">"Dark-mode toggle"</span><span class="punc">,</span>
      <span class="s">"Certificate galleries"</span>
    <span class="punc">]</span>
  <span class="punc">},</span>

  <span class="punc">{</span>
    <span class="p">name</span><span class="punc">:</span> <span class="s">"VS Code Portfolio"</span><span class="punc">,</span>
    <span class="p">description</span><span class="punc">:</span> <span class="s">"You're looking at it 👀"</span><span class="punc">,</span>
    <span class="p">stack</span><span class="punc">:</span> <span class="punc">[</span><span class="s">"HTML"</span><span class="punc">,</span> <span class="s">"CSS"</span><span class="punc">,</span> <span class="s">"Vanilla JS"</span><span class="punc">]</span>
  <span class="punc">}</span>
<span class="punc">];</span>

<span class="k">export default</span> <span class="v">projects</span><span class="punc">;</span>`
  },
  projectsReadme: {
    name: "README.md", path: "projects/README.md",
    icon: "fa-brands fa-markdown", iconClass: "icon-md", lang: "Markdown",
    body: `<span class="h1"># /projects</span>

This folder contains the source &amp; metadata of my <span class="bold">side projects</span>.
Each project is documented in <span class="link">projects.js</span>.

<span class="h2">## Currently active</span>

- AI-Based Personalized Training Assistant
- React Portfolio (ongoing)
- VS Code Portfolio (you are here 👋)

<span class="h2">## Coming soon</span>

- NLP chatbot for the fitness app
- ML model deployment playground`
  },
  education: {
    name: "education.html", path: "education/education.html",
    icon: "fa-solid fa-file-code", iconClass: "icon-html", lang: "HTML",
    body: `<span class="punc">&lt;</span><span class="tag">section</span> <span class="attr">class</span><span class="punc">=</span><span class="s">"education"</span><span class="punc">&gt;</span>

  <span class="punc">&lt;</span><span class="tag">h1</span><span class="punc">&gt;</span>Education<span class="punc">&lt;/</span><span class="tag">h1</span><span class="punc">&gt;</span>

  <span class="punc">&lt;</span><span class="tag">article</span><span class="punc">&gt;</span>
    <span class="punc">&lt;</span><span class="tag">h2</span><span class="punc">&gt;</span>B.Tech in CSE (AI &amp; ML)<span class="punc">&lt;/</span><span class="tag">h2</span><span class="punc">&gt;</span>
    <span class="punc">&lt;</span><span class="tag">p</span><span class="punc">&gt;</span>Manipal University Jaipur<span class="punc">&lt;/</span><span class="tag">p</span><span class="punc">&gt;</span>
    <span class="punc">&lt;</span><span class="tag">p</span><span class="punc">&gt;</span>Aug 2023 – Jun 2027 (Expected)<span class="punc">&lt;/</span><span class="tag">p</span><span class="punc">&gt;</span>
    <span class="punc">&lt;</span><span class="tag">p</span><span class="punc">&gt;&lt;</span><span class="tag">strong</span><span class="punc">&gt;</span>CGPA: 9.15 / 10<span class="punc">&lt;/</span><span class="tag">strong</span><span class="punc">&gt;&lt;/</span><span class="tag">p</span><span class="punc">&gt;</span>
  <span class="punc">&lt;/</span><span class="tag">article</span><span class="punc">&gt;</span>

  <span class="punc">&lt;</span><span class="tag">article</span><span class="punc">&gt;</span>
    <span class="punc">&lt;</span><span class="tag">h2</span><span class="punc">&gt;</span>Senior Secondary<span class="punc">&lt;/</span><span class="tag">h2</span><span class="punc">&gt;</span>
    <span class="punc">&lt;</span><span class="tag">p</span><span class="punc">&gt;</span>CBSE Board · 2022<span class="punc">&lt;/</span><span class="tag">p</span><span class="punc">&gt;</span>
  <span class="punc">&lt;/</span><span class="tag">article</span><span class="punc">&gt;</span>

  <span class="punc">&lt;</span><span class="tag">article</span><span class="punc">&gt;</span>
    <span class="punc">&lt;</span><span class="tag">h2</span><span class="punc">&gt;</span>Secondary<span class="punc">&lt;/</span><span class="tag">h2</span><span class="punc">&gt;</span>
    <span class="punc">&lt;</span><span class="tag">p</span><span class="punc">&gt;</span>CBSE Board · 2020<span class="punc">&lt;/</span><span class="tag">p</span><span class="punc">&gt;</span>
  <span class="punc">&lt;/</span><span class="tag">article</span><span class="punc">&gt;</span>

<span class="punc">&lt;/</span><span class="tag">section</span><span class="punc">&gt;</span>`
  },
  certifications: {
    name: "certifications.yml", path: "education/certifications.yml",
    icon: "fa-solid fa-file-code", iconClass: "icon-yml", lang: "YAML",
    body: `<span class="c"># All my certifications, in one place.</span>

<span class="p">certifications</span><span class="punc">:</span>

  <span class="punc">-</span> <span class="p">name</span><span class="punc">:</span> <span class="s">"Design and Analysis of Algorithms"</span>
    <span class="p">issuer</span><span class="punc">:</span> <span class="s">"NPTEL"</span>
    <span class="p">topics</span><span class="punc">:</span>
      <span class="punc">-</span> <span class="s">"Greedy"</span>
      <span class="punc">-</span> <span class="s">"Divide &amp; Conquer"</span>
      <span class="punc">-</span> <span class="s">"Dynamic Programming"</span>
      <span class="punc">-</span> <span class="s">"Graph Algorithms"</span>

  <span class="punc">-</span> <span class="p">name</span><span class="punc">:</span> <span class="s">"Programming, DS &amp; Algorithms using Python"</span>
    <span class="p">issuer</span><span class="punc">:</span> <span class="s">"NPTEL"</span>
    <span class="p">topics</span><span class="punc">:</span>
      <span class="punc">-</span> <span class="s">"Python fundamentals"</span>
      <span class="punc">-</span> <span class="s">"Data structures"</span>
      <span class="punc">-</span> <span class="s">"Algorithmic thinking"</span>

  <span class="punc">-</span> <span class="p">name</span><span class="punc">:</span> <span class="s">"Microsoft Azure AI Fundamentals: AI Overview"</span>
    <span class="p">issuer</span><span class="punc">:</span> <span class="s">"Microsoft"</span>
    <span class="p">topics</span><span class="punc">:</span>
      <span class="punc">-</span> <span class="s">"AI workloads"</span>
      <span class="punc">-</span> <span class="s">"Responsible AI"</span>
      <span class="punc">-</span> <span class="s">"Machine learning basics"</span>`
  },
  experience: {
    name: "experience.py", path: "experience/experience.py",
    icon: "fa-brands fa-python", iconClass: "icon-py", lang: "Python",
    body: `<span class="c"># Roles &amp; Responsibilities</span>

<span class="k">class</span> <span class="t">Experience</span><span class="punc">:</span>
    <span class="k">def</span> <span class="f">__init__</span><span class="punc">(</span><span class="v">self</span><span class="punc">):</span>
        <span class="v">self</span><span class="punc">.</span><span class="p">role</span> <span class="punc">=</span> <span class="s">"Club Coordinator"</span>
        <span class="v">self</span><span class="punc">.</span><span class="p">organization</span> <span class="punc">=</span> <span class="s">"Science Club, School"</span>
        <span class="v">self</span><span class="punc">.</span><span class="p">duration</span> <span class="punc">=</span> <span class="s">"Jan 2020 – 2022"</span>
        <span class="v">self</span><span class="punc">.</span><span class="p">impact</span> <span class="punc">=</span> <span class="punc">[</span>
            <span class="s">"Organized school-level science exhibitions, competitions and workshops"</span><span class="punc">,</span>
            <span class="s">"Engaged 100+ students in STEM activities"</span><span class="punc">,</span>
            <span class="s">"Guided team members in event planning and resource management"</span><span class="punc">,</span>
            <span class="s">"Fostered a culture of curiosity and collaboration"</span>
        <span class="punc">]</span>

    <span class="k">def</span> <span class="f">summary</span><span class="punc">(</span><span class="v">self</span><span class="punc">):</span>
        <span class="k">return</span> <span class="s">f"</span><span class="punc">{</span><span class="v">self</span><span class="punc">.</span><span class="p">role</span><span class="punc">}</span><span class="s"> @ </span><span class="punc">{</span><span class="v">self</span><span class="punc">.</span><span class="p">organization</span><span class="punc">}</span><span class="s">"</span>


<span class="k">if</span> <span class="v">__name__</span> <span class="punc">==</span> <span class="s">"__main__"</span><span class="punc">:</span>
    <span class="v">exp</span> <span class="punc">=</span> <span class="t">Experience</span><span class="punc">()</span>
    <span class="f">print</span><span class="punc">(</span><span class="v">exp</span><span class="punc">.</span><span class="f">summary</span><span class="punc">())</span>
    <span class="c"># &gt; Club Coordinator @ Science Club, School</span>`
  },
  pkg: {
    name: "package.json", path: "package.json",
    icon: "fa-solid fa-file-code", iconClass: "icon-json", lang: "JSON",
    body: `<span class="punc">{</span>
  <span class="p">"name"</span><span class="punc">:</span> <span class="s">"vishnu-anand-portfolio"</span><span class="punc">,</span>
  <span class="p">"version"</span><span class="punc">:</span> <span class="s">"1.0.0"</span><span class="punc">,</span>
  <span class="p">"description"</span><span class="punc">:</span> <span class="s">"Vishnu Anand — VS Code themed portfolio"</span><span class="punc">,</span>
  <span class="p">"author"</span><span class="punc">:</span> <span class="s">"Vishnu Anand &lt;vishnuanandchiraura@gmail.com&gt;"</span><span class="punc">,</span>
  <span class="p">"license"</span><span class="punc">:</span> <span class="s">"MIT"</span><span class="punc">,</span>
  <span class="p">"keywords"</span><span class="punc">:</span> <span class="punc">[</span>
    <span class="s">"portfolio"</span><span class="punc">,</span> <span class="s">"vscode"</span><span class="punc">,</span> <span class="s">"AI"</span><span class="punc">,</span> <span class="s">"ML"</span><span class="punc">,</span> <span class="s">"react"</span>
  <span class="punc">],</span>
  <span class="p">"scripts"</span><span class="punc">:</span> <span class="punc">{</span>
    <span class="p">"start"</span><span class="punc">:</span> <span class="s">"python -m http.server 8000"</span><span class="punc">,</span>
    <span class="p">"build"</span><span class="punc">:</span> <span class="s">"echo \\"static site, no build needed 🤓\\""</span>
  <span class="punc">},</span>
  <span class="p">"dependencies"</span><span class="punc">:</span> <span class="punc">{</span>
    <span class="p">"coffee"</span><span class="punc">:</span> <span class="s">"^3.0.0"</span><span class="punc">,</span>
    <span class="p">"curiosity"</span><span class="punc">:</span> <span class="s">"^∞"</span>
  <span class="punc">}</span>
<span class="punc">}</span>`
  },
  readme: {
    name: "README.md", path: "README.md",
    icon: "fa-brands fa-markdown", iconClass: "icon-md", lang: "Markdown",
    body: `<span class="h1"># vishnu-anand-portfolio</span>

A <span class="bold">VS Code themed personal portfolio</span> built with vanilla
HTML, CSS &amp; JavaScript — no frameworks, no build step.

<span class="h2">## Stack</span>

- HTML5 / CSS3 / Vanilla JS
- Font Awesome icons
- Inter + Fira Code fonts

<span class="h2">## Run locally</span>

\`\`\`
python -m http.server 8000
\`\`\`

Then open <span class="link">http://localhost:8000</span>

<span class="h2">## Keyboard shortcuts</span>

| Shortcut          | Action               |
| ----------------- | -------------------- |
| <span class="bold">Ctrl + P</span>          | Quick open file      |
| <span class="bold">Ctrl + Shift + P</span>  | Command palette      |
| <span class="bold">Ctrl + B</span>          | Toggle sidebar       |
| <span class="bold">Ctrl + \`</span>          | Toggle terminal      |
| <span class="bold">Ctrl + W</span>          | Close active tab     |
| <span class="bold">Esc</span>               | Close overlays       |

<span class="h2">## Author</span>

Made with ❤️ by <span class="bold">Vishnu Anand</span>`
  },
  deploy: {
    name: "deploy.yml", path: ".github/workflows/deploy.yml",
    icon: "fa-solid fa-file-code", iconClass: "icon-yml", lang: "YAML",
    body: `<span class="c"># GitHub Pages deployment workflow</span>

<span class="p">name</span><span class="punc">:</span> <span class="s">Deploy Portfolio</span>

<span class="p">on</span><span class="punc">:</span>
  <span class="p">push</span><span class="punc">:</span>
    <span class="p">branches</span><span class="punc">:</span> <span class="punc">[</span><span class="s">main</span><span class="punc">]</span>

<span class="p">jobs</span><span class="punc">:</span>
  <span class="p">deploy</span><span class="punc">:</span>
    <span class="p">runs-on</span><span class="punc">:</span> <span class="s">ubuntu-latest</span>
    <span class="p">steps</span><span class="punc">:</span>
      <span class="punc">-</span> <span class="p">name</span><span class="punc">:</span> <span class="s">Checkout</span>
        <span class="p">uses</span><span class="punc">:</span> <span class="s">actions/checkout@v4</span>

      <span class="punc">-</span> <span class="p">name</span><span class="punc">:</span> <span class="s">Upload artifact</span>
        <span class="p">uses</span><span class="punc">:</span> <span class="s">actions/upload-pages-artifact@v3</span>
        <span class="p">with</span><span class="punc">:</span>
          <span class="p">path</span><span class="punc">:</span> <span class="s">.</span>

      <span class="punc">-</span> <span class="p">name</span><span class="punc">:</span> <span class="s">Deploy to GitHub Pages</span>
        <span class="p">uses</span><span class="punc">:</span> <span class="s">actions/deploy-pages@v4</span>`
  }
};

// ============ FILE TREE STRUCTURE ============
const TREE = {
  type: 'folder', name: 'VISHNU-ANAND-PORTFOLIO', expanded: true, children: [
    { type: 'folder', name: '.github', expanded: false, children: [
      { type: 'folder', name: 'workflows', expanded: false, children: [
        { type: 'file', key: 'deploy' }
      ]}
    ]},
    { type: 'folder', name: 'education', expanded: false, children: [
      { type: 'file', key: 'certifications' },
      { type: 'file', key: 'education' }
    ]},
    { type: 'folder', name: 'experience', expanded: false, children: [
      { type: 'file', key: 'experience' }
    ]},
    { type: 'folder', name: 'projects', expanded: true, children: [
      { type: 'file', key: 'projects' },
      { type: 'file', key: 'projectsReadme' }
    ]},
    { type: 'folder', name: 'src', expanded: true, children: [
      { type: 'file', key: 'about' },
      { type: 'file', key: 'achievements' },
      { type: 'file', key: 'contact' }
    ]},
    { type: 'file', key: 'pkg' },
    { type: 'file', key: 'readme' },
    { type: 'file', key: 'skills' }
  ]
};

// ============ STATE ============
const openTabs = [];
let activeTab = null;
const termHistory = [];
let termHistoryIdx = -1;
let termCwd = '~';

// ============ DOM REFS ============
const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const fileTreeEl = $('#fileTree');
const tabsEl = $('#tabs');
const editorEl = $('#editor');
const minimapEl = $('#minimap');
const breadcrumbsEl = $('#breadcrumbs');
const langIndicator = $('#lang-indicator');
const sidebarEl = $('#sidebar');
const panelEl = $('#panel');
const terminalEl = $('#terminal');
const termInput = $('#termInput');
const termCwdEl = $('#termCwd');
const paletteOverlay = $('#paletteOverlay');
const paletteInput = $('#paletteInput');
const paletteList = $('#paletteList');
const quickOpenOverlay = $('#quickOpenOverlay');
const quickOpenInput = $('#quickOpenInput');
const quickOpenList = $('#quickOpenList');
const contextMenu = $('#contextMenu');
let contextTarget = null;

// ============ FILE TREE RENDER ============
function renderTree() {
  fileTreeEl.innerHTML = '';
  TREE.children.forEach(node => renderNode(node, 1, fileTreeEl));
}

function renderNode(node, depth, parent) {
  const row = document.createElement('div');
  row.className = 'tree-row';
  row.style.paddingLeft = (depth * 12) + 'px';

  if (node.type === 'folder') {
    row.dataset.folder = node.name;
    row.innerHTML = `
      <i class="fa-solid ${node.expanded ? 'fa-chevron-down' : 'fa-chevron-right'} chev"></i>
      <i class="fa-solid ${node.expanded ? 'fa-folder-open' : 'fa-folder'} file-icon icon-folder"></i>
      <span class="name">${node.name}</span>`;
    row.addEventListener('click', () => {
      node.expanded = !node.expanded;
      renderTree();
      Sound.folder();
    });
    parent.appendChild(row);
    if (node.expanded) {
      node.children.forEach(child => renderNode(child, depth + 1, parent));
    }
  } else {
    const file = FILES[node.key];
    if (!file) return;
    row.dataset.file = node.key;
    if (node.key === activeTab) row.classList.add('active');
    row.innerHTML = `
      <i class="chev hidden"></i>
      <i class="${file.icon} file-icon ${file.iconClass}"></i>
      <span class="name">${file.name}</span>`;
    row.addEventListener('click', () => openFile(node.key));
    row.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      showContextMenu(e.clientX, e.clientY, node.key);
    });
    parent.appendChild(row);
  }
}

// ============ EDITOR ============
function plainText(html) {
  return html.replace(/<[^>]+>/g, '')
             .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
             .replace(/&amp;/g, '&').replace(/&quot;/g, '"');
}

function renderEditor() {
  if (activeTab === '__snake__') {
    if (typeof snakeActive !== 'undefined' && !snakeActive && typeof startSnake === 'function') startSnake();
    return;
  }
  if (activeTab === '__settings__') { renderSettingsPage(); langIndicator.textContent = 'Settings'; minimapEl.innerHTML=''; breadcrumbsEl.innerHTML='<span class="crumb"><i class="fa-solid fa-gear"></i> Settings</span>'; return; }
  if (activeTab === '__about_app__') {
    editorEl.innerHTML = `<div class="welcome">
      <h1>About</h1>
      <div class="subtitle">VS Code Portfolio · v2.0</div>
      <h2>Built by</h2>
      <p style="font-size:13px;line-height:1.8;color:#cccccc;">
        <b style="color:#fff">Vishnu Anand</b> — B.Tech CSE (AI/ML), Manipal University Jaipur<br>
        Made with vanilla HTML, CSS &amp; JavaScript. No frameworks, no build step.
      </p>
      <h2>Stack</h2>
      <p style="font-size:13px;color:#cccccc;">HTML5 · CSS3 · Vanilla JS · Font Awesome · Inter + Fira Code</p>
      <h2>Source</h2>
      <a class="wlink" href="https://github.com/" target="_blank"><i class="fa-brands fa-github"></i> github.com/vishnu-anand</a>
    </div>`;
    minimapEl.innerHTML = ''; breadcrumbsEl.innerHTML = '<span class="crumb"><i class="fa-regular fa-circle-question"></i> About</span>';
    langIndicator.textContent = '';
    return;
  }
  if (!activeTab) {
    editorEl.innerHTML = `
      <div class="welcome">
        <h1>Vishnu Anand</h1>
        <div class="subtitle">B.Tech CSE (AI/ML) · Manipal University Jaipur · CGPA 9.15/10</div>
        <div class="grid">
          <div>
            <h2>Start</h2>
            <a class="wlink" data-open="about"><i class="fa-solid fa-file"></i> Open about.md</a>
            <a class="wlink" data-open="projects"><i class="fa-solid fa-rocket"></i> Open projects.js</a>
            <a class="wlink" data-open="skills"><i class="fa-solid fa-screwdriver-wrench"></i> Open skills.json</a>
            <a class="wlink" data-open="contact"><i class="fa-solid fa-envelope"></i> Open contact.md</a>
          </div>
          <div>
            <h2>Help</h2>
            <a class="wlink" id="welcomeShortcut"><i class="fa-solid fa-keyboard"></i> Keyboard shortcuts (Ctrl+P, Ctrl+\`, Ctrl+B…)</a>
            <a class="wlink" data-open="readme"><i class="fa-solid fa-book"></i> Read the README</a>
            <a class="wlink" data-cmd="terminal"><i class="fa-solid fa-terminal"></i> Try the interactive terminal</a>
          </div>
        </div>
        <h2>Recent</h2>
        <a class="wlink" data-open="about">📂 vishnu-anand-portfolio</a>
      </div>`;
    minimapEl.innerHTML = '';
    langIndicator.textContent = '';
    breadcrumbsEl.innerHTML = '';
    editorEl.querySelectorAll('[data-open]').forEach(el =>
      el.addEventListener('click', () => openFile(el.dataset.open))
    );
    return;
  }
  const file = FILES[activeTab];
  const lines = file.body.split('\n');
  const lineNumsHtml = lines.map((_, i) => i + 1).join('\n');
  editorEl.innerHTML = `
    <div class="code-view">
      <div class="line-numbers">${lineNumsHtml}</div>
      <div class="code-content">${file.body}</div>
    </div>`;
  // minimap = plain text version, super tiny
  minimapEl.innerHTML = `<pre>${plainText(file.body)}</pre>`;
  langIndicator.textContent = file.lang;
  renderBreadcrumbs(file);
}

function renderBreadcrumbs(file) {
  const parts = file.path.split('/');
  const html = parts.map((p, i) => {
    const isLast = i === parts.length - 1;
    const icon = isLast
      ? `<i class="${file.icon} ${file.iconClass}"></i>`
      : `<i class="fa-solid fa-folder icon-folder"></i>`;
    return `<span class="crumb">${icon} ${p}</span>${isLast ? '' : '<span class="sep">›</span>'}`;
  }).join('');
  breadcrumbsEl.innerHTML = html;
}

function renderTabs() {
  tabsEl.innerHTML = openTabs.map(key => {
    const cls = key === activeTab ? 'active' : '';
    if (key === '__settings__') {
      return `<div class="tab ${cls}" data-key="__settings__">
        <i class="fa-solid fa-gear file-icon" style="color:#cccccc"></i>
        <span>Settings</span>
        <span class="close-btn" data-close="__settings__">×</span>
      </div>`;
    }
    if (key === '__about_app__') {
      return `<div class="tab ${cls}" data-key="__about_app__">
        <i class="fa-regular fa-circle-question file-icon" style="color:#4ec9b0"></i>
        <span>About</span>
        <span class="close-btn" data-close="__about_app__">×</span>
      </div>`;
    }
    if (key === '__snake__') {
      return `<div class="tab ${cls}" data-key="__snake__">
        <span style="font-size:14px">🐍</span>
        <span>snake.exe</span>
        <span class="close-btn" data-close="__snake__">×</span>
      </div>`;
    }
    const f = FILES[key];
    return `<div class="tab ${cls}" data-key="${key}">
      <i class="${f.icon} ${f.iconClass} file-icon"></i>
      <span>${f.name}</span>
      <span class="close-btn" data-close="${key}">×</span>
    </div>`;
  }).join('');
}

function openFile(key) {
  if (!FILES[key]) return;
  const wasOpen = openTabs.includes(key);
  if (!wasOpen) openTabs.push(key);
  activeTab = key;
  renderTabs();
  renderEditor();
  $$('.tree-row[data-file]').forEach(r => {
    r.classList.toggle('active', r.dataset.file === key);
  });
  wasOpen ? Sound.click() : Sound.tabOpen();
}

function closeTab(key) {
  const idx = openTabs.indexOf(key);
  if (idx === -1) return;
  openTabs.splice(idx, 1);
  if (activeTab === key) {
    activeTab = openTabs[idx] || openTabs[idx - 1] || null;
  }
  renderTabs();
  renderEditor();
  Sound.tabClose();
}

// ============ TAB EVENTS ============
tabsEl.addEventListener('click', (e) => {
  const close = e.target.closest('[data-close]');
  if (close) { e.stopPropagation(); closeTab(close.dataset.close); return; }
  const tab = e.target.closest('.tab');
  if (tab) openFile(tab.dataset.key);
});

// ============ ACTIVITY BAR ============
$$('.ab-icon[data-view]').forEach(icon => {
  icon.addEventListener('click', () => {
    const view = icon.dataset.view;
    if (sidebarEl.classList.contains('hidden')) sidebarEl.classList.remove('hidden');
    $$('.ab-icon').forEach(i => i.classList.remove('active'));
    icon.classList.add('active');
    $$('.sb-view').forEach(v => v.classList.toggle('active', v.dataset.view === view));
  });
});

// ============ ACCOUNTS / SETTINGS DROPDOWNS ============
const accountMenu = $('#accountMenu');
const settingsMenu = $('#settingsMenu');

$('#accountsBtn').addEventListener('click', (e) => {
  e.stopPropagation();
  settingsMenu.classList.remove('visible');
  accountMenu.classList.toggle('visible');
  if (accountMenu.classList.contains('visible')) Sound.pop();
});

$('#settingsBtn').addEventListener('click', (e) => {
  e.stopPropagation();
  accountMenu.classList.remove('visible');
  settingsMenu.classList.toggle('visible');
  if (settingsMenu.classList.contains('visible')) Sound.pop();
});

document.addEventListener('click', (e) => {
  if (!e.target.closest('#accountMenu') && !e.target.closest('#accountsBtn'))
    accountMenu.classList.remove('visible');
  if (!e.target.closest('#settingsMenu') && !e.target.closest('#settingsBtn'))
    settingsMenu.classList.remove('visible');
});

accountMenu.addEventListener('click', (e) => {
  const item = e.target.closest('.cm-item');
  if (!item || item.classList.contains('disabled')) return;
  const a = item.dataset.acc;
  const links = {
    github: 'https://github.com/',
    linkedin: 'https://www.linkedin.com/',
    leetcode: 'https://leetcode.com/',
    email: 'mailto:vishnuanandchiraura@gmail.com',
  };
  if (links[a]) window.open(links[a], '_blank');
  if (a === 'copy') {
    navigator.clipboard?.writeText('vishnuanandchiraura@gmail.com');
    flashStatus('Email copied to clipboard ✓');
  }
  if (a === 'resume') flashStatus('Resume download (placeholder) — add your file as resume.pdf');
  accountMenu.classList.remove('visible');
});

settingsMenu.addEventListener('click', (e) => {
  const item = e.target.closest('.cm-item');
  if (!item || item.classList.contains('disabled')) return;
  const a = item.dataset.set;
  settingsMenu.classList.remove('visible');
  if (a === 'open') openSettings();
  if (a === 'palette') openOverlay('palette');
  if (a === 'shortcuts') openSettings('shortcuts');
  if (a === 'theme') toggleTheme();
  if (a === 'zen') document.body.classList.toggle('zen');
  if (a === 'about') { activeTab = '__about_app__'; renderEditor(); }
});

// ============ SETTINGS ============
const DEFAULT_SETTINGS = {
  theme: 'dark',
  fontSize: 14,
  tabSize: 2,
  wordWrap: false,
  minimap: true,
  breadcrumbs: true,
  lineNumbers: true,
  smoothScroll: true,
  termFontSize: 13,
  cursorBlink: true,
  showStatusBar: true,
  soundEnabled: true,
  soundVolume: 15,
  soundKeyTaps: true,
};

let SETTINGS = loadSettings();

function loadSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem('vs-portfolio-settings') || '{}');
    return { ...DEFAULT_SETTINGS, ...saved };
  } catch { return { ...DEFAULT_SETTINGS }; }
}

function saveSettings() {
  localStorage.setItem('vs-portfolio-settings', JSON.stringify(SETTINGS));
}

function applySettings() {
  // remove all theme classes then add the active one
  document.body.classList.remove('theme-light', 'theme-monokai', 'theme-solarized', 'theme-github');
  if (SETTINGS.theme && SETTINGS.theme !== 'dark') document.body.classList.add('theme-' + SETTINGS.theme);
  editorEl.style.fontSize = SETTINGS.fontSize + 'px';
  editorEl.classList.toggle('wrap', SETTINGS.wordWrap);
  minimapEl.style.display = SETTINGS.minimap ? '' : 'none';
  breadcrumbsEl.style.display = SETTINGS.breadcrumbs ? '' : 'none';
  document.querySelector('.status-bar').style.display = SETTINGS.showStatusBar ? '' : 'none';
  terminalEl.style.fontSize = SETTINGS.termFontSize + 'px';
  document.documentElement.style.setProperty('--editor-font-size', SETTINGS.fontSize + 'px');
  $$('.line-numbers').forEach(el => el.style.display = SETTINGS.lineNumbers ? '' : 'none');
  // sounds
  Sound.enabled = SETTINGS.soundEnabled;
  Sound.volume = SETTINGS.soundVolume / 100;
}

const THEMES = [
  { id: 'dark',      name: 'Dark+ (default)' },
  { id: 'light',     name: 'Light+'          },
  { id: 'monokai',   name: 'Monokai'         },
  { id: 'solarized', name: 'Solarized Dark'  },
  { id: 'github',    name: 'GitHub Dark'     },
];

function toggleTheme() {
  // cycle to next theme
  const idx = THEMES.findIndex(t => t.id === SETTINGS.theme);
  SETTINGS.theme = THEMES[(idx + 1) % THEMES.length].id;
  saveSettings();
  applySettings();
  if (activeTab === '__settings__') renderSettingsPage();
  toast(`Color theme: <b>${THEMES.find(t => t.id === SETTINGS.theme).name}</b>`, { type: 'success' });
}

function openSettings(focus) {
  activeTab = '__settings__';
  if (!openTabs.includes('__settings__')) openTabs.push('__settings__');
  renderTabs();
  renderSettingsPage();
  langIndicator.textContent = 'Settings';
  breadcrumbsEl.innerHTML = '<span class="crumb"><i class="fa-solid fa-gear"></i> Settings</span>';
  minimapEl.innerHTML = '';
  if (focus) setTimeout(() => $('#settingsSearch')?.focus(), 100);
}

function renderSettingsPage() {
  editorEl.innerHTML = `
    <div class="settings-page">
      <h1>Settings</h1>
      <div class="sub">Customize your portfolio experience. Changes save automatically.</div>
      <input id="settingsSearch" class="settings-search" placeholder="Search settings..." />

      <div class="set-section">
        <h2>Workbench › Appearance</h2>

        <div class="set-row">
          <div class="set-info">
            <div class="set-label">Color Theme</div>
            <div class="set-desc">Switch between Dark+ (default) and Light+.</div>
          </div>
          <div class="set-control">
            <div class="theme-options">
              ${THEMES.map(t => `<button class="theme-btn ${SETTINGS.theme === t.id ? 'active' : ''}" data-theme="${t.id}">${t.name}</button>`).join('')}
            </div>
          </div>
        </div>

        <div class="set-row">
          <div class="set-info">
            <div class="set-label">Editor: Font Size</div>
            <div class="set-desc">Controls the font size in pixels (10–24).</div>
          </div>
          <div class="set-control">
            <input type="number" min="10" max="24" data-set="fontSize" value="${SETTINGS.fontSize}" />
          </div>
        </div>

        <div class="set-row">
          <div class="set-info">
            <div class="set-label">Editor: Tab Size</div>
            <div class="set-desc">Number of spaces a tab is equal to.</div>
          </div>
          <div class="set-control">
            <input type="number" min="1" max="8" data-set="tabSize" value="${SETTINGS.tabSize}" />
          </div>
        </div>

        <div class="set-row">
          <div class="set-info">
            <div class="set-label">Editor: Word Wrap</div>
            <div class="set-desc">Wrap long lines instead of horizontal scrolling.</div>
          </div>
          <div class="set-control"><div class="toggle ${SETTINGS.wordWrap ? 'on' : ''}" data-toggle="wordWrap"></div></div>
        </div>

        <div class="set-row">
          <div class="set-info">
            <div class="set-label">Editor: Minimap</div>
            <div class="set-desc">Show the code minimap on the right side of the editor.</div>
          </div>
          <div class="set-control"><div class="toggle ${SETTINGS.minimap ? 'on' : ''}" data-toggle="minimap"></div></div>
        </div>

        <div class="set-row">
          <div class="set-info">
            <div class="set-label">Workbench: Breadcrumbs</div>
            <div class="set-desc">Show navigation breadcrumbs above the editor.</div>
          </div>
          <div class="set-control"><div class="toggle ${SETTINGS.breadcrumbs ? 'on' : ''}" data-toggle="breadcrumbs"></div></div>
        </div>

        <div class="set-row">
          <div class="set-info">
            <div class="set-label">Editor: Line Numbers</div>
            <div class="set-desc">Show line numbers in the gutter.</div>
          </div>
          <div class="set-control"><div class="toggle ${SETTINGS.lineNumbers ? 'on' : ''}" data-toggle="lineNumbers"></div></div>
        </div>

        <div class="set-row">
          <div class="set-info">
            <div class="set-label">Workbench: Show Status Bar</div>
            <div class="set-desc">Show or hide the bottom status bar.</div>
          </div>
          <div class="set-control"><div class="toggle ${SETTINGS.showStatusBar ? 'on' : ''}" data-toggle="showStatusBar"></div></div>
        </div>
      </div>

      <div class="set-section">
        <h2>Terminal</h2>
        <div class="set-row">
          <div class="set-info">
            <div class="set-label">Terminal: Font Size</div>
            <div class="set-desc">Controls the terminal font size in pixels.</div>
          </div>
          <div class="set-control">
            <input type="number" min="10" max="20" data-set="termFontSize" value="${SETTINGS.termFontSize}" />
          </div>
        </div>
        <div class="set-row">
          <div class="set-info">
            <div class="set-label">Terminal: Cursor Blink</div>
            <div class="set-desc">Blinks the cursor in the terminal.</div>
          </div>
          <div class="set-control"><div class="toggle ${SETTINGS.cursorBlink ? 'on' : ''}" data-toggle="cursorBlink"></div></div>
        </div>
      </div>

      <div class="set-section">
        <h2>Sound 🔊</h2>
        <div class="set-row">
          <div class="set-info">
            <div class="set-label">Sound Effects</div>
            <div class="set-desc">Play sound effects on tab open, file click, terminal commands and notifications.</div>
          </div>
          <div class="set-control"><div class="toggle ${SETTINGS.soundEnabled ? 'on' : ''}" data-toggle="soundEnabled"></div></div>
        </div>
        <div class="set-row">
          <div class="set-info">
            <div class="set-label">Sound: Volume</div>
            <div class="set-desc">Master volume for all sound effects (0–100).</div>
          </div>
          <div class="set-control">
            <input type="number" min="0" max="100" data-set="soundVolume" value="${SETTINGS.soundVolume}" />
          </div>
        </div>
        <div class="set-row">
          <div class="set-info">
            <div class="set-label">Sound: Keyboard Taps</div>
            <div class="set-desc">Mechanical-style key tap sound while typing in the terminal.</div>
          </div>
          <div class="set-control"><div class="toggle ${SETTINGS.soundKeyTaps ? 'on' : ''}" data-toggle="soundKeyTaps"></div></div>
        </div>
        <div class="set-row">
          <div class="set-info">
            <div class="set-label">Test Sounds</div>
            <div class="set-desc">Click to preview each sound effect.</div>
          </div>
          <div class="set-control">
            <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;">
              <button class="theme-btn" data-test="click">Click</button>
              <button class="theme-btn" data-test="tabOpen">Tab</button>
              <button class="theme-btn" data-test="pop">Pop</button>
              <button class="theme-btn" data-test="success">Success</button>
              <button class="theme-btn" data-test="error">Error</button>
              <button class="theme-btn" data-test="notify">Notify</button>
              <button class="theme-btn" data-test="boot">Boot</button>
            </div>
          </div>
        </div>
      </div>

      <div class="set-section">
        <h2>Portfolio Stats</h2>
        <div class="set-stats">
          <div class="set-stat"><div class="num">9.15</div><div class="lbl">CGPA / 10</div></div>
          <div class="set-stat"><div class="num">500+</div><div class="lbl">LeetCode</div></div>
          <div class="set-stat"><div class="num">3</div><div class="lbl">Dean's List</div></div>
          <div class="set-stat"><div class="num">${Object.keys(FILES).length}</div><div class="lbl">Files</div></div>
        </div>
      </div>

      <div class="set-section">
        <h2>Reset</h2>
        <div class="set-row">
          <div class="set-info">
            <div class="set-label">Restore Defaults</div>
            <div class="set-desc">Reset all settings to their default values.</div>
          </div>
          <div class="set-control">
            <button class="set-reset" id="resetBtn">Reset to defaults</button>
          </div>
        </div>
      </div>
    </div>`;

  // wire interactions
  editorEl.querySelectorAll('.theme-btn').forEach(btn =>
    btn.addEventListener('click', () => {
      SETTINGS.theme = btn.dataset.theme;
      saveSettings(); applySettings(); renderSettingsPage();
    })
  );
  editorEl.querySelectorAll('input[data-set]').forEach(inp =>
    inp.addEventListener('input', () => {
      const v = parseInt(inp.value);
      if (!isNaN(v)) { SETTINGS[inp.dataset.set] = v; saveSettings(); applySettings(); }
    })
  );
  editorEl.querySelectorAll('[data-toggle]').forEach(t =>
    t.addEventListener('click', () => {
      const k = t.dataset.toggle;
      SETTINGS[k] = !SETTINGS[k];
      t.classList.toggle('on', SETTINGS[k]);
      saveSettings(); applySettings();
      Sound.toggle();
    })
  );
  editorEl.querySelectorAll('[data-test]').forEach(b =>
    b.addEventListener('click', () => Sound[b.dataset.test]?.())
  );
  editorEl.querySelector('#resetBtn')?.addEventListener('click', () => {
    SETTINGS = { ...DEFAULT_SETTINGS };
    saveSettings(); applySettings(); renderSettingsPage();
    flashStatus('Settings reset to defaults');
  });

  // search filter
  editorEl.querySelector('#settingsSearch')?.addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase();
    editorEl.querySelectorAll('.set-row').forEach(row => {
      const txt = row.textContent.toLowerCase();
      row.style.display = !q || txt.includes(q) ? '' : 'none';
    });
    editorEl.querySelectorAll('.set-section').forEach(sec => {
      const visible = sec.querySelectorAll('.set-row:not([style*="display: none"])').length;
      const hasNoRows = sec.querySelectorAll('.set-row').length === 0;
      sec.style.display = (visible || hasNoRows) ? '' : 'none';
    });
  });
}

// ============ TOAST NOTIFICATIONS ============
const toastContainer = $('#toastContainer');

function toast(message, opts = {}) {
  const { type = 'info', title = null, duration = 3500, sound = true } = opts;
  const icons = { info: 'fa-circle-info', success: 'fa-circle-check', error: 'fa-circle-xmark', warning: 'fa-triangle-exclamation' };
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `
    <i class="fa-solid ${icons[type]} icon"></i>
    <div class="body">
      ${title ? `<div class="title">${escapeHtml(title)}</div>` : ''}
      <div>${message}</div>
    </div>
    <i class="fa-solid fa-xmark close"></i>`;
  toastContainer.appendChild(el);
  const remove = () => {
    el.classList.add('removing');
    setTimeout(() => el.remove(), 250);
  };
  el.querySelector('.close').addEventListener('click', remove);
  if (duration > 0) setTimeout(remove, duration);
  if (sound) {
    if (type === 'error') Sound.error();
    else if (type === 'success') Sound.success();
    else Sound.notify();
  }
}

// keep flashStatus name as alias for old callers
function flashStatus(msg) { toast(msg); }
function notify(msg) { toast(msg); }

// ============ SEARCH ============
$('#searchInput').addEventListener('input', (e) => {
  const q = e.target.value.trim().toLowerCase();
  const results = $('#searchResults');
  if (!q) { results.innerHTML = '<div class="search-empty">Type above to search across all files.</div>'; return; }
  let html = '';
  let total = 0;
  Object.entries(FILES).forEach(([key, file]) => {
    const text = plainText(file.body);
    const lines = text.split('\n');
    const matches = [];
    lines.forEach((line, i) => {
      if (line.toLowerCase().includes(q)) matches.push({ line: line.trim(), num: i + 1 });
    });
    if (matches.length) {
      total += matches.length;
      html += `<div class="search-file" data-file="${key}"><i class="${file.icon} ${file.iconClass}"></i> ${file.name} <span class="dim">(${matches.length})</span></div>`;
      matches.slice(0, 5).forEach(m => {
        const re = new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
        const highlighted = m.line.replace(re, '<mark>$1</mark>');
        html += `<div class="search-match" data-file="${key}">${highlighted}</div>`;
      });
    }
  });
  if (!total) html = '<div class="search-empty">No results.</div>';
  results.innerHTML = html;
  results.querySelectorAll('[data-file]').forEach(el =>
    el.addEventListener('click', () => openFile(el.dataset.file))
  );
});

// ============ TERMINAL ============
function addTermLine(html) {
  const div = document.createElement('div');
  div.className = 'term-line';
  div.innerHTML = html;
  terminalEl.appendChild(div);
  terminalEl.scrollTop = terminalEl.scrollHeight;
}

function termPrompt(cmd) {
  return `<span class="term-prompt">vishnu@portfolio</span><span class="term-sep">:</span><span class="term-path">${termCwd}</span><span class="term-sep">$</span> ${escapeHtml(cmd)}`;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
}

const TERM_COMMANDS = {
  help: () => `<span class="term-hl">Available commands:</span>
  <span class="term-hl">help</span>           Show this message
  <span class="term-hl">about</span>          About me
  <span class="term-hl">whoami</span>         Print current user
  <span class="term-hl">ls / dir</span>       List files
  <span class="term-hl">cd &lt;folder&gt;</span>    Change directory
  <span class="term-hl">pwd</span>            Print working directory
  <span class="term-hl">cat &lt;file&gt;</span>     Print file contents
  <span class="term-hl">open &lt;file&gt;</span>    Open file in editor
  <span class="term-hl">tree</span>           Show file tree
  <span class="term-hl">skills</span>         List my skills
  <span class="term-hl">projects</span>       List my projects
  <span class="term-hl">contact</span>        Show contact info
  <span class="term-hl">socials</span>        Show social links
  <span class="term-hl">resume</span>         Quick resume snapshot
  <span class="term-hl">neofetch</span>       System info
  <span class="term-hl">date</span>           Current date &amp; time
  <span class="term-hl">echo &lt;text&gt;</span>    Echo text
  <span class="term-hl">history</span>        Command history
  <span class="term-hl">clear</span>          Clear terminal
  <span class="term-hl">exit</span>           Bye 👋`,

  whoami: () => 'vishnu_anand',
  pwd: () => termCwd === '~' ? '/home/vishnu' : '/home/vishnu/' + termCwd.replace(/^~\//, ''),
  date: () => new Date().toString(),
  history: () => termHistory.map((c, i) => `  ${i + 1}  ${escapeHtml(c)}`).join('\n') || '<span class="dim">(empty)</span>',
  exit: () => '<span class="dim">There is no escape. Just close the tab 😉</span>',

  ls: () => {
    const folders = ['.github/', 'education/', 'experience/', 'projects/', 'src/'];
    const files = ['package.json', 'README.md', 'skills.json'];
    return folders.map(f => `<span style="color:#569cd6">${f}</span>`).join('  ') + '  ' +
           files.join('  ');
  },
  dir: () => TERM_COMMANDS.ls(),

  tree: () => {
    function walk(node, prefix = '', last = true) {
      let out = '';
      if (node.name) {
        out += prefix + (last ? '└─ ' : '├─ ');
        out += node.type === 'folder'
          ? `<span style="color:#dcb67a">${node.name}/</span>`
          : FILES[node.key].name;
        out += '\n';
      }
      if (node.children) {
        const newPrefix = prefix + (last ? '   ' : '│  ');
        node.children.forEach((c, i) => {
          out += walk(c, newPrefix, i === node.children.length - 1);
        });
      }
      return out;
    }
    return '<span style="color:#dcb67a">VISHNU-ANAND-PORTFOLIO/</span>\n' +
           TREE.children.map((c, i) => walk(c, '', i === TREE.children.length - 1)).join('');
  },

  about: () => `<span class="term-hl">Vishnu Anand</span>
B.Tech CSE (AI/ML) · Manipal University Jaipur (2023–2027)
CGPA <span class="term-ok">9.15/10</span> · Dean's List sem 2/3/4 · 500+ LeetCode
Type <span class="term-hl">help</span> to see all commands.`,

  skills: () => `<span class="term-hl">Languages:</span> C, C++, Python, JavaScript
<span class="term-hl">Web:</span>       HTML, CSS, JavaScript, ReactJS*
<span class="term-hl">Database:</span>  MySQL
<span class="term-hl">Tools:</span>     VS Code, Git, GitHub, Jupyter
<span class="term-hl">AI Dev:</span>    Copilot, ChatGPT, Augment, Cursor, Claude
<span class="dim">* elementary proficiency</span>`,

  projects: () => `1. <span class="term-hl">AI-Based Personalized Training Assistant</span>
   JS fitness app · workout planning · nutrition · QR food log
2. <span class="term-hl">React Portfolio</span> (ongoing)
   Animations · dark mode · certificate gallery
3. <span class="term-hl">VS Code Portfolio</span>
   You're inside it right now 👀`,

  contact: () => `📧 <span class="link">vishnuanandchiraura@gmail.com</span>
💼 LinkedIn  · linkedin.com/in/vishnu-anand
🐙 GitHub    · github.com/vishnu-anand
🟧 LeetCode  · leetcode.com/u/vishnu-anand`,

  socials: () => TERM_COMMANDS.contact(),

  resume: () => `<span class="term-hl">— Vishnu Anand —</span>
B.Tech CSE (AI/ML) · MUJ · 2023–2027 · CGPA 9.15
Dean's List 2/3/4 · 500+ LeetCode
NPTEL DAA · NPTEL DSA-Python · MS Azure AI Fundamentals
Languages: C, C++, Python, JS  |  Web: HTML/CSS/JS/React
Tools: VS Code, Git, GitHub, Jupyter
AI Dev: Copilot, ChatGPT, Augment, Cursor, Claude`,

  neofetch: () => `<span style="color:#569cd6">         _.._
       .' .-'\`
      /  /
      |  |
      \\  '.___.;
       '._  _.'
          \`\`</span>     <span class="term-hl">vishnu_anand@portfolio</span>
                  -----------------------
                  <span class="term-hl">OS</span>:        VS Code Portfolio v2.0
                  <span class="term-hl">Host</span>:      Manipal University Jaipur
                  <span class="term-hl">Kernel</span>:    JavaScript 1.0
                  <span class="term-hl">Uptime</span>:    3rd year B.Tech CSE (AI/ML)
                  <span class="term-hl">Shell</span>:     bash 5.0
                  <span class="term-hl">CPU</span>:       Curiosity @ ∞ GHz
                  <span class="term-hl">Memory</span>:    9.15 / 10 CGPA
                  <span class="term-hl">Score</span>:     500+ LeetCode solved`,

  clear: () => '__CLEAR__',
};

function runCommand(raw) {
  const input = raw.trim();
  if (!input) return;
  termHistory.push(input);
  termHistoryIdx = termHistory.length;
  addTermLine(termPrompt(input));

  // ----- vim mode interception -----
  if (typeof vimMode !== 'undefined' && vimMode) {
    handleVimInput(input);
    return;
  }

  // ----- sudo rm -rf / easter egg -----
  if (/^sudo\s+rm\s+-rf\s+\/?\s*$/.test(input) || input === 'rm -rf /') {
    if (typeof destroyEverything === 'function') destroyEverything();
    return;
  }

  // ----- vim launch -----
  const _vimMatch = input.match(/^vim(?:\s+(.+))?$/);
  if (_vimMatch) {
    if (typeof startVim === 'function') startVim(_vimMatch[1]);
    return;
  }

  // ----- snake game -----
  if (input === 'npm run snake' || input === 'snake') {
    if (typeof startSnake === 'function') startSnake();
    else addTermLine('<span class="term-err">snake: not loaded yet, refresh the page</span>');
    return;
  }

  const [cmd, ...args] = input.split(/\s+/);

  if (cmd === 'echo') { addTermLine(escapeHtml(args.join(' '))); Sound.success(); return; }

  if (cmd === 'cd') {
    const target = args[0];
    if (!target || target === '~' || target === '/') { termCwd = '~'; }
    else if (target === '..') { termCwd = '~'; }
    else {
      const folders = ['.github', 'education', 'experience', 'projects', 'src'];
      if (folders.includes(target)) termCwd = '~/' + target;
      else { addTermLine(`<span class="term-err">cd: no such file or directory: ${escapeHtml(target)}</span>`); return; }
    }
    termCwdEl.textContent = termCwd;
    return;
  }

  if (cmd === 'cat') {
    const fname = args[0];
    if (!fname) { addTermLine('<span class="term-err">cat: missing file operand</span>'); return; }
    const file = Object.values(FILES).find(f => f.name === fname || f.path.endsWith('/' + fname) || f.path === fname);
    if (!file) { addTermLine(`<span class="term-err">cat: ${escapeHtml(fname)}: No such file</span>`); return; }
    addTermLine(`<pre style="margin:0;font-family:inherit;">${plainText(file.body).split('\n').map(escapeHtml).join('\n')}</pre>`);
    return;
  }

  if (cmd === 'open') {
    const fname = args[0];
    if (!fname) { addTermLine('<span class="term-err">open: missing file operand</span>'); return; }
    const entry = Object.entries(FILES).find(([_, f]) => f.name === fname || f.path.endsWith('/' + fname) || f.path === fname);
    if (!entry) { addTermLine(`<span class="term-err">open: ${escapeHtml(fname)}: No such file</span>`); return; }
    openFile(entry[0]);
    addTermLine(`<span class="term-ok">Opened ${escapeHtml(entry[1].name)} in editor</span>`);
    return;
  }

  const fn = TERM_COMMANDS[cmd];
  if (!fn) {
    addTermLine(`<span class="term-err">${escapeHtml(cmd)}: command not found. Type <span class="term-hl">help</span></span>`);
    Sound.error();
    return;
  }
  const out = fn();
  if (out === '__CLEAR__') { terminalEl.innerHTML = ''; Sound.click(); return; }
  addTermLine(out);
  Sound.success();
}

$('#termForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const v = termInput.value;
  termInput.value = '';
  runCommand(v);
});

termInput.addEventListener('keydown', (e) => {
  // key tap sound on any printable / important key
  if (SETTINGS.soundKeyTaps && (e.key.length === 1 || e.key === 'Backspace' || e.key === 'Enter')) {
    Sound.keyTap();
  }
  if (e.key === 'ArrowUp') {
    e.preventDefault();
    if (termHistoryIdx > 0) termHistoryIdx--;
    termInput.value = termHistory[termHistoryIdx] || '';
  } else if (e.key === 'ArrowDown') {
    e.preventDefault();
    if (termHistoryIdx < termHistory.length - 1) {
      termHistoryIdx++;
      termInput.value = termHistory[termHistoryIdx] || '';
    } else {
      termHistoryIdx = termHistory.length;
      termInput.value = '';
    }
  }
});

// click anywhere in terminal panel focuses input
$('.panel-content[data-panel="terminal"]').addEventListener('click', () => termInput.focus());
$('#termClearBtn').addEventListener('click', () => { terminalEl.innerHTML = ''; });

// ============ PANEL TABS ============
$$('.panel-tab[data-panel]').forEach(tab => {
  tab.addEventListener('click', () => {
    $$('.panel-tab').forEach(t => t.classList.remove('active'));
    $$('.panel-content').forEach(c => c.classList.remove('active'));
    tab.classList.add('active');
    $(`.panel-content[data-panel="${tab.dataset.panel}"]`).classList.add('active');
    if (tab.dataset.panel === 'terminal') termInput.focus();
  });
});

$('#panelCloseBtn').addEventListener('click', () => panelEl.classList.add('hidden'));

function togglePanel(forceOpen) {
  if (forceOpen === true) panelEl.classList.remove('hidden');
  else panelEl.classList.toggle('hidden');
}

// ============ COMMAND PALETTE ============
const COMMANDS = [
  { label: 'View: Toggle Sidebar', key: 'Ctrl+B', run: () => sidebarEl.classList.toggle('hidden') },
  { label: 'View: Toggle Terminal', key: 'Ctrl+`', run: () => togglePanel() },
  { label: 'View: Toggle Explorer', key: 'Ctrl+Shift+E', run: () => activateView('explorer') },
  { label: 'View: Show Search', key: 'Ctrl+Shift+F', run: () => activateView('search') },
  { label: 'View: Show Source Control', key: 'Ctrl+Shift+G', run: () => activateView('scm') },
  { label: 'View: Show Run and Debug', key: 'Ctrl+Shift+D', run: () => activateView('run') },
  { label: 'View: Show Extensions', key: 'Ctrl+Shift+X', run: () => activateView('extensions') },
  { label: 'File: Quick Open', key: 'Ctrl+P', run: () => openOverlay('quick') },
  { label: 'File: Close Editor', key: 'Ctrl+W', run: () => activeTab && closeTab(activeTab) },
  { label: 'File: Open about.md', run: () => openFile('about') },
  { label: 'File: Open projects.js', run: () => openFile('projects') },
  { label: 'File: Open skills.json', run: () => openFile('skills') },
  { label: 'File: Open contact.md', run: () => openFile('contact') },
  { label: 'Terminal: Run "neofetch"', run: () => { togglePanel(true); runCommand('neofetch'); } },
  { label: 'Terminal: Run "tree"', run: () => { togglePanel(true); runCommand('tree'); } },
  { label: 'Terminal: Clear', run: () => { terminalEl.innerHTML = ''; } },
  { label: 'Preferences: Open Settings', key: 'Ctrl+,', run: () => openSettings() },
  { label: 'Preferences: Color Theme', run: () => toggleTheme() },
  { label: 'View: Toggle Zen Mode', run: () => document.body.classList.toggle('zen') },
  { label: 'View: Toggle Word Wrap', run: () => { SETTINGS.wordWrap = !SETTINGS.wordWrap; saveSettings(); applySettings(); } },
  { label: 'View: Toggle Minimap', run: () => { SETTINGS.minimap = !SETTINGS.minimap; saveSettings(); applySettings(); } },
  { label: 'Help: About', run: () => { activeTab = '__about_app__'; if (!openTabs.includes('__about_app__')) openTabs.push('__about_app__'); renderTabs(); renderEditor(); } },
];

function activateView(name) {
  const icon = document.querySelector(`.ab-icon[data-view="${name}"]`);
  if (icon) icon.click();
  if (sidebarEl.classList.contains('hidden')) sidebarEl.classList.remove('hidden');
}

let paletteSelected = 0;
let paletteMode = 'palette'; // or 'quick'

function openOverlay(mode) {
  paletteMode = mode;
  paletteSelected = 0;
  if (mode === 'palette') {
    paletteOverlay.classList.add('visible');
    paletteInput.value = '';
    paletteInput.focus();
    renderPalette('');
  } else {
    quickOpenOverlay.classList.add('visible');
    quickOpenInput.value = '';
    quickOpenInput.focus();
    renderQuickOpen('');
  }
  Sound.pop();
}

function closeOverlays() {
  paletteOverlay.classList.remove('visible');
  quickOpenOverlay.classList.remove('visible');
}

function renderPalette(q) {
  const ql = q.toLowerCase();
  const items = COMMANDS.filter(c => c.label.toLowerCase().includes(ql));
  paletteList.innerHTML = items.map((c, i) => `
    <div class="palette-item ${i === paletteSelected ? 'active' : ''}" data-idx="${i}">
      <span>${c.label}</span>
      ${c.key ? `<span class="pl-key">${c.key}</span>` : ''}
    </div>`).join('') || '<div class="palette-item dim">No matching commands</div>';
  paletteList._items = items;
}

function renderQuickOpen(q) {
  const ql = q.toLowerCase();
  const items = Object.entries(FILES)
    .filter(([_, f]) => f.name.toLowerCase().includes(ql) || f.path.toLowerCase().includes(ql))
    .map(([key, f]) => ({ key, file: f }));
  quickOpenList.innerHTML = items.map((it, i) => `
    <div class="palette-item ${i === paletteSelected ? 'active' : ''}" data-idx="${i}">
      <i class="${it.file.icon} ${it.file.iconClass} pl-icon"></i>
      <span>${it.file.name}</span>
      <span class="pl-key">${it.file.path}</span>
    </div>`).join('') || '<div class="palette-item dim">No matching files</div>';
  quickOpenList._items = items;
}

paletteInput.addEventListener('input', e => { paletteSelected = 0; renderPalette(e.target.value); });
quickOpenInput.addEventListener('input', e => { paletteSelected = 0; renderQuickOpen(e.target.value); });

function navOverlay(dir) {
  const list = paletteMode === 'palette' ? paletteList : quickOpenList;
  const items = list._items || [];
  if (!items.length) return;
  paletteSelected = (paletteSelected + dir + items.length) % items.length;
  if (paletteMode === 'palette') renderPalette(paletteInput.value);
  else renderQuickOpen(quickOpenInput.value);
}

function execOverlaySelection() {
  const list = paletteMode === 'palette' ? paletteList : quickOpenList;
  const items = list._items || [];
  const item = items[paletteSelected];
  if (!item) return;
  closeOverlays();
  if (paletteMode === 'palette') item.run();
  else openFile(item.key);
}

[paletteInput, quickOpenInput].forEach(inp => {
  inp.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); navOverlay(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); navOverlay(-1); }
    else if (e.key === 'Enter') { e.preventDefault(); execOverlaySelection(); }
    else if (e.key === 'Escape') { closeOverlays(); }
  });
});

[paletteList, quickOpenList].forEach(list => {
  list.addEventListener('click', e => {
    const it = e.target.closest('.palette-item');
    if (!it || !it.dataset.idx) return;
    paletteSelected = parseInt(it.dataset.idx);
    execOverlaySelection();
  });
});

[paletteOverlay, quickOpenOverlay].forEach(ov => {
  ov.addEventListener('click', e => { if (e.target === ov) closeOverlays(); });
});

// ============ KEYBOARD SHORTCUTS ============
document.addEventListener('keydown', (e) => {
  const ctrl = e.ctrlKey || e.metaKey;

  if (ctrl && e.shiftKey && e.key.toLowerCase() === 'p') {
    e.preventDefault(); openOverlay('palette'); return;
  }
  if (ctrl && !e.shiftKey && e.key.toLowerCase() === 'p') {
    e.preventDefault(); openOverlay('quick'); return;
  }
  if (ctrl && e.key.toLowerCase() === 'b') {
    e.preventDefault(); sidebarEl.classList.toggle('hidden'); return;
  }
  if (ctrl && (e.key === '`' || e.key === '~')) {
    e.preventDefault(); togglePanel(); return;
  }
  if (ctrl && e.key.toLowerCase() === 'w') {
    e.preventDefault(); if (activeTab) closeTab(activeTab); return;
  }
  if (ctrl && e.shiftKey && e.key.toLowerCase() === 'e') { e.preventDefault(); activateView('explorer'); }
  if (ctrl && e.shiftKey && e.key.toLowerCase() === 'f') { e.preventDefault(); activateView('search'); }
  if (ctrl && e.shiftKey && e.key.toLowerCase() === 'g') { e.preventDefault(); activateView('scm'); }
  if (ctrl && e.shiftKey && e.key.toLowerCase() === 'x') { e.preventDefault(); activateView('extensions'); }
  if (ctrl && e.key === ',') { e.preventDefault(); openSettings(); }
  if (e.key === 'Escape') { closeOverlays(); hideContextMenu(); accountMenu.classList.remove('visible'); settingsMenu.classList.remove('visible'); }
});

// ============ RESIZE HANDLES ============
function setupResize(handle, target, axis) {
  let dragging = false;
  handle.addEventListener('mousedown', e => {
    dragging = true;
    document.body.style.cursor = axis === 'x' ? 'ew-resize' : 'ns-resize';
    e.preventDefault();
  });
  document.addEventListener('mousemove', e => {
    if (!dragging) return;
    if (axis === 'x') {
      const w = e.clientX - target.getBoundingClientRect().left;
      target.style.width = Math.max(160, Math.min(600, w)) + 'px';
    } else {
      const winH = window.innerHeight;
      const h = winH - e.clientY - 22;
      target.style.height = Math.max(80, Math.min(600, h)) + 'px';
    }
  });
  document.addEventListener('mouseup', () => {
    if (dragging) { dragging = false; document.body.style.cursor = ''; }
  });
}
setupResize($('#sidebarResize'), sidebarEl, 'x');
setupResize($('#panelResize'), panelEl, 'y');

// ============ CONTEXT MENU ============
function showContextMenu(x, y, fileKey) {
  contextTarget = fileKey;
  contextMenu.style.left = x + 'px';
  contextMenu.style.top = y + 'px';
  contextMenu.classList.add('visible');
}
function hideContextMenu() { contextMenu.classList.remove('visible'); }
document.addEventListener('click', () => hideContextMenu());

contextMenu.addEventListener('click', e => {
  const item = e.target.closest('.cm-item');
  if (!item || item.classList.contains('disabled')) return;
  const action = item.dataset.action;
  const file = FILES[contextTarget];
  if (action === 'open' || action === 'open-side') openFile(contextTarget);
  if (action === 'copy-path' && file) navigator.clipboard?.writeText(file.path);
  if (action === 'copy-name' && file) navigator.clipboard?.writeText(file.name);
  hideContextMenu();
});

// ============ COLLAPSE ALL ============
$('#collapseAllBtn').addEventListener('click', (e) => {
  e.stopPropagation();
  function collapseAll(node) {
    if (node.type === 'folder') { node.expanded = false; node.children.forEach(collapseAll); }
  }
  TREE.children.forEach(collapseAll);
  TREE.expanded = true;
  renderTree();
});

// ============================================================
// INTELLISENSE POPUP (terminal autocomplete)
// ============================================================
const intellisenseEl = $('#intellisense');
let isItems = [];
let isSelected = 0;

const ALL_TERM_COMMANDS = [
  { name: 'help',     desc: 'Show all commands' },
  { name: 'about',    desc: 'About me' },
  { name: 'whoami',   desc: 'Print user' },
  { name: 'ls',       desc: 'List files' },
  { name: 'dir',      desc: 'List files' },
  { name: 'cd',       desc: 'Change directory' },
  { name: 'pwd',      desc: 'Working dir' },
  { name: 'cat',      desc: 'Print file' },
  { name: 'open',     desc: 'Open in editor' },
  { name: 'tree',     desc: 'File tree' },
  { name: 'skills',   desc: 'List skills' },
  { name: 'projects', desc: 'List projects' },
  { name: 'contact',  desc: 'Contact info' },
  { name: 'socials',  desc: 'Social links' },
  { name: 'resume',   desc: 'Resume snapshot' },
  { name: 'neofetch', desc: 'System info' },
  { name: 'date',     desc: 'Date & time' },
  { name: 'echo',     desc: 'Echo text' },
  { name: 'history',  desc: 'Command history' },
  { name: 'clear',    desc: 'Clear terminal' },
  { name: 'exit',     desc: 'Bye' },
  { name: 'vim',      desc: 'Edit a file' },
  { name: 'snake',    desc: '🐍 Play snake' },
  { name: 'sudo',     desc: 'Run as root' },
  { name: 'npm',      desc: 'Node package mgr' },
];

function updateIntellisense() {
  const v = termInput.value;
  if (!v) { hideIntellisense(); return; }
  // only show on first word
  if (v.includes(' ')) { hideIntellisense(); return; }
  const matches = ALL_TERM_COMMANDS.filter(c => c.name.startsWith(v.toLowerCase()));
  if (!matches.length || (matches.length === 1 && matches[0].name === v)) { hideIntellisense(); return; }
  isItems = matches;
  isSelected = 0;
  renderIntellisense();
  positionIntellisense();
  intellisenseEl.classList.add('visible');
}

function renderIntellisense() {
  intellisenseEl.innerHTML = isItems.map((c, i) => `
    <div class="is-item ${i === isSelected ? 'active' : ''}" data-idx="${i}">
      <i class="fa-solid fa-terminal"></i>
      <span class="is-name">${c.name}</span>
      <span class="is-desc">${c.desc}</span>
    </div>`).join('');
}

function positionIntellisense() {
  const rect = termInput.getBoundingClientRect();
  intellisenseEl.style.left = rect.left + 'px';
  // popup ABOVE input
  intellisenseEl.style.top = (rect.top - Math.min(220, isItems.length * 24 + 10)) + 'px';
}

function hideIntellisense() { intellisenseEl.classList.remove('visible'); }

function acceptIntellisense() {
  if (!intellisenseEl.classList.contains('visible')) return false;
  termInput.value = isItems[isSelected].name + ' ';
  hideIntellisense();
  return true;
}

termInput.addEventListener('input', updateIntellisense);
termInput.addEventListener('blur', () => setTimeout(hideIntellisense, 150));

intellisenseEl.addEventListener('mousedown', (e) => {
  const it = e.target.closest('.is-item');
  if (!it) return;
  isSelected = parseInt(it.dataset.idx);
  acceptIntellisense();
  termInput.focus();
});

// hook into existing termInput keydown via additional listener
termInput.addEventListener('keydown', (e) => {
  if (!intellisenseEl.classList.contains('visible')) return;
  if (e.key === 'Tab' || e.key === 'Enter' && isItems.length) {
    if (e.key === 'Tab') { e.preventDefault(); acceptIntellisense(); }
    else if (e.key === 'Enter') { /* let form submit handle it */ hideIntellisense(); }
  } else if (e.key === 'ArrowDown') {
    e.preventDefault();
    isSelected = (isSelected + 1) % isItems.length;
    renderIntellisense();
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    isSelected = (isSelected - 1 + isItems.length) % isItems.length;
    renderIntellisense();
  } else if (e.key === 'Escape') {
    hideIntellisense();
  }
});

// ============================================================
// KONAMI CODE + CONFETTI 🎉
// ============================================================
const KONAMI = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
let konamiIdx = 0;

document.addEventListener('keydown', (e) => {
  const expected = KONAMI[konamiIdx];
  const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (key === expected.toLowerCase()) {
    konamiIdx++;
    if (konamiIdx === KONAMI.length) {
      konamiIdx = 0;
      triggerKonami();
    }
  } else { konamiIdx = 0; }
});

function triggerKonami() {
  toast('🎉 <b>KONAMI CODE ACTIVATED!</b> You found the secret. +30 lives.', { type: 'success', duration: 5000, title: '🏆 Achievement Unlocked' });
  Sound.boot();
  burstConfetti(300);
  // also rainbow flash
  document.body.style.transition = 'filter 0.5s';
  document.body.style.filter = 'hue-rotate(180deg)';
  setTimeout(() => { document.body.style.filter = ''; }, 1500);
}

const confettiCanvas = $('#confettiCanvas');
const cctx = confettiCanvas.getContext('2d');
let confettiPieces = [];
let confettiActive = false;

function resizeConfetti() {
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeConfetti);
resizeConfetti();

function burstConfetti(count = 150) {
  const colors = ['#f92672', '#a6e22e', '#66d9ef', '#fd971f', '#ae81ff', '#e6db74', '#4ec9b0', '#007acc'];
  for (let i = 0; i < count; i++) {
    confettiPieces.push({
      x: Math.random() * window.innerWidth,
      y: -20 - Math.random() * 200,
      vx: (Math.random() - 0.5) * 6,
      vy: Math.random() * 4 + 2,
      size: Math.random() * 8 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.3,
      shape: Math.random() < 0.5 ? 'square' : 'circle',
    });
  }
  if (!confettiActive) { confettiActive = true; confettiCanvas.classList.add('active'); animateConfetti(); }
}

function animateConfetti() {
  cctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  confettiPieces = confettiPieces.filter(p => p.y < confettiCanvas.height + 30);
  confettiPieces.forEach(p => {
    p.x += p.vx; p.y += p.vy; p.vy += 0.1; p.rot += p.vrot;
    cctx.save();
    cctx.translate(p.x, p.y);
    cctx.rotate(p.rot);
    cctx.fillStyle = p.color;
    if (p.shape === 'square') cctx.fillRect(-p.size/2, -p.size/2, p.size, p.size);
    else { cctx.beginPath(); cctx.arc(0, 0, p.size/2, 0, Math.PI * 2); cctx.fill(); }
    cctx.restore();
  });
  if (confettiPieces.length) requestAnimationFrame(animateConfetti);
  else { confettiActive = false; confettiCanvas.classList.remove('active'); }
}

// ============================================================
// VIM EASTER EGG
// ============================================================
let vimMode = false;
let vimFile = null;

function startVim(filename) {
  vimMode = true;
  vimFile = filename || '[No Name]';
  const blanks = Array.from({ length: 18 }, () => '<span class="tilde">~</span>');
  terminalEl.innerHTML += `
    <div class="vim-screen">${blanks.join('\n')}\n<span class="modeline">"${escapeHtml(vimFile)}" [readonly]                              0,0-1         All</span>
<span class="status">-- INSERT --                                  Type :q&lt;Enter&gt; to (try to) exit</span></div>`;
  terminalEl.scrollTop = terminalEl.scrollHeight;
  toast('You opened vim. Good luck escaping. 😈', { type: 'warning', title: 'vim mode' });
}

function handleVimInput(input) {
  const cmd = input.trim();
  if (cmd === ':q' || cmd === ':q!' || cmd === ':wq' || cmd === ':x' || cmd === ':quit' || cmd === ':exit') {
    vimMode = false;
    addTermLine('<span class="term-ok">Successfully exited vim. You are one of the lucky few. 🎉</span>');
    toast('You escaped vim! 🏆', { type: 'success', title: 'Achievement Unlocked' });
    return;
  }
  if (cmd === ':help' || cmd === ':h') {
    addTermLine('<span class="dim">vim help: try <span class="term-hl">:q</span> to quit. Or <span class="term-hl">:wq</span>. Or <span class="term-hl">:q!</span>. Or just close the tab.</span>');
    return;
  }
  addTermLine(`<span class="term-err">E492: Not an editor command: ${escapeHtml(cmd)}</span>
<span class="dim">(Hint: try <span class="term-hl">:q</span> to quit vim)</span>`);
}

// ============================================================
// SUDO RM -RF EASTER EGG
// ============================================================
async function destroyEverything() {
  const stages = [
    '<span class="term-err">[sudo] password for vishnu: ********</span>',
    'rm: descending into <span style="color:#569cd6">/</span>',
    'rm: removing <span style="color:#569cd6">/etc/passwd</span>',
    'rm: removing <span style="color:#569cd6">/etc/shadow</span>',
    'rm: removing <span style="color:#569cd6">/usr/bin</span>',
    'rm: removing <span style="color:#569cd6">/var/log</span>',
    'rm: removing <span style="color:#569cd6">/home/vishnu/.bashrc</span>',
    'rm: removing <span style="color:#569cd6">/home/vishnu/portfolio</span>',
    'rm: removing <span style="color:#569cd6">/home/vishnu/secrets.txt</span>',
    'rm: removing <span style="color:#569cd6">/boot/vmlinuz</span>',
    '<span class="term-err">SYSTEM HALT — kernel panic</span>',
    '<span class="term-err">━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━</span>',
    '',
    '<span class="term-ok">  ...just kidding 😄</span>',
    '<span class="dim">  No files were harmed. This is a static webpage.</span>',
    '<span class="dim">  But seriously — never run that command for real.</span>',
    '',
  ];
  // shake the screen for drama
  document.body.style.transition = 'transform 0.05s';
  let shake = 0;
  const shakeId = setInterval(() => {
    document.body.style.transform = `translate(${(Math.random()-0.5)*6}px, ${(Math.random()-0.5)*6}px)`;
    if (++shake > 30) { clearInterval(shakeId); document.body.style.transform = ''; }
  }, 50);
  for (const line of stages) {
    addTermLine(line);
    Sound.error();
    await new Promise(r => setTimeout(r, 220));
  }
  Sound.success();
}

// ============================================================
// SNAKE GAME 🐍
// ============================================================
let snakeActive = false;
let snakeRAF = null;

function startSnake() {
  snakeActive = true;
  activeTab = '__snake__';
  if (!openTabs.includes('__snake__')) openTabs.push('__snake__');
  renderTabs();
  renderSnakeUI();
  toast('Snake game started! Use arrow keys. Press Esc to quit.', { type: 'info', title: '🐍 Snake' });
}

function renderSnakeUI() {
  editorEl.innerHTML = `
    <div class="snake-game" id="snakeGame" tabindex="0">
      <div class="snake-header">
        <span>Score: <b id="snakeScore">0</b></span>
        <span>High: <b id="snakeHigh">${localStorage.getItem('snakeHigh') || 0}</b></span>
      </div>
      <canvas id="snakeCanvas" class="snake-canvas" width="400" height="400"></canvas>
      <div class="snake-footer">
        Move with <kbd>↑</kbd><kbd>↓</kbd><kbd>←</kbd><kbd>→</kbd> · Pause <kbd>Space</kbd> · Quit <kbd>Esc</kbd>
      </div>
    </div>`;
  const canvas = $('#snakeCanvas');
  const ctx = canvas.getContext('2d');
  const GRID = 20;
  const CELL = canvas.width / GRID;
  let snake = [{ x: 10, y: 10 }];
  let dir = { x: 1, y: 0 };
  let nextDir = dir;
  let food = spawnFood();
  let score = 0;
  let paused = false;
  let dead = false;
  let lastTick = 0;
  const SPEED = 110; // ms per tick

  function spawnFood() {
    while (true) {
      const f = { x: Math.floor(Math.random() * GRID), y: Math.floor(Math.random() * GRID) };
      if (!snake.some(s => s.x === f.x && s.y === f.y)) return f;
    }
  }

  function loop(ts) {
    if (!snakeActive) return;
    if (!lastTick) lastTick = ts;
    if (!paused && !dead && ts - lastTick > SPEED) {
      lastTick = ts;
      step();
    }
    draw();
    snakeRAF = requestAnimationFrame(loop);
  }

  function step() {
    dir = nextDir;
    const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
    // wall collision
    if (head.x < 0 || head.x >= GRID || head.y < 0 || head.y >= GRID) return die();
    // self collision — exclude the tail when not eating, since it moves out this tick
    const willEat = head.x === food.x && head.y === food.y;
    const body = willEat ? snake : snake.slice(0, -1);
    if (body.some(s => s.x === head.x && s.y === head.y)) return die();
    snake.unshift(head);
    if (willEat) {
      score++;
      $('#snakeScore').textContent = score;
      food = spawnFood();
      Sound.success();
    } else {
      snake.pop();
    }
  }

  function die() {
    dead = true;
    Sound.error();
    const high = parseInt(localStorage.getItem('snakeHigh') || 0);
    if (score > high) {
      localStorage.setItem('snakeHigh', score);
      $('#snakeHigh').textContent = score;
      toast(`New high score: <b>${score}</b> 🏆`, { type: 'success' });
    }
    const overlay = document.createElement('div');
    overlay.className = 'snake-game-over';
    overlay.innerHTML = `<h2>Game Over</h2><p>Score: ${score}</p><p style="margin-top:10px;font-size:12px;color:#858585;">Press <kbd style="background:#3c3c3c;padding:1px 6px;border-radius:3px;color:#fff">R</kbd> to restart</p>`;
    $('#snakeGame').appendChild(overlay);
  }

  function draw() {
    ctx.fillStyle = '#0d0d0d';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // grid
    ctx.strokeStyle = '#1a1a1a';
    for (let i = 0; i <= GRID; i++) {
      ctx.beginPath(); ctx.moveTo(i * CELL, 0); ctx.lineTo(i * CELL, canvas.height); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i * CELL); ctx.lineTo(canvas.width, i * CELL); ctx.stroke();
    }
    // food
    ctx.fillStyle = '#f92672';
    ctx.beginPath();
    ctx.arc(food.x * CELL + CELL/2, food.y * CELL + CELL/2, CELL/2 - 2, 0, Math.PI * 2);
    ctx.fill();
    // snake
    snake.forEach((s, i) => {
      ctx.fillStyle = i === 0 ? '#4ec9b0' : '#3a9d8a';
      ctx.fillRect(s.x * CELL + 1, s.y * CELL + 1, CELL - 2, CELL - 2);
    });
  }

  function onKey(e) {
    if (!snakeActive) return;
    if (e.key === 'Escape') { quitSnake(); return; }
    if (e.key === ' ') { paused = !paused; e.preventDefault(); return; }
    if (dead && e.key.toLowerCase() === 'r') {
      cleanup();
      startSnake();
      return;
    }
    if (dead) return;
    const map = {
      ArrowUp: { x: 0, y: -1 }, ArrowDown: { x: 0, y: 1 },
      ArrowLeft: { x: -1, y: 0 }, ArrowRight: { x: 1, y: 0 },
      w: { x: 0, y: -1 }, s: { x: 0, y: 1 }, a: { x: -1, y: 0 }, d: { x: 1, y: 0 },
    };
    const k = map[e.key] || map[e.key.toLowerCase()];
    if (k && (k.x !== -dir.x || k.y !== -dir.y)) {
      nextDir = k;
      e.preventDefault();
    }
  }
  function cleanup() { document.removeEventListener('keydown', onKey); cancelAnimationFrame(snakeRAF); }
  document.addEventListener('keydown', onKey);
  $('#snakeGame').focus();
  snakeRAF = requestAnimationFrame(loop);
  // store cleanup so quit can find it
  window.__snakeCleanup = cleanup;
}

function quitSnake() {
  snakeActive = false;
  if (window.__snakeCleanup) window.__snakeCleanup();
  closeTab('__snake__');
  toast('Snake exited.', { type: 'info', sound: false });
}

// ============================================================
// AI CHAT PANEL 🤖
// ============================================================
const aiChat = $('#aiChat');
const aiChatMessages = $('#aiChatMessages');
const aiChatForm = $('#aiChatForm');
const aiChatInput = $('#aiChatInput');
const aiChatSuggestions = $('#aiChatSuggestions');

const AI_KB = [
  { keys: ['hi','hello','hey','yo','sup'], answer: 'Hey! 👋 I\'m a tiny bot that knows everything about <b>Vishnu Anand</b>. Ask me anything — try one of the suggestions below.' },
  { keys: ['who','about','intro','yourself','tell me'], answer: '<b>Vishnu Anand</b> is a 3rd year B.Tech CSE (AI/ML) student at <b>Manipal University Jaipur</b> (2023–2027). He loves AI/ML, full-stack web dev, and ships side projects with modern AI dev tools.' },
  { keys: ['cgpa','grade','gpa','marks','academic'], answer: 'Vishnu currently holds a <b>CGPA of 9.15/10</b> and has been on the Dean\'s List for academic excellence in semesters <b>2, 3 and 4</b>. 🎓' },
  { keys: ['leetcode','dsa','algorithm','problems','coding'], answer: 'Vishnu has solved <b>500+ problems on LeetCode</b> across arrays, DP, graphs, trees, and more. He also practices on HackerRank.' },
  { keys: ['skill','tech','language','stack','know'], answer: '<b>Languages:</b> C, C++, Python, JavaScript<br><b>Web:</b> HTML, CSS, JS, ReactJS (elementary)<br><b>Database:</b> MySQL<br><b>Tools:</b> VS Code, Git, GitHub, Jupyter<br><b>AI Dev:</b> Copilot, ChatGPT, Augment, Cursor, Claude' },
  { keys: ['project','build','built','work','portfolio'], answer: 'Vishnu has built:<br>1. <b>AI-Based Personalized Training Assistant</b> — a JS fitness app with workout planning, nutrition tracking, macro calc, and QR food logging.<br>2. <b>React Portfolio</b> (ongoing).<br>3. <b>VS Code Portfolio</b> — you\'re inside it right now! 👀' },
  { keys: ['fitness','training','workout'], answer: 'The <b>AI-Based Personalized Training Assistant</b> is Vishnu\'s flagship project — a full JS fitness app with personalized workouts, macro calculations, QR food scanning, and local-storage persistence. Roadmap: NLP chatbot + Bluetooth wearables.' },
  { keys: ['certification','certificate','course','nptel','azure'], answer: 'Vishnu holds:<br>• NPTEL — Design and Analysis of Algorithms<br>• NPTEL — Programming, DS &amp; Algorithms using Python<br>• Microsoft Azure AI Fundamentals: AI Overview' },
  { keys: ['contact','email','reach','hire','message'], answer: '📧 <b>vishnuanandchiraura@gmail.com</b><br>💼 LinkedIn · 🐙 GitHub · 🟧 LeetCode<br>Always open to internships and AI/ML collaborations!' },
  { keys: ['college','university','school','muj','manipal','study'], answer: 'Vishnu is at <b>Manipal University Jaipur</b>, pursuing B.Tech CSE specialized in <b>AI &amp; ML</b> (Aug 2023 – Jun 2027). Before that, CBSE board for Senior Secondary (2022) and Secondary (2020).' },
  { keys: ['ai','ml','machine learning','interest'], answer: 'Vishnu is passionate about <b>AI/ML, LLMs, computer vision</b>, and building AI-augmented dev tools. He uses Copilot, Cursor, Augment and Claude daily, and is specializing in AI/ML at university.' },
  { keys: ['internship','intern','job','experience'], answer: 'Vishnu was the <b>Club Coordinator</b> of his school\'s Science Club (Jan 2020 – 2022), where he organized exhibitions and engaged 100+ students in STEM activities. He\'s currently looking for AI/ML and full-stack internships!' },
  { keys: ['react','frontend','web'], answer: 'Vishnu is currently leveling up in React. He has built React-based portfolio components, and has solid HTML/CSS/JS fundamentals. (Marked as elementary on purpose — he believes in honesty!)' },
  { keys: ['python','c++','language'], answer: 'Vishnu writes Python and C++ for DSA, plus JavaScript for web. He\'s comfortable across the four: <b>C, C++, Python, JavaScript</b>.' },
  { keys: ['portfolio','this site','website','vs code','vscode'], answer: 'This portfolio replicates the <b>VS Code interface</b> in pure HTML/CSS/JavaScript. It has nested file tree, interactive terminal, command palette, multiple themes, sound effects, snake game, and an AI chat (you\'re using it now). Built by Vishnu in a few hours with Claude\'s help.' },
  { keys: ['help','what can','commands','features'], answer: 'Try the <b>terminal</b> (Ctrl+`) — type <i>help</i> for commands. Press <b>Ctrl+P</b> to quick-open files, <b>Ctrl+Shift+P</b> for the command palette, <b>Ctrl+,</b> for settings. There\'s also a Snake game (<i>npm run snake</i> in terminal) and a few easter eggs hidden around. 🥚' },
];

const AI_SUGGESTIONS = [
  'Who is Vishnu?',
  'What\'s his CGPA?',
  'Show me his projects',
  'What tech does he use?',
  'How can I contact him?',
  'Any certifications?',
];

function openAiChat() {
  aiChat.classList.add('visible');
  if (!aiChatMessages.children.length) {
    appendAiMessage('bot', 'Hey! 👋 I\'m <b>vishnu-bot</b>, an offline AI chat that knows everything about Vishnu Anand. Ask me anything!');
    renderAiSuggestions();
  }
  setTimeout(() => aiChatInput.focus(), 250);
  Sound.pop();
}
function closeAiChat() { aiChat.classList.remove('visible'); }

function renderAiSuggestions() {
  aiChatSuggestions.innerHTML = AI_SUGGESTIONS.map(s => `<button class="ai-sugg">${s}</button>`).join('');
  aiChatSuggestions.querySelectorAll('.ai-sugg').forEach(b =>
    b.addEventListener('click', () => { aiChatInput.value = b.textContent; askAi(); })
  );
}

function appendAiMessage(role, html) {
  const div = document.createElement('div');
  div.className = `ai-msg ${role}`;
  div.innerHTML = html;
  aiChatMessages.appendChild(div);
  aiChatMessages.scrollTop = aiChatMessages.scrollHeight;
  return div;
}

function findAnswer(q) {
  const ql = q.toLowerCase();
  let best = null;
  let bestScore = 0;
  AI_KB.forEach(entry => {
    const score = entry.keys.reduce((s, k) => s + (ql.includes(k) ? k.length : 0), 0);
    if (score > bestScore) { bestScore = score; best = entry; }
  });
  if (best) return best.answer;
  return 'Hmm, I don\'t have a canned answer for that, but here\'s what I do know — Vishnu is a CSE (AI/ML) student at MUJ with a 9.15 CGPA and 500+ LeetCode problems solved. Try asking about his <b>projects</b>, <b>skills</b>, <b>contact</b>, or <b>certifications</b>!';
}

async function askAi() {
  const q = aiChatInput.value.trim();
  if (!q) return;
  appendAiMessage('user', escapeHtml(q));
  aiChatInput.value = '';
  Sound.click();
  // typing indicator
  const typing = appendAiMessage('bot', '<span class="typing"><span></span><span></span><span></span></span>');
  await new Promise(r => setTimeout(r, 600 + Math.random() * 600));
  typing.innerHTML = findAnswer(q);
  Sound.notify();
}

aiChatForm.addEventListener('submit', (e) => { e.preventDefault(); askAi(); });
$('#aiChatClose').addEventListener('click', closeAiChat);

// ============================================================
// EXTEND TERMINAL COMMANDS with new features
// ============================================================
TERM_COMMANDS.snake = () => { startSnake(); return '<span class="term-ok">Launching snake...</span>'; };
TERM_COMMANDS.vim = () => { /* handled in runCommand directly */ return ''; };
TERM_COMMANDS.sudo = () => '<span class="term-err">[sudo] password for vishnu: </span><span class="dim">(hint: try `sudo rm -rf /` for a surprise)</span>';
TERM_COMMANDS.npm = () => `<span class="dim">Usage: npm &lt;command&gt;
  npm run snake     - 🐍 Play Snake
  npm run portfolio - Already running 🙂
  npm install       - Already installed</span>`;

// ensure intellisense closes when terminal form submits
$('#termForm').addEventListener('submit', () => hideIntellisense(), true);

// ============================================================
// ADD AI CHAT TO COMMAND PALETTE + KEYBOARD SHORTCUT
// ============================================================
COMMANDS.push(
  { label: 'AI: Open Chat (Ask about Vishnu)', key: 'Ctrl+I', run: () => openAiChat() },
  { label: 'AI: Close Chat', run: () => closeAiChat() },
  { label: '🐍 Run Snake Game', run: () => startSnake() },
  { label: '🎉 Trigger Confetti Burst', run: () => burstConfetti(200) },
  { label: 'Theme: Dark+', run: () => { SETTINGS.theme = 'dark'; saveSettings(); applySettings(); } },
  { label: 'Theme: Light+', run: () => { SETTINGS.theme = 'light'; saveSettings(); applySettings(); } },
  { label: 'Theme: Monokai', run: () => { SETTINGS.theme = 'monokai'; saveSettings(); applySettings(); } },
  { label: 'Theme: Solarized Dark', run: () => { SETTINGS.theme = 'solarized'; saveSettings(); applySettings(); } },
  { label: 'Theme: GitHub Dark', run: () => { SETTINGS.theme = 'github'; saveSettings(); applySettings(); } },
);

document.addEventListener('keydown', (e) => {
  const ctrl = e.ctrlKey || e.metaKey;
  if (ctrl && e.key.toLowerCase() === 'i' && !e.shiftKey) {
    e.preventDefault();
    aiChat.classList.contains('visible') ? closeAiChat() : openAiChat();
  }
});

// ============================================================
// RANDOM STARTUP TOAST
// ============================================================
setTimeout(() => {
  toast('Welcome! Press <b>Ctrl+I</b> to chat with the AI about Vishnu, or try the <b>terminal</b> below.', {
    type: 'info', title: '👋 Hey there!', duration: 6000, sound: false
  });
}, 800);

// ============ BOOT ============
renderTree();
applySettings();
openFile('about');
// Boot chime plays on first user interaction (browsers require it to unlock audio)
const playBoot = () => {
  Sound.boot();
  document.removeEventListener('click', playBoot);
  document.removeEventListener('keydown', playBoot);
};
document.addEventListener('click', playBoot);
document.addEventListener('keydown', playBoot);
setTimeout(() => termInput.focus(), 200);
