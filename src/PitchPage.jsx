import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown, ArrowRight, ArrowUpRight, Check, CheckCircle2, CircleHelp,
  FileCheck2, GitBranch, Layers3, MapPin, Menu, ScanLine, ShieldCheck,
  Sparkles, Timer, Users, X,
} from 'lucide-react';

const workflow = [
  { number: '01', title: 'Report', label: 'One clear record', body: 'A resident shares a photo, a description, and a place. They keep control of their evidence.' },
  { number: '02', title: 'Fuse', label: 'One real incident', body: 'Nearby reports can be linked as a proposed match. Every reporter and original file stays attached.' },
  { number: '03', title: 'Triage', label: 'Priority with reasons', body: 'Severity, report count, recurrence, and public safety shape a score people can inspect.' },
  { number: '04', title: 'Route', label: 'Guidance with a source', body: 'Approved city rules can inform the suggested team and next action. Staff make the call.' },
  { number: '05', title: 'Verify', label: 'Close the loop', body: 'Before-and-after evidence is reviewed by a person. Residents can confirm or dispute the outcome.' },
];

const friction = [
  ['01', 'Same issue, many tickets', 'Join likely duplicates into a shared incident without erasing the people who reported it.'],
  ['02', 'Urgency is hard to compare', 'Show severity, report count, recurrence, and public-safety impact as separate score factors.'],
  ['03', 'Reports can go to the wrong team', 'Offer a department and next step with an approved guideline source attached.'],
  ['04', '“Resolved” needs evidence', 'Compare repair evidence and let a resident or administrator confirm the close-out.'],
];

function Mark() {
  return <span className="pitch-mark" aria-hidden="true"><i/><i/><i/><i/></span>;
}

function StoryStep({ item, index }) {
  const Glyph = [FileCheck2, GitBranch, Sparkles, ArrowUpRight, CheckCircle2][index];
  return <article className={`proof-step ${index === 0 ? 'is-current' : ''}`} data-step={index}>
    <div className="step-topline"><span>{item.number}</span><i/></div>
    <div className="step-glyph"><Glyph size={21} strokeWidth={1.6}/></div>
    <span className="step-label">{item.label}</span><h3>{item.title}</h3><p>{item.body}</p>
    <span className="step-watermark">{item.number}</span>
  </article>;
}

