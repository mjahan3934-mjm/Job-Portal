const { useState, useEffect } = React;
const html = htm.bind(React.createElement);

const JOBS = [
  [1,'Frontend Developer','Northwind Labs','Dhaka','Hybrid','Entry',30,45,['React','CSS','JavaScript']],
  [2,'Senior React Engineer','Kitebird','Anywhere','Remote','Senior',95,130,['React','TypeScript','Testing']],
  [3,'UI Designer','Mosaic Health','Singapore','On-site','Mid',55,75,['Figma','Design systems']],
  [4,'Full-Stack Developer','Ledgerleaf','Anywhere','Remote','Mid',65,90,['Node.js','React','SQL']],
  [5,'QA Automation Engineer','Paperplane','Dhaka','On-site','Mid',35,55,['Playwright','JavaScript']],
  [6,'Engineering Lead','Harborly','London','Hybrid','Senior',110,150,['Architecture','Mentoring']],
  [7,'Junior Web Developer','Greenloop','Anywhere','Remote','Entry',28,40,['HTML','CSS','JavaScript']],
  [8,'Backend Developer','Orbit Cargo','Berlin','Hybrid','Mid',70,95,['Python','APIs','Docker']]
].map(([id,title,company,city,mode,level,min,max,skills]) => ({id,title,company,city,mode,level,min,max,skills}));

const STAGES = ['Submitted','In review','Interview','Offer'];
const pay = j => `$${j.min}k to $${j.max}k a year`;

function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem('jobportal-' + key)) ?? fallback; } catch { return fallback; }
}
function useStored(key, fallback) {
  const [value, setValue] = useState(() => load(key, fallback));
  useEffect(() => {
    try { localStorage.setItem('jobportal-' + key, JSON.stringify(value)); } catch {}
  }, [value]);
  return [value, setValue];
}

function Facet({ title, name, options, selected, toggle, pool }) {
  return html`<fieldset><legend>${title}</legend>
    ${options.map(o => html`<label key=${o}>
      <input type="checkbox" checked=${selected.includes(o)} onChange=${() => toggle(name, o)} />
      ${o} <span class="muted">(${pool.filter(j => j[name] === o).length})</span>
    </label>`)}
  </fieldset>`;
}

const EMPTY = { q: '', mode: [], level: [], salary: 0, sort: 'newest' };

function Listing({ jobs, f, setF }) {
  const set = patch => setF({ ...f, ...patch });
  const toggle = (k, v) => set({ [k]: f[k].includes(v) ? f[k].filter(x => x !== v) : [...f[k], v] });
  // skip = the facet being counted, so its own ticks don't zero its other options
  const match = skip => jobs.filter(j => !j.closed &&
    `${j.title} ${j.company} ${j.city} ${j.skills.join(' ')}`.toLowerCase().includes(f.q.trim().toLowerCase()) &&
    j.max >= f.salary &&
    ['mode','level'].every(k => k === skip || !f[k].length || f[k].includes(j[k])));
  const results = match().sort((a, b) => f.sort === 'salary' ? b.max - a.max : b.id - a.id);

  return html`<div>
    <header>
      <h1>Find work that fits how you live</h1>
      <input aria-label="Search jobs" placeholder="Search title, company, city or skill" value=${f.q} onChange=${e => set({ q: e.target.value })} />
    </header>
    <main class="layout">
      <aside>
        <${Facet} title="Work style" name="mode" options=${['Remote','Hybrid','On-site']} selected=${f.mode} toggle=${toggle} pool=${match('mode')} />
        <${Facet} title="Experience" name="level" options=${['Entry','Mid','Senior']} selected=${f.level} toggle=${toggle} pool=${match('level')} />
        <fieldset><legend>Salary reaches at least $${f.salary}k</legend>
          <input type="range" aria-label="Minimum salary" min="0" max="140" step="10" value=${f.salary} onChange=${e => set({ salary: +e.target.value })} />
        </fieldset>
        <button onClick=${() => setF(EMPTY)}>Clear filters</button>
      </aside>
      <section>
        <div class="bar">
          <strong aria-live="polite">${results.length} ${results.length === 1 ? 'job' : 'jobs'}</strong>
          <select aria-label="Sort jobs" value=${f.sort} onChange=${e => set({ sort: e.target.value })}>
            <option value="newest">Newest first</option><option value="salary">Highest salary</option>
          </select>
        </div>
        ${results.map(j => html`<a class="job" key=${j.id} href=${'#job-' + j.id}>
          <div><h2>${j.title}</h2><div>${j.company}, ${j.city}</div><div class="muted">${j.mode}, ${j.level} level</div></div>
          <div>${pay(j)}<div class="track"><i style=${{ left: j.min / 1.5 + '%', width: (j.max - j.min) / 1.5 + '%' }}></i></div></div>
        </a>`)}
        ${!results.length && html`<p>No jobs match. Clear a filter or lower the salary.</p>`}
      </section>
    </main>
  </div>`;
}