export default function PitchPage({ onOpenDemo }) {
  const pageRef = useRef(null);

  const launchDemo = onOpenDemo
  return <div className="pitch-site" id="pitch" ref={pageRef}>
    <Notch demo={launchDemo}/>
    <main>
      <div className="dive"><section id="pitch-top" className="front">
        <div className="introPanel">
          <span className="cpWord">✳ CivicPulse</span>
          <div><small>ProofLoop / Mathura, India</small>
          <h1>From report to repair.<br/>Proof at every step.</h1>
          <p>Three neighbours report the same pothole. CivicPulse helps city staff link the reports, assign a crew and share repair photos. Residents can confirm the fix or reopen the case.</p>
          <div className="frontActions"><button onClick={launchDemo}>Open demo ↗</button><a href="#loop">How it works ↓</a></div></div>
          <a className="downlink" href="#problem">◎　Scroll to explore</a>
        </div>
        <Orbit/>

      </section>
      </div><div id="problem" aria-hidden="true"/><section className="pitch-problem pitch-light pitch-section-pad" id="problem-content" data-pitch-section>
        <div className="pitch-wrap"><div className="pitch-section-heading pitch-reveal"><div><p className="pitch-kicker"><i/>01 / THE PROBLEM</p><h2>A report is<br/>a <em>beginning.</em></h2></div><p className="pitch-section-deck">Cities can receive many descriptions of one issue. The hard part is turning them into a fair decision and a repair people can trust.</p></div>
          <div className="friction-list">{friction.map(([number, title, body]) => <article className="friction-card" key={number}><span>{number}</span><div><h3>{title}</h3><p>{body}</p></div><ArrowUpRight size={17}/></article>)}</div>
          <div className="promise-band pitch-reveal"><span className="promise-mark"><Mark/></span><p>THE PROMISE <b>AI-assisted reports, prioritized and verified through resolution.</b></p><span className="promise-caption">NOT MORE TICKETS. A TRACEABLE PATH TO REPAIR.</span></div>
        </div>
      </section>

      <section className="pitch-loop pitch-dark pitch-section-pad" id="loop" data-pitch-section>
        <div className="pitch-wrap"><div className="pitch-section-heading pitch-reveal"><div><p className="pitch-kicker pitch-kicker--light"><i/>02 / THE PROOFLOOP</p><h2>One issue.<br/><em>Five clear stages.</em></h2></div><p className="pitch-section-deck">Each hand-off keeps the original evidence attached. Suggestions are visible, editable, and owned by people.</p></div>
          <div className="proof-rail"><div className="proof-track">{workflow.map((item, index) => <StoryStep item={item} index={index} key={item.number}/>)}</div><div className="proof-progress"><span><i/></span><b>01 / 05</b></div></div>
          <div className="loop-note pitch-reveal"><ShieldCheck size={17}/><span>AI prepares evidence and options. City staff own priority, routing, and resolution.</span><small>HUMAN OVERSIGHT AT EVERY CONSEQUENCE</small></div>
        </div>
      </section>

      <section className="pitch-fuse pitch-light pitch-section-pad" id="fuse" data-pitch-section>
        <div className="pitch-wrap fuse-layout"><div className="fuse-copy pitch-reveal"><p className="pitch-kicker"><i/>03 / MATCH REPORTS · GENERATED IMAGES</p><h2>Different voices.<br/><em>One real-world issue.</em></h2><p>The demo compares words, category and location. Time and image matching are planned. A match stays a suggestion: staff can link reports or keep them separate.</p><div className="fuse-rule"><GitBranch size={16}/><span><b>No silent merging.</b><small>Each resident and their evidence remain linked to the incident.</small></span></div><button className="pitch-text-link" onClick={launchDemo}>Try the report workflow <ArrowRight size={15}/></button></div>
          <div className="merge-flow" aria-label="Three separate resident reports proposed as one incident"><div className="merge-ticket"><span className="ticket-photo ticket-photo--road"/><b>“Large pothole”</b><small>UNIVERSITY ROAD · 9:42</small><i>AS</i></div><div className="merge-ticket"><span className="ticket-photo ticket-photo--road ticket-photo--b"/><b>“Road damaged”</b><small>NEAR THE CROSSING · 9:48</small><i>MK</i></div><div className="merge-ticket"><span className="ticket-photo ticket-photo--road ticket-photo--c"/><b>“Deep road hole”</b><small>COLLEGE GATE · 10:03</small><i>IV</i></div><div className="merge-converge"><span/><span/><span/><i><GitBranch size={17}/></i></div><div className="merge-incident"><div><span className="incident-check"><Check size={15}/></span><span><small>PROPOSED INCIDENT</small><b>Pothole · University Road</b></span></div><div className="merge-incident-foot"><span>3 resident reports</span><b>REVIEW MATCH <ArrowRight size={12}/></b></div></div></div>
        </div>
      </section>

      <section className="pitch-ai pitch-dark pitch-section-pad" id="intelligence" data-pitch-section>
        <div className="pitch-wrap"><div className="pitch-section-heading pitch-reveal"><div><p className="pitch-kicker pitch-kicker--light"><i/>04 / EXPLAINABLE PRIORITY</p><h2>Show the<br/><em>reason behind it.</em></h2></div><p className="pitch-section-deck">A transparent, normalized score can help staff compare incidents. Complaint volume alone is never the urgency signal.</p></div>
          <div className="priority-layout"><div className="priority-formula pitch-reveal"><span className="formula-label"><Sparkles size={15}/> PROTOTYPE WEIGHTS</span><div className="formula">P = .35S + .25N + .20R + .20H</div><p>Each feature is normalized from 0 to 1. These sample weights need review with city staff. Report counts can include proposed matches.</p><div className="factor-grid"><div><span className="factor-index">S</span><b>Severity</b><small>Potential harm</small></div><div><span className="factor-index">N</span><b>Report count</b><small>Submissions</small></div><div><span className="factor-index">R</span><b>Recurrence</b><small>Repeat reports</small></div><div><span className="factor-index">H</span><b>Public safety</b><small>Hazard cues</small></div></div><div className="confidence-note"><ShieldCheck size={16}/><span>Missing or uncertain data can be surfaced as uncertain, not silently treated as fact.</span></div></div>
            <div className="priority-visual pitch-reveal"><div className="priority-visual-head"><span>INCIDENT PRIORITY</span><span className="priority-concept"><i/>EXPLANATION VISIBLE</span></div><div className="priority-score"><strong>74</strong><span>/100<small>Illustrative score</small></span><div className="score-ring" aria-hidden="true"><i/></div></div><div className="priority-bars"><div><span><b>Severity</b><small>Deep road hazard</small></span><i><b style={{width:'90%'}}/></i><em>HIGH</em></div><div><span><b>Recurrence</b><small>Nearby reports</small></span><i><b style={{width:'83%'}}/></i><em>2 NEARBY</em></div><div><span><b>Report count</b><small>Three submissions</small></span><i><b style={{width:'30%'}}/></i><em>3 / 10</em></div><div><span><b>Public safety</b><small>Near crossing</small></span><i><b style={{width:'90%'}}/></i><em>HIGH</em></div></div><div className="priority-foot"><span><MapPin size={13}/> Mathura sample incident</span><span>STAFF REVIEW REQUIRED</span></div></div></div>
          <div className="ai-modules pitch-reveal"><span>BOUNDED AI TASKS</span><div><b>Intake</b><ArrowRight size={14}/><b>Match</b><ArrowRight size={14}/><b>Explain</b><ArrowRight size={14}/><b>Retrieve</b><ArrowRight size={14}/><b>Compare</b></div><small>Each task returns a suggestion with evidence. No model can close a case.</small></div>
        </div>
      </section>

      <section className="pitch-route pitch-light pitch-section-pad route-story" id="route" data-pitch-section>
        <div className="pitch-wrap"><div className="pitch-section-heading pitch-reveal"><div><p className="pitch-kicker"><i/>05 / ROUTE WITH CONTEXT</p><h2>Guidance with<br/><em>a source attached.</em></h2></div><p className="pitch-section-deck">Retrieve the approved department guideline, then show why a team or next step was suggested. No source means no confident recommendation.</p></div>
          <div className="route-canvas"><svg viewBox="0 0 1120 290" role="img" aria-label="A report moving through approved guidance to a suggested department and action"><path className="route-gridline" d="M0 65H1120M0 145H1120M0 225H1120"/><path className="route-gridline route-gridline--vertical" d="M150 0V290M370 0V290M595 0V290M820 0V290M1038 0V290"/><path className="route-route-base" d="M74 195C155 195 146 105 245 105S341 202 445 202 535 87 633 87s131 117 225 117 91-92 190-92"/><path className="proof-route-path" d="M74 195C155 195 146 105 245 105S341 202 445 202 535 87 633 87s131 117 225 117 91-92 190-92"/><g className="proof-route-marker" transform="translate(74 195)"><circle r="16"/><circle r="5"/></g><g className="route-stop route-stop--a" transform="translate(245 105)"><circle r="8"/><text y="-19">REPORT</text></g><g className="route-stop route-stop--b" transform="translate(445 202)"><circle r="8"/><text y="-19">GUIDELINE</text></g><g className="route-stop route-stop--c" transform="translate(633 87)"><circle r="8"/><text y="-19">TEAM</text></g><g className="route-stop route-stop--d" transform="translate(858 204)"><circle r="8"/><text y="-19">ACTION</text></g><g className="route-stop route-stop--e" transform="translate(1053 112)"><circle r="10"/><text y="-22">REVIEW</text></g></svg>
            <div className="route-cards"><article><span>INPUT</span><b>“Deep pothole near the crossing”</b><small>Resident report · location · photo</small></article><article><span>RETRIEVED SOURCE</span><b>Road hazard response guideline</b><small>Department rule · paragraph cited</small></article><article><span>SUGGESTED NEXT STEP</span><b>Roads &amp; Transport</b><small>Inspect and protect pedestrian access</small></article></div>
          </div><p className="route-caption"><span><i/>CONCEPT WORKFLOW</span><span>Approved rules stay under municipal control.</span></p>
        </div>
      </section>

      <section className="pitch-verify pitch-paper pitch-section-pad" id="verify" data-pitch-section>
        <div className="pitch-wrap verify-layout"><div className="verify-copy pitch-reveal"><p className="pitch-kicker"><i/>06 / REPAIR, THEN VERIFY</p><h2>“Resolved”<br/>needs <em>proof.</em></h2><p>Image comparison can flag a possible mismatch or no visible change. A human confirms the repair, or reopens the case.</p><ul><li><CheckCircle2 size={16}/>Before-and-after evidence stays together</li><li><CheckCircle2 size={16}/>Uncertain visual result is flagged, not hidden</li><li><CheckCircle2 size={16}/>Resident or administrator confirms close-out</li></ul><button className="pitch-text-link" onClick={launchDemo}>Review a sample case <ArrowRight size={15}/></button></div>
          <div className="proof-compare pitch-reveal"><div className="proof-compare-head"><span><ScanLine size={15}/> REPAIR EVIDENCE</span><span>AI-GENERATED EXAMPLE</span></div><div className="evidence-pair"><div className="evidence-frame evidence-before"><div className="road-scene" role="img" aria-label="Pothole before repair"/><label>BEFORE <small>Reported damage</small></label></div><div className="evidence-frame evidence-after proof-after"><div className="road-scene road-scene--fixed" role="img" aria-label="Fresh asphalt patch after repair"/><label>AFTER <small>Repair example</small></label></div><div className="evidence-divider"/></div><div className="review-row"><span className="review-icon"><Users size={15}/></span><span><b>Human confirmation</b><small>Compare the photos and decide whether to close.</small></span><span className="review-pending">PENDING</span></div></div>
        </div>
      </section>

      <section className="pitch-architecture pitch-dark pitch-section-pad" id="architecture" data-pitch-section>
        <div className="pitch-wrap"><div className="pitch-section-heading pitch-reveal"><div><p className="pitch-kicker pitch-kicker--light"><i/>07 / A PRACTICAL SYSTEM</p><h2>Built in layers.<br/><em>Private by design.</em></h2></div><p className="pitch-section-deck">Start with the evidence loop. Keep model keys and municipal data behind a secure API, with access limited by role.</p></div>
          <div className="architecture-flow pitch-reveal"><article><span className="architecture-icon"><Users size={18}/></span><small>01 / PEOPLE</small><h3>Resident &amp; admin</h3><ul><li>Submit evidence</li><li>Review suggestions</li><li>Confirm outcome</li></ul></article><span className="architecture-link"><i/></span><article><span className="architecture-icon"><Layers3 size={18}/></span><small>02 / PRODUCT</small><h3>Web client</h3><ul><li>Evidence intake</li><li>Map and timeline</li><li>Role-based workspace</li></ul></article><span className="architecture-link"><i/></span><article className="architecture-featured"><span className="architecture-icon"><Sparkles size={18}/></span><small>03 / CONTROLLED AI</small><h3>Secure API + AI</h3><ul><li>Validate access</li><li>Run bounded calls</li><li>Retrieve approved rules</li></ul></article><span className="architecture-link"><i/></span><article><span className="architecture-icon"><FileCheck2 size={18}/></span><small>04 / RECORDS</small><h3>Data + city services</h3><ul><li>Report database</li><li>Photo storage</li><li>SOP and asset data</li></ul></article></div>
          <div className="architecture-note pitch-reveal"><ShieldCheck size={17}/><span><b>Keep private keys on the server.</b> The pitch describes a secure future architecture; the current demo keeps sample reports in this browser.</span></div>
        </div>
      </section>

      <section className="pitch-complexity pitch-light pitch-section-pad" id="complexity" data-pitch-section>
        <div className="pitch-wrap"><div className="pitch-section-heading pitch-reveal"><div><p className="pitch-kicker"><i/>08 / ENGINEERING DEPTH</p><h2>Complex enough<br/>to <em>matter.</em></h2></div><p className="pitch-section-deck">The hard part is not adding a model call. It is making matching, ranking, privacy, and human review scale together.</p></div>
          <div className="complexity-grid"><article className="complexity-card pitch-reveal"><span>01 / CANDIDATE SEARCH</span><h3>Nearby duplicates</h3><code>avg O(1) + O(kd)</code><p>Grid lookup narrows candidates; compare the k nearby items across d feature dimensions.</p></article><article className="complexity-card pitch-reveal"><span>02 / PRIORITY QUEUE</span><h3>Rank top incidents</h3><code>O(n log m)</code><p>Rank n reports while keeping a heap of the top m highest-scoring cases.</p></article><article className="complexity-card pitch-reveal"><span>03 / NETWORK SIGNALS</span><h3>Pattern analysis</h3><code>≈ O(L(Vd² + Ed))</code><p>Graph cost depends on nodes V, edges E, features d, and model layers L.</p></article></div>
          <div className="complexity-foot pitch-reveal"><span><Timer size={15}/>ROUTE PLANNING</span><p>General route planning is NP-hard. A future dispatch pilot could use a time-bounded heuristic, with staff reviewing final routes.</p><span>MEASURE FIRST. SCALE SECOND.</span></div>
        </div>
      </section>

      <section className="pitch-pilot pitch-paper pitch-section-pad" id="pilot" data-pitch-section>
        <div className="pitch-wrap"><div className="pitch-section-heading pitch-reveal"><div><p className="pitch-kicker"><i/>09 / PROVE THE LOOP BEFORE SCALE</p><h2>Start small.<br/><em>Measure what changes.</em></h2></div><p className="pitch-section-deck">A Mathura demo should prove that the workflow helps residents and staff before we add citywide complexity.</p></div>
          <div className="phase-line"><i/></div><div className="phase-grid"><article className="phase-card"><span>PHASE 01 · WORKING DEMO</span><b>Curated sample</b><p>Real map tiles, location capture, explainable score, human-approved duplicate grouping.</p><small>PROVE THE CORE LOOP</small></article><article className="phase-card"><span>PHASE 02 · SHARED WORKFLOW</span><b>People and records</b><p>Sign-in, department roles, shared reports, protected photo storage, status history.</p><small>CONNECT THE CITY TEAM</small></article><article className="phase-card"><span>PHASE 03 · AI PILOT</span><b>Evidence-led models</b><p>Labelled duplicate examples, guideline retrieval, before-and-after review.</p><small>TEST WITH A PARTNER</small></article><article className="phase-card"><span>PHASE 04 · CITY-SCALE EVALUATION</span><b>Long-term reliability</b><p>Fairness, repeat incidents, dispatch planning, uptime, and operating cost.</p><small>EXPAND ONLY WITH EVIDENCE</small></article></div>
          <div className="measure-panel pitch-reveal"><span className="measure-title">WHAT WE WOULD MEASURE</span><div className="measure-items"><span>Match precision &amp; recall</span><span>Time to assignment</span><span>Admin override rate</span><span>Verified closure rate</span><span>Reopened and repeat cases</span><span>Resident update visibility</span><span>Service gaps across neighborhoods</span></div></div>
        </div>
      </section>

      <section className="pitch-safety pitch-dark pitch-section-pad" id="safety" data-pitch-section>
        <div className="pitch-wrap safety-layout"><div className="pitch-reveal"><p className="pitch-kicker pitch-kicker--light"><i/>10 / TRUST IS A PRODUCT FEATURE</p><h2>People stay<br/>in <em>control.</em></h2><p className="safety-lede">CivicPulse is designed to support civic teams and residents, never replace their judgment.</p></div><div className="safety-list">{[['Consent first','Ask before using location or photos.'],['Less data, limited access','Restrict retention and private data by role.'],['Explain the suggestion','Keep sources beside recommendations.'],['A real final decision','Human review for priority, route, and closure.'],['A right to disagree','Residents can dispute a match or a repair close-out.']].map(([title,body],index)=><article className="safety-item pitch-reveal" key={title}><span>0{index+1}</span><div><b>{title}</b><small>{body}</small></div><ShieldCheck size={15}/></article>)}</div></div>
      </section>

      <section className="pitch-demo-cta pitch-light pitch-section-pad" id="demo" data-pitch-section>
        <div className="pitch-wrap demo-cta-inner pitch-reveal"><div><p className="pitch-kicker"><i/>THE PROTOTYPE TODAY</p><h2>See the current<br/><em>ProofLoop demo.</em></h2><p>Explore sample reports, the Mathura map, rule-based triage preview, admin review, and manual repair close-out. The future AI pipeline is a pitch direction, not a connected service.</p></div><div className="demo-cta-card"><span className="demo-cta-mark"><Mark/></span><span className="demo-cta-status"><i/>FRONT-END PROTOTYPE</span><b>From resident report to human-reviewed close-out.</b><button className="pitch-button pitch-button--dark pitch-magnetic" onClick={launchDemo}>Enter CivicPulse <ArrowUpRight size={15}/></button><small>Sample data stays in this browser.</small></div></div>
      </section>
    </main>

    <footer className="pitch-footer"><div className="pitch-wrap"><a className="pitch-logo" href="#pitch-top"><Mark/><span>CivicPulse<small>PROOFLOOP</small></span></a><p>Evidence in. Repair with proof. People in control.</p><span>SMART CITIES &amp; AI IDEATHON 2026 <i>·</i> D-KODE <i>·</i> GLA UNIVERSITY</span><a className="footer-top" href="#pitch-top" aria-label="Back to top"><ArrowDown size={15}/></a></div></footer>
  </div>;
}
const labels=['Home','The problem','ProofLoop','Matching','Priority','Routing','Verification','Architecture','Engineering','Pilot','Trust','Demo']
function Notch({demo}){
  const ref=useRef(null)
  const [open,toggle]=useState(false)
  const [current,set]=useState(0)
  const [sections,list]=useState([])
  useEffect(()=>{
    const nodes=[...document.querySelectorAll('#pitch main section[id]')]

    const scene=document.querySelector('.dive')
    const hero=scene.querySelector('.front')
    const problem=document.getElementById('problem-content')
    list(nodes.map(n=>n===problem?"problem":n.id))
    const panel=hero.querySelector('.introPanel')
    const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
    let frame=0, last=0, shown=0, active=-1, travel,h,width,limit,starts,previous=-1
    const art=hero.querySelector('.orbitArt')
    const outer=art.firstElementChild
    function measure(){
      h=hero.offsetHeight
      width=scene.clientWidth
      travel=Math.max(0,scene.offsetHeight-h)
      limit=Math.max(1,document.documentElement.scrollHeight-innerHeight)
      starts=nodes.map((node,i)=>i===1?travel:node.getBoundingClientRect().top+scrollY)
      previous=-1
      shown=Math.min(1,Math.max(0,scrollY/(travel||1)))
      update()
    }
    function update(){
      if(!frame) frame=requestAnimationFrame(draw)
    }
    function draw(time){
      frame=0
      const y=Math.max(0,scrollY)
      const target=travel?Math.min(1,y/travel):0
      const dt=Math.min(24,time-last||16)
      last=time
      shown+=(target-shown)*(1-Math.exp(-dt/65))
      if(Math.abs(target-shown)<.0005 || y>travel+50 || !y) shown=target
      else update()
      const p=shown
      if(previous!==p){
        const slide=ease(p/.4),zoom=ease((p-.12)/.88),reveal=ease((p-.49)/.51)
        const narrow=width<=760
        if(travel){
          if(previous<.4 || p<.4) panel.style.transform=(narrow?'translateY(':'translateX(')+(-100*slide)+'%)'
          outer.style.visibility=zoom>.91?'hidden':''
          art.style.transform=(narrow?'translateY(':'translateX(')+((narrow?32:25)*(1-slide))+'%) scale('+(.5+.53*slide+3.2*zoom*zoom)+') rotate('+(-98*zoom)+'deg)'
        }else{panel.style.transform='';art.style.transform=''}
        if(panel.inert!==(p>.38)) panel.inert=p>.38
        problem.inert=travel>0 && p<.78
        problem.style.clipPath=travel && p<1?'circle('+Math.hypot(width,h)*.51*reveal+'px at 50% '+h/2+'px)':''
        problem.style.visibility=travel && !reveal?'hidden':''
        hero.style.visibility=p===1?'hidden':''
        previous=p
      }
      if(travel && p>.49 && y<travel) problem.style.transform='translate3d(0,'+(y-travel)+'px,0)'
      else if(problem.style.transform) problem.style.transform=''
      const progress=Math.min(1,y/limit)
      ref.current.toggleAttribute('data-wide',y>35)
      ref.current.lastElementChild.style.transform='scaleX('+progress+')'
      const next=travel && p<.8?0:progress>=.998?nodes.length-1:Math.max(0,starts.findLastIndex(top=>top<=y+innerHeight*.32))
      if(next!==active){active=next;set(next)}
    }
    function outside(e){if(!ref.current.contains(e.target))toggle(false)}
    measure()
    const observer=new ResizeObserver(measure)
    observer.observe(scene.parentElement)
    addEventListener('scroll',update,{passive:true})
    addEventListener('resize',measure)
    document.addEventListener('pointerdown',outside)
    return ()=>{observer.disconnect();cancelAnimationFrame(frame);removeEventListener('scroll',update);removeEventListener('resize',measure);document.removeEventListener('pointerdown',outside)}
  },[])
  return <nav ref={ref} aria-label="Pitch navigation" className={'notch '+(open?'expanded':'')} onKeyDown={e=>{if(e.key==='Escape'){toggle(false);ref.current.firstChild.focus()}}} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))toggle(false)}}>
    <button aria-expanded={open} onClick={()=>toggle(!open)}>{open?'Close':'Menu'}<span>{String(current+1).padStart(2,'0')} / {labels[current]}</span>{open?<X size={17}/>:<Menu size={17}/>}</button>
    {open&&<div data-lenis-prevent="">{sections.map((id,i)=><a key={id} href={'#'+id} aria-current={current===i?'location':undefined} onClick={()=>toggle(false)}>{labels[i]}</a>)}<button onClick={demo}>Open demo ↗</button></div>}
    <i className="reading-line" aria-hidden="true"/>
  </nav>
}

function Orbit(){
  const root=useRef(null)
  useEffect(()=>{
    for(const canvas of root.current.children){
      if(canvas.dataset.ready) continue
      const inner=canvas.hasAttribute('data-inner')
      const size=canvas.width=canvas.height=inner?1280:Math.min(2304,Math.max(1280,Math.ceil(innerWidth*1.35)))
      const ctx=canvas.getContext('2d')
      ctx.translate(size/2,size/2)
      const scale=size/(inner?192:896)
      ctx.scale(scale,scale)
      ctx.textAlign='center'
      for(let i=0;i<25;i++){
        const radius=20+18*i
        if((radius<90)!==inner)continue
        ctx.save()
        ctx.rotate(i*.32+.95*Math.sin(i*.56))
        ctx.beginPath()
        ctx.arc(0,0,radius,0,Math.PI*2)
        ctx.strokeStyle='#ffffff45'
        ctx.lineWidth=.65
        ctx.setLineDash([.85,5])
        ctx.stroke()
        const font=Math.min(12,6.5+i*.42)
        ctx.font=font+'px monospace'
        ctx.fillStyle='#f1eee7'
        const phrase=['CIVICPULSE  /  ','PROOFLOOP  +  ','REPORT · REPAIR · VERIFY  /  '][i%3]
        const step=font*.64/radius
        for(let j=0;j*step<3.8+1.55*Math.sin(i*.75);j++){
          ctx.fillText(phrase[j%phrase.length],0,-radius)
          ctx.rotate(step)
        }
        ctx.restore()
      }
      canvas.dataset.ready='true'
    }
  },[])
  return <div ref={root} className="orbitArt" aria-hidden="true"><canvas/><canvas data-inner="true"/></div>
}