function ApplyModal({ user, job, onClose, onSubmit }) {
  const [error, setError] = useState('');
  useEffect(() => {
    const esc = e => e.key === 'Escape' && onClose();
    addEventListener('keydown', esc);
    return () => removeEventListener('keydown', esc);
  }, []);
  function submit(e) {
    e.preventDefault();
    const d = new FormData(e.target), file = d.get('resume');
    if (!d.get('name').trim()) return setError('Enter your full name.');
    if (!/\.(pdf|docx?)$/i.test(file.name)) return setError('Attach a PDF, DOC or DOCX resume.');
    if (file.size > 5 * 1024 * 1024) return setError('Choose a resume under 5 MB.');
    onSubmit({ note: d.get('note'), jobId: job.id, name: d.get('name').trim(), email: d.get('email'), resume: file.name, stage: 0, date: new Date().toLocaleDateString() });
  }
  return html`<div class="overlay">
    <form class="modal" role="dialog" aria-modal="true" aria-label="Job application" onSubmit=${submit}>
      <h2>Apply to ${job.company}</h2>
      <label>Full name<input name="name" required autoFocus defaultValue=${user.name} /></label>
      <label>Email<input name="email" type="email" value=${user.email} readOnly /></label>
      <label>Resume (PDF or Word, up to 5 MB)<input name="resume" type="file" accept=".pdf,.doc,.docx" required /></label>
      <label>Cover note (optional)<textarea name="note" rows="3"></textarea></label>
      <p class="error" role="alert">${error}</p>
      <button class="primary">Send application</button> <button type="button" onClick=${onClose}>Cancel</button>
    </form>
  </div>`;
}

function Login({ onLogin }) {
  const [role, setRole] = useState('seeker');
  function submit(e) {
    e.preventDefault();
    const d = new FormData(e.target);
    location.hash = '';
    onLogin({ role, name: d.get('name').trim(), email: d.get('email').trim().toLowerCase() });
  }
  return html`<main class="login"><form class="panel" onSubmit=${submit}>
    <h1>Log in to Job Portal</h1>
    <div class="roles">${[['seeker','Job seeker'],['recruiter','Recruiter']].map(([v, label]) =>
      html`<button type="button" key=${v} aria-pressed=${role === v} class=${role === v ? 'primary' : ''} onClick=${() => setRole(v)}>${label}</button>`)}</div>
    <label>Name<input name="name" required pattern=".*\\S.*" /></label>
    <label>Email<input name="email" type="email" required /></label>
    <button class="primary">Log in as ${role === 'seeker' ? 'job seeker' : 'recruiter'}</button>
  </form></main>`;
}

function Recruiter({ jobs, setJobs, apps, setApps }) {
  function post(e) {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    const min = +d.min, max = +d.max;
    if (max < min) return e.target.max.setCustomValidity('Maximum must be at least the minimum.'), e.target.reportValidity();
    setJobs([...jobs, { ...d, id: Date.now(), min, max, skills: d.skills.split(',').map(x => x.trim()).filter(Boolean) }]);
    e.target.reset();
  }
  const field = (label, name, props) => html`<label>${label}<input name=${name} required ...${props} /></label>`;
  const select = (label, name, options) => html`<label>${label}<select name=${name}>${options.map(o => html`<option key=${o}>${o}</option>`)}</select></label>`;
  return html`<main>
    <h1>Recruiter dashboard</h1>
    <form class="panel grid" onSubmit=${post}>
      <h2>Post a job</h2>
      ${field('Job title', 'title')} ${field('Company', 'company')} ${field('City', 'city')}
      ${select('Work style', 'mode', ['Remote','Hybrid','On-site'])} ${select('Experience', 'level', ['Entry','Mid','Senior'])}
      ${field('Minimum salary ($k)', 'min', { type: 'number', min: 1, max: 150 })}
      ${field('Maximum salary ($k)', 'max', { type: 'number', min: 1, max: 150, onInput: e => e.target.setCustomValidity('') })}
      ${field('Skills (comma separated)', 'skills')}
      <button class="primary">Post job</button>
    </form>
    <h2>Jobs and applicants</h2>
    ${[...jobs].reverse().map(j => {
      const list = apps.filter(a => a.jobId === j.id);
      return html`<div class="panel" key=${j.id}>
        <h3>${j.title}, ${j.company}${j.closed ? ' (closed)' : ''}</h3>
        <button onClick=${() => setJobs(jobs.map(x => x.id === j.id ? { ...x, closed: !x.closed } : x))}>${j.closed ? 'Reopen job' : 'Close job'}</button>
        <p class="muted">${list.length} ${list.length === 1 ? 'applicant' : 'applicants'}</p>
        ${list.map(a => html`<div class="applicant" key=${a.email}>
          <div><strong>${a.name}</strong> (${a.email})<div class="muted">${a.resume}, sent ${a.date}</div>${a.note && html`<div>${a.note}</div>`}</div>
          <select aria-label=${'Status for ' + a.name} value=${a.stage} onChange=${e => setApps(apps.map(x => x === a ? { ...x, stage: +e.target.value } : x))}>
            ${STAGES.map((s, i) => html`<option key=${s} value=${i}>${s}</option>`)}
          </select>
        </div>`)}
      </div>`;
    })}
  </main>`;
}

function App() {
  const [route, setRoute] = useState(location.hash);
  const [filters, setFilters] = useState(EMPTY);
  const [apps, setApps] = useStored('apps', []);
  const [jobs, setJobs] = useStored('jobs', JOBS);
  const [user, setUser] = useStored('user', null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const go = () => { setRoute(location.hash); setOpen(false); scrollTo(0, 0); };
    addEventListener('hashchange', go);
    return () => removeEventListener('hashchange', go);
  }, []);

  if (!user) return html`<${Login} onLogin=${setUser} />`;
  const mine = apps.filter(a => a.email === user.email);
  const job = jobs.find(j => '#job-' + j.id === route);
  const applied = job && mine.some(a => a.jobId === job.id);
  let page;

  if (user.role === 'recruiter') page = html`<${Recruiter} jobs=${jobs} setJobs=${setJobs} apps=${apps} setApps=${setApps} />`;
  else if (job) page = html`<main>
    <p><a href="#jobs">Back to all jobs</a></p>
    <article class="panel">
      <h1>${job.title}</h1>
      <p><strong>${job.company}</strong>, ${job.city}. ${job.mode}, ${job.level} level. ${pay(job)}.</p>
      <h2>What you will do</h2>
      <p>Join a small product team at ${job.company} to plan, build and improve features that customers use every day. You will review work with teammates and own tasks from idea to release.</p>
      <h2>Skills</h2><ul>${job.skills.map(s => html`<li key=${s}>${s}</li>`)}</ul>
      ${applied ? html`<p>You've applied. <a href="#tracker">Track your application</a></p>`
        : job.closed ? html`<p>This job is closed.</p>`
        : html`<button class="primary" onClick=${() => setOpen(true)}>Apply for this job</button>`}
    </article>
    ${open && html`<${ApplyModal} user=${user} job=${job} onClose=${() => setOpen(false)}
      onSubmit=${a => { setApps([...apps, a]); setOpen(false); location.hash = 'tracker'; }} />`}
  </main>`;
  else if (route === '#tracker') page = html`<main>
    <h1>Your applications</h1>
    ${!mine.length && html`<p>No applications yet. <a href="#jobs">Browse jobs</a></p>`}
    ${mine.map(a => {
      const j = jobs.find(x => x.id === a.jobId);
      if (!j) return null;
      return html`<div class="panel" key=${a.jobId}>
        <h2><a href=${'#job-' + j.id}>${j.title}</a></h2>
        <p class="muted">${j.company}. Sent ${a.date} with ${a.resume}</p>
        <ol class="steps">${STAGES.map((s, i) => html`<li key=${s} class=${i <= a.stage ? 'done' : ''}>${s}</li>`)}</ol>
        <button onClick=${() => setApps(apps.filter(x => x !== a))}>Withdraw application</button>
      </div>`;
    })}
  </main>`;
  else page = html`<${Listing} jobs=${jobs} f=${filters} setF=${setFilters} />`;

  return html`<div>
    <nav><a class="logo" href="#jobs">Job Portal</a>
      <div>${user.role === 'seeker' && html`<a href="#jobs">Jobs</a><a href="#tracker">My applications (${mine.length})</a>`}
      <span class="who">${user.name}</span><button onClick=${() => { location.hash = ''; setUser(null); }}>Log out</button></div></nav>
    ${page}
  </div>`;
}

ReactDOM.createRoot(document.getElementById('root')).render(html`<${App} />`);
