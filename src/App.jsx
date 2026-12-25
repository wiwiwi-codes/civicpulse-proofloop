import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import PitchPage from './PitchPage.jsx';
import {
  Activity, ArrowDownRight, ArrowRight, Bell, Camera, Check, CheckCircle2,
  ChevronDown, ChevronLeft, ChevronRight, CircleHelp, Clock3, FileText,
  Filter, MapPin, Menu, MessageSquareText, MoreHorizontal, Navigation,
  Link2, Plus, Search, Send, ShieldCheck, Sparkles, Target, TrendingUp, Upload,
  Users, X, Zap,
} from 'lucide-react';

const seedReports = [
  { id: 'CP-24081', title: 'Pothole on University Road', category: 'Roads', place: 'Near GLA University, Mathura', status: 'Submitted', priority: 'High', priorityScore: 74, affectedCitizens: 3, priorityBreakdown: [{ key: 'severity', label: 'Severity', value: 0.9, weight: 0.35, reason: 'Potential safety risk' }, { key: 'affected', label: 'Report count', value: 0.3, weight: 0.25, reason: '3 sample report submissions' }, { key: 'recurrence', label: 'Recurrence', value: 0.83, weight: 0.2, reason: '2 nearby reports' }, { key: 'safety', label: 'Public safety', value: 0.9, weight: 0.2, reason: 'Near campus entrance' }], possibleDuplicateIds: ['CP-24076', 'CP-24075'], date: 'Today, 9:42 AM', owner: 'Aarav Sharma', initials: 'AS', color: '#C7CBB8', lat: 27.5018, lng: 77.6812, locationSource: 'demo', description: 'A deep pothole is making it difficult for two-wheelers to pass safely.', department: 'Roads & Transport', updates: 1 },
  { id: 'CP-24076', title: 'Deep hole by the college gate', category: 'Roads', place: 'University Road crossing, Mathura', status: 'Submitted', priority: 'High', priorityScore: 68, date: 'Today, 9:48 AM', owner: 'Meera Kapoor', initials: 'MK', color: '#6B7F67', lat: 27.5021, lng: 77.6815, locationSource: 'demo', description: 'There is a deep road hole near the main campus gate. Bikes are swerving around it.', department: 'Roads & Transport', updates: 1 },
  { id: 'CP-24075', title: 'Road surface broken near main gate', category: 'Roads', place: 'GLA University main gate, Mathura', status: 'Submitted', priority: 'Medium', priorityScore: 57, date: 'Today, 10:03 AM', owner: 'Ishaan Verma', initials: 'IV', color: '#3E5A3F', lat: 27.5014, lng: 77.6810, locationSource: 'demo', description: 'A broken patch in the road by the gate is difficult for pedestrians and two-wheelers.', department: 'Roads & Transport', updates: 1 },
  { id: 'CP-24080', title: 'Overflowing bins at market', category: 'Sanitation', place: 'City Centre Market, Mathura', status: 'Submitted', priority: 'Medium', date: 'Today, 8:18 AM', owner: 'Meera Kapoor', initials: 'MK', color: '#6B7F67', lat: 27.4995, lng: 77.6734, locationSource: 'demo', description: 'The public bins have been full since yesterday evening.', department: 'Sanitation', updates: 1 },
  { id: 'CP-24079', title: 'Streetlight not working', category: 'Streetlights', place: 'Radhapuram crossing, Mathura', status: 'Verified', priority: 'Low', date: 'Yesterday, 6:30 PM', owner: 'Ishaan Verma', initials: 'IV', color: '#3E5A3F', lat: 27.5062, lng: 77.6638, locationSource: 'demo', description: 'The light at the crossing has been out for three nights.', department: 'Electrical', updates: 2 },
  { id: 'CP-24078', title: 'Water leaking near the park', category: 'Water', place: 'Shanti Nagar Park, Mathura', status: 'Resolved', sampleResolutionHours: 18, priority: 'Medium', date: 'Yesterday, 2:12 PM', owner: 'Riya Singh', initials: 'RS', color: '#C7CBB8', lat: 27.4884, lng: 77.6821, locationSource: 'demo', description: 'A small pipe leak is creating a puddle beside the park entrance.', department: 'Water Works', updates: 5 },
  { id: 'CP-24077', title: 'Drain cover is displaced', category: 'Sanitation', place: 'Krishna Nagar, Mathura', status: 'Submitted', priority: 'High', date: 'Nov 20, 11:05 AM', owner: 'Kabir Joshi', initials: 'KJ', color: '#6B7F67', lat: 27.4934, lng: 77.6662, locationSource: 'demo', description: 'The open drain is a hazard for pedestrians after dark.', department: 'Sanitation', updates: 1 },
];

const MATHURA_CENTER = [27.4924, 77.6737];
const hasMapCoordinates = (report) => report?.lat != null && report?.lng != null && Number.isFinite(Number(report.lat)) && Number.isFinite(Number(report.lng));

const navItems = [
  { id: 'overview', label: 'Overview', icon: Activity },
  { id: 'report', label: 'Report an issue', icon: Plus },
  { id: 'complaints', label: 'Community reports', icon: FileText },
  { id: 'map', label: 'City map', icon: MapPin },
  { id: 'admin', label: 'Admin dashboard', icon: ShieldCheck },
];

const statusSteps = ['Submitted', 'Verified', 'Assigned', 'In progress', 'Resolved'];
const statusClass = (s) => s.toLowerCase().replaceAll(' ', '-');
const isOpenReport = (report) => report.status !== 'Resolved';
const getAffectedCount = (report, reports = []) => report.incidentId
  ? Math.max(1, reports.filter((item) => item.incidentId === report.incidentId).length)
  : Math.max(1, Number(report.affectedCitizens) || 1);
function scoreIncidentGroup(members) {
  const valueFor = (report, key, fallback) => Number(report.priorityBreakdown?.find((item) => item.key === key)?.value) || fallback;
  const severity = Math.max(...members.map((report) => valueFor(report, 'severity', report.priority === 'High' ? 0.82 : report.priority === 'Medium' ? 0.6 : 0.35)));
  const safety = Math.max(...members.map((report) => valueFor(report, 'safety', /school|college|university|hospital|crossing|market|injur|danger|unsafe|drain|wire/i.test(`${report.title} ${report.description} ${report.place}`) ? 0.9 : 0.3)));
  const affected = Math.min(1, members.length / 10);
  const recurrence = Math.min(1, 0.15 + Math.max(0, members.length - 1) * 0.34);
  const factors = [
    { key: 'severity', label: 'Severity', value: severity, weight: 0.35, reason: 'Highest severity among linked reports' },
    { key: 'affected', label: 'Report count', value: affected, weight: 0.25, reason: `${members.length} linked report submissions` },
    { key: 'recurrence', label: 'Recurrence', value: recurrence, weight: 0.2, reason: `${Math.max(0, members.length - 1)} additional report${members.length === 2 ? '' : 's'} in this incident` },
    { key: 'safety', label: 'Public safety', value: safety, weight: 0.2, reason: safety >= 0.75 ? 'Public location or hazard cue' : 'No strong safety cue in sample data' },
  ];
  const priorityScore = Math.round(factors.reduce((sum, factor) => sum + factor.value * factor.weight, 0) * 100);
  return { priorityScore, priority: priorityScore >= 70 ? 'High' : priorityScore >= 48 ? 'Medium' : 'Low', priorityBreakdown: factors, affectedCitizens: members.length };
}

function BrandMark() {
  return <div className="brand-mark"><span /><span /><span /><span /></div>;
}

function IconButton({ icon: Icon, label, onClick, className = '' }) {
  return <button className={`icon-button ${className}`} aria-label={label} title={label} onClick={onClick}><Icon size={18} strokeWidth={1.8} /></button>;
}

function StatusBadge({ status }) {
  const Icon = status === 'Resolved' ? CheckCircle2 : status === 'In progress' ? Activity : Clock3;
  return <span className={`status-badge ${statusClass(status)}`}><Icon size={13} />{status}</span>;
}

function Priority({ value }) {
  return <span className={`priority priority-${value.toLowerCase()}`}><i />{value}</span>;
}

function Avatar({ initials, color, size = 'normal' }) {
  return <span className={`avatar avatar-${size}`} style={{ '--avatar-color': color }}>{initials}</span>;
}

const MapArtwork=memo(function MapArtwork({ reports, selectedId, onSelect, large = false }) {
  const mapElement = useRef(null);
  const mapInstance = useRef(null);

  useEffect(() => {
    if (!mapElement.current || mapInstance.current) return undefined;
    const map = L.map(mapElement.current, { scrollWheelZoom: false, zoomControl: large }).setView(MATHURA_CENTER, 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors',
    }).addTo(map);
    mapInstance.current = map;
    const frame = window.requestAnimationFrame(() => map.invalidateSize());
    return () => {
      window.cancelAnimationFrame(frame);
      map.remove();
      mapInstance.current = null;
    };
  }, [large]);

  useEffect(() => {
    const map = mapInstance.current;
    if (!map) return undefined;
    const located = reports.filter(hasMapCoordinates);
    const markers = L.featureGroup();
    located.forEach((report) => {
      const marker = L.circleMarker([Number(report.lat), Number(report.lng)], {
        radius: selectedId === report.id ? 10 : 7,
        color: '#F5F4EA',
        weight: 2,
        fillColor: report.status === 'Resolved' ? '#C7CBB8' : report.priority === 'High' ? '#8A9C62' : '#3E5A3F',
        fillOpacity: 0.95,
      });
      const label = document.createElement('div');
      const title = document.createElement('strong');
      const detail = document.createElement('span');
      title.textContent = report.title;
      detail.textContent = `${report.category} · ${report.status}`;
      label.append(title, detail);
      marker.bindTooltip(label, { direction: 'top', offset: [0, -8] });
      marker.on('click', () => onSelect?.(report));
      marker.addTo(markers);
    });
    markers.addTo(map);
    const selectedReport = located.find((report) => report.id === selectedId);
    if (selectedReport) map.flyTo([Number(selectedReport.lat), Number(selectedReport.lng)], Math.max(map.getZoom(), 15), { duration: 0.35 });
    else if (located.length) map.fitBounds(markers.getBounds(), { padding: [22, 22], maxZoom: large ? 14 : 15, animate: false });
    else map.setView(MATHURA_CENTER, 13);
    return () => map.removeLayer(markers);
  }, [reports, selectedId, onSelect, large]);

  return <div className={`map-art real-map ${large ? 'map-art-large' : ''}`} ref={mapElement} role="application" aria-label="Interactive OpenStreetMap with civic report locations">
    <div className="map-credit"><MapPin size={12} /> Mathura · sample pins are approximate</div>
  </div>;
},(a,b)=>a.selectedId===b.selectedId && a.large===b.large && a.onSelect===b.onSelect && a.reports.length===b.reports.length && a.reports.every((r,i)=>b.reports[i]===r))

function compressImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read this image.'));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error('This image format could not be previewed.'));
      image.onload = () => {
        const scale = Math.min(1, 1000 / Math.max(image.width, image.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.72));
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function getSuggestedCategory(text) {
  if (/light|lamp|electric|streetlight/i.test(text)) return 'Streetlights';
  if (/water|leak|pipe|flood/i.test(text)) return 'Water';
  if (/garbage|bin|drain|waste|sewage/i.test(text)) return 'Sanitation';
  if (/pothole|road|pavement|footpath|sidewalk|traffic/i.test(text)) return 'Roads';
  if (/park|bench|playground/i.test(text)) return 'Public spaces';
  return 'Other';
}

function getDepartment(category) {
  return ({ Roads: 'Roads & Transport', Sanitation: 'Sanitation', Water: 'Water Works', Streetlights: 'Electrical', 'Public spaces': 'Public Works', Other: 'Municipal Helpdesk' })[category] || 'Municipal Helpdesk';
}

function textSimilarity(a, b) {
  const wordsA = new Set((a || '').toLowerCase().match(/[a-z0-9]+/g) || []);
  const wordsB = new Set((b || '').toLowerCase().match(/[a-z0-9]+/g) || []);
  if (!wordsA.size || !wordsB.size) return 0;
  const overlap = [...wordsA].filter((word) => wordsB.has(word)).length;
  return overlap / new Set([...wordsA, ...wordsB]).size;
}

function ReportModal({ onClose, onSubmit, reports }) {
  const [form, setForm] = useState({ title: '', category: '', description: '', place: '', lat: null, lng: null, locationSource: 'manual' });
  const [photo, setPhoto] = useState(null);
  const [locating, setLocating] = useState(false);
  
  const [analysis, setAnalysis] = useState(null);
  const [photoError, setPhotoError] = useState('');
  const [locationNotice, setLocationNotice] = useState('');
  const fileRef = useRef(null);
  const modalRef = useRef(null);
  const analysisRef = useRef(null);
  useEffect(() => {
    const gsap = window.gsap;
    if (!gsap || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !modalRef.current) return undefined;
    const tween = gsap.fromTo(modalRef.current, { autoAlpha: 0, y: 18, scale: 0.99 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.48, ease: 'power3.out' });
    return () => tween.kill();
  }, []);
  useEffect(() => {
    const gsap = window.gsap;
    if (!analysis || !gsap || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !analysisRef.current) return undefined;
    const tween = gsap.fromTo(analysisRef.current, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.38, ease: 'power3.out' });
    return () => tween.kill();
  }, [analysis]);
  const patch = (key, value) => setForm((old) => ({ ...old, [key]: value }));
  const setManualPlace = (value) => { setLocationNotice(''); setForm((old) => ({ ...old, place: value, lat: null, lng: null, locationSource: 'manual' })); };
  const attachPhoto = async (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) { setPhotoError('Choose an image file.'); return; }
    setPhotoError('');
    try { setPhoto({ name: file.name, data: await compressImage(file) }); }
    catch (error) { setPhotoError(error.message); }
  };
  const analyze = () => {
      const text = `${form.title} ${form.description}`;
      const category = form.category || getSuggestedCategory(text);
      const matches = reports.map((report) => ({ report, score: textSimilarity(`${text} ${form.place}`, `${report.title} ${report.description} ${report.category} ${report.place}`) }))
        .filter(({ report, score }) => (report.category === category && score >= 0.12) || (hasMapCoordinates(form) && hasMapCoordinates(report) && Math.hypot((Number(report.lat) - Number(form.lat)) * 111, (Number(report.lng) - Number(form.lng)) * 85) < 0.35))
        .sort((a, b) => b.score - a.score).slice(0, 2).map(({ report }) => report);
      const joinedText = `${text} ${form.category} ${form.place}`;
      const severity = /injur|fire|collapse|open drain|danger|unsafe|deep|flood|live wire/i.test(joinedText) ? 0.96 : /broken|leak|blocked|dark|overflow|pothole/i.test(joinedText) ? 0.68 : 0.38;
      const affectedCitizens = 1 + matches.length;
      const affected = Math.min(1, affectedCitizens / 10);
      const recurrence = Math.min(1, 0.15 + matches.length * 0.34);
      const safety = /school|college|university|campus|hospital|clinic|crossing|market|bus stop|injur|fire|danger|unsafe|open drain|live wire/i.test(joinedText) ? 0.9 : hasMapCoordinates(form) ? 0.55 : 0.3;
      // Prototype weights only: municipal staff must calibrate them against policy and outcomes.
      const weights = { severity: 0.35, affected: 0.25, recurrence: 0.2, safety: 0.2 };
      const breakdown = [
        { key: 'severity', label: 'Severity', value: severity, weight: weights.severity, reason: severity > 0.8 ? 'High-risk language in report' : 'Description-based estimate' },
        { key: 'affected', label: 'Report count', value: affected, weight: weights.affected, reason: `${affectedCitizens} report${affectedCitizens === 1 ? '' : 's'} in this candidate group` },
        { key: 'recurrence', label: 'Recurrence', value: recurrence, weight: weights.recurrence, reason: `${matches.length} nearby candidate${matches.length === 1 ? '' : 's'}` },
        { key: 'safety', label: 'Public safety', value: safety, weight: weights.safety, reason: safety > 0.75 ? 'Sensitive public location or hazard cue' : 'No high-risk location cue found' },
      ];
      const score = Math.round(breakdown.reduce((sum, item) => sum + item.value * item.weight, 0) * 100);
      const priority = score >= 70 ? 'High' : score >= 48 ? 'Medium' : 'Low';
      const department = getDepartment(category);
      const severityLabel = severity > 0.85 ? 'Critical' : severity > 0.65 ? 'High' : severity > 0.4 ? 'Moderate' : 'Low';
      const damageCue = /pothole|crater|road|surface/i.test(joinedText) ? 'Possible road-surface damage' : /leak|pipe|flood|water/i.test(joinedText) ? 'Possible leak or water accumulation' : /light|dark|wire/i.test(joinedText) ? 'Possible lighting or electrical fault' : /bin|waste|drain|overflow/i.test(joinedText) ? 'Possible waste or drainage issue' : 'Visible damage needs human review';
      const vision = { category, severityLabel, damageCue, department, reason: `Prototype estimate from the report text${photo ? ' only' : ''}; a connected vision model must verify visible damage.` };
      const result = { category, priority, score, matches, breakdown, affectedCitizens, vision, department, action: category === 'Water' ? 'Inspect the source and contain any active leak.' : category === 'Sanitation' ? 'Check for nearby reports and assign a sanitation crew.' : category === 'Streetlights' ? 'Verify the pole location and route to electrical maintenance.' : category === 'Roads' ? 'Assess the road hazard and protect pedestrians until repair.' : 'Confirm the location and assign the responsible public works team.' };
      setAnalysis(result);
      if (!form.category) patch('category', category);
      return result;
  };
  const getLocation = () => {
    if (!('geolocation' in navigator)) { setLocationNotice('Location is unavailable in this browser. Enter a landmark manually.'); return; }
    setLocating(true);
    setLocationNotice('');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => { setForm((old) => ({ ...old, place: `${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)} · Current location`, lat: coords.latitude, lng: coords.longitude, locationSource: 'gps' })); setAnalysis(null); setLocationNotice(''); setLocating(false); },
      () => { setLocating(false); setLocationNotice('Location access was not granted. Enter a landmark manually.'); }, { timeout: 8000, enableHighAccuracy: true },
    );
  };
  const submit = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.place.trim()) return;

    const result = analyze();
    onSubmit({ ...form, category: result.category, photoData: photo?.data || null, photoName: photo?.name || '', priority: result.priority, priorityScore: result.score, priorityBreakdown: result.breakdown || [], affectedCitizens: result.affectedCitizens || 1, visionResult: result.vision || null, suggestedDepartment: result.department || getDepartment(result.category), suggestedAction: result.action, possibleDuplicateIds: result.matches.map((report) => report.id), status: 'Submitted' });
  };
  return <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
    <section className="report-modal" ref={modalRef} role="dialog" aria-modal="true" aria-labelledby="report-title">
      <div className="modal-head"><div><span className="eyebrow">CITIZEN REPORT</span><h2 id="report-title">Report a local issue</h2><p>Describe the problem or try a sample report.</p><button type="button" className="sample-fill" onClick={()=>{setAnalysis(null);setLocationNotice('');setForm({title:'Deep pothole at the university gate',category:'Roads',description:'Bikes are swerving near the campus crossing.',place:'University Road, Mathura',lat:27.5018,lng:77.6812,locationSource:'demo'})}}>Use sample pothole ↗</button></div><IconButton icon={X} label="Close" onClick={onClose} /></div>
      <form onSubmit={submit} className="report-form">
        <label className="field-label">What is the issue?<input value={form.title} onChange={(e) => { patch('title', e.target.value); setAnalysis(null); }} placeholder="e.g. Deep pothole near the market crossing" required /></label>
        <div className="field-row"><label className="field-label">Issue type<select value={form.category} onChange={(e) => { patch('category', e.target.value); setAnalysis(null); }}><option value="">Auto-detect from description</option>{['Roads', 'Sanitation', 'Water', 'Streetlights', 'Public spaces', 'Other'].map((x) => <option key={x}>{x}</option>)}</select></label><label className="field-label">Location<div className="input-with-action"><input value={form.place} onChange={(e) => { setManualPlace(e.target.value); setAnalysis(null); }} placeholder="Area, landmark, or address" required /><button type="button" onClick={getLocation} title="Use current location" aria-label="Use current location"><Navigation size={16} className={locating ? 'spin' : ''} /></button></div></label></div>
        {locationNotice && <p className="inline-error">{locationNotice}</p>}
        <label className="field-label">What did you notice? <span className="optional">Optional</span><textarea value={form.description} onChange={(e) => { patch('description', e.target.value); setAnalysis(null); }} placeholder="Describe the issue and how it affects the area" rows="3" /></label>
        <div className="upload-row"><input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => attachPhoto(e.target.files?.[0])} />{photo ? <div className="photo-preview"><img src={photo.data} alt="Issue evidence preview"/><span>{photo.name}</span><button type="button" onClick={() => setPhoto(null)} aria-label="Remove photo"><X size={14}/></button></div> : <button className="upload-box" type="button" onClick={() => fileRef.current?.click()}><span className="upload-icon"><Camera size={18}/></span><span><b>Add issue photo</b><small>Images are reduced for this local demo</small></span><Upload size={17} className="upload-end"/></button>}</div>
        {photoError && <p className="inline-error">{photoError}</p>}
        <div className="ai-note proofloop-note"><span className="ai-note-icon"><Sparkles size={16}/></span><div><b>AI Civic Vision · prototype preview</b><p>Preview issue type, damage cues, severity, nearby matches, and a suggested team. Gemini is not connected in this local prototype.</p></div><button type="button" className="text-button" onClick={analyze}>Preview <ArrowRight size={14}/></button></div>
        {analysis && <div className="analysis-card" ref={analysisRef}>
          <div className="analysis-top"><span><b>{analysis.priority} priority</b> · {analysis.score}/100</span><span>{analysis.category}</span></div>
          <div className="vision-result"><div><span className="eyebrow">SIMULATED VISION RESULT</span><b>{analysis.vision?.damageCue || 'Damage cue pending'}</b><p>{analysis.vision?.reason || 'Connect a vision model for photo-based reasoning.'}</p></div><dl><div><dt>Severity</dt><dd>{analysis.vision?.severityLabel || 'Review'}</dd></div><div><dt>Department</dt><dd>{analysis.department}</dd></div></dl></div>
          <div className="analysis-meter"><i style={{ width: `${analysis.score}%` }}/></div>
          <div className="analysis-model-head"><b>Explainable score</b><span>Illustrative demo weights</span></div>
          <div className="analysis-breakdown">{analysis.breakdown?.map((item) => <div key={item.key}><span><b>{item.label}</b><small>{item.reason} · weight {Math.round(item.weight * 100)}%</small></span><i><b style={{ width: `${item.value * 100}%` }}/></i><em>{Math.round(item.value * 100)}</em></div>)}</div>
          <p><b>Suggested team:</b> {analysis.department}</p><p><b>Suggested next step:</b> {analysis.action}</p>
          <div className="candidate-matches"><b>Possible duplicates · category, wording, and location cues</b>{analysis.matches.length ? analysis.matches.map((report) => <span key={report.id}>{report.id} · {report.title}</span>) : <span>No likely duplicate in this demo dataset.</span>}<small>Photo similarity needs a connected vision service.</small></div>
          <small>Prototype estimates only. Vision cues come from the report text, not true photo understanding; Gemini is not connected. Duplicate suggestions are not grouped until an administrator reviews them.</small>
        </div>}
        <div className="modal-actions"><span><ShieldCheck size={15}/> Location is added only when you choose it</span><button className="button button-primary" type="submit">Submit report <ArrowRight size={16}/></button></div>
      </form>
    </section>
  </div>;
}

function DetailModal({ report, reports, onClose, onStatus, onClosure, onDuplicateReview, onCitizenReview }) {
  const [afterPhoto, setAfterPhoto] = useState(report.resolutionPhotoData ? { data: report.resolutionPhotoData, name: report.resolutionPhotoName || 'Repair evidence' } : null);
  const [photoError, setPhotoError] = useState('');
  const [reviewReady, setReviewReady] = useState(false);
  const [citizenFeedback, setCitizenFeedback] = useState(report.citizenFeedback || '');
  const afterInput = useRef(null);
  const modalRef = useRef(null);
  useEffect(() => {
    const gsap = window.gsap;
    if (!gsap || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !modalRef.current) return undefined;
    const context = gsap.context(() => {
      gsap.fromTo('.detail-modal', { autoAlpha: 0, y: 20, scale: 0.99 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.5, ease: 'power3.out' });
      gsap.fromTo('.timeline-step', { autoAlpha: 0, x: 8 }, { autoAlpha: 1, x: 0, duration: 0.34, stagger: 0.055, delay: 0.12, ease: 'power3.out' });
    }, modalRef);
    return () => context.revert();
  }, []);
  useEffect(() => {
    const gsap = window.gsap;
    if (!gsap || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !modalRef.current) return undefined;
    const status = modalRef.current.querySelector('.detail-tags .status-badge');
    if (!status) return undefined;
    const tween = gsap.fromTo(status, { autoAlpha: 0.55, scale: 0.96 }, { autoAlpha: 1, scale: 1, duration: 0.32, ease: 'power3.out' });
    return () => tween.kill();
  }, [report.status]);
  const attachAfter = async (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) { setPhotoError('Choose an image file.'); return; }
    try { setAfterPhoto({ data: await compressImage(file), name: file.name }); setPhotoError(''); setReviewReady(false); }
    catch (error) { setPhotoError(error.message); }
  };
  const currentStep = statusSteps.indexOf(report.status);
  const incidentReports = report.incidentId ? reports.filter((item) => item.incidentId === report.incidentId) : [];
  const affectedCount = incidentReports.length > 1 ? incidentReports.length : Math.max(Number(report.affectedCitizens) || 1, report.possibleDuplicateIds?.length ? report.possibleDuplicateIds.length + 1 : 1);
  return <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}><section className="detail-modal" ref={modalRef} role="dialog" aria-modal="true" aria-labelledby="detail-title">
    <div className="detail-top"><span className="eyebrow">REPORT {report.id}</span><IconButton icon={X} label="Close" onClick={onClose}/></div>
    <div className="detail-title-row"><div><h2 id="detail-title">{report.title}</h2><p><MapPin size={15}/>{report.place}</p></div><Priority value={report.priority}/></div>
    <div className="detail-tags"><StatusBadge status={report.status}/><span className="category-tag">{report.category}</span><span className="category-tag">{report.date}</span>{report.priorityScore && <span className="category-tag">Priority score {report.priorityScore}/100</span>}</div>
    <div className="incident-impact"><Users size={16}/><span><b>{affectedCount} {affectedCount === 1 ? 'citizen' : 'citizens'} affected</b><small>{report.duplicateDecision === 'linked' ? 'Linked reports are grouped under one incident.' : report.possibleDuplicateIds?.length ? 'Estimated from possible matches; admin review is needed to group them.' : 'Current count for this report.'}</small></span></div>
    {report.priorityBreakdown?.length > 0 && <div className="priority-detail"><div className="analysis-model-head"><b>Priority explanation</b><span>Illustrative demo weights</span></div><div className="analysis-breakdown">{report.priorityBreakdown.map((item) => <div key={item.key}><span><b>{item.label}</b><small>{item.reason} · weight {Math.round(item.weight * 100)}%</small></span><i><b style={{ width: `${item.value * 100}%` }}/></i><em>{Math.round(item.value * 100)}</em></div>)}</div></div>}
    <p className="detail-description">{report.description || 'No additional description was provided.'}</p>
    {report.photoData && <div className="evidence-photo"><span className="eyebrow">ORIGINAL REPORT EVIDENCE</span><img src={report.photoData} alt="Original issue evidence"/></div>}
    {report.visionResult && <div className="vision-result detail-vision"><div><span className="eyebrow">CIVIC VISION · DEMO RESULT</span><b>{report.visionResult.damageCue}</b><p>{report.visionResult.reason}</p></div><dl><div><dt>Severity</dt><dd>{report.visionResult.severityLabel}</dd></div><div><dt>Suggested team</dt><dd>{report.visionResult.department}</dd></div></dl></div>}
    {report.possibleDuplicateIds?.length > 0 && <div className="related-note"><Link2 size={15}/><span><b>Possible related reports</b><small>{report.possibleDuplicateIds.join(', ')} · suggested match, not automatically merged</small></span></div>}
    {onDuplicateReview && report.possibleDuplicateIds?.length > 0 && <div className="duplicate-review-card"><div><b>Review this match proposal</b><small>Linking keeps every resident report and original evidence in the incident history.</small></div>{report.duplicateDecision && <span className="duplicate-decision">{report.duplicateDecision === 'linked' ? 'LINKED AS ONE INCIDENT' : 'KEPT SEPARATE'}</span>}<div className="duplicate-review-actions"><button className="button button-soft" type="button" onClick={() => onDuplicateReview(report.id, 'linked')}>Link reports</button><button className="button button-outline" type="button" onClick={() => onDuplicateReview(report.id, 'separate')}>Keep separate</button></div></div>}
    {report.suggestedDepartment && <div className="guidance-card"><span className="ai-note-icon"><Sparkles size={15}/></span><div><b>Demo recommendation · {report.suggestedDepartment}</b><p>{report.suggestedAction || 'Review the issue and confirm the next step.'}</p><small>Rule-based preview. No live municipal guideline service is connected.</small></div></div>}
    <div className="timeline"><div className="timeline-head"><h3>Progress updates</h3><span>{report.updates || 1} updates</span></div>{statusSteps.map((step, i) => { const isDone = i <= currentStep; return <div className={`timeline-step ${isDone ? 'step-done' : ''} ${i === currentStep ? 'step-current' : ''}`} key={step}><span className="timeline-dot">{isDone && i < currentStep ? <Check size={12}/> : null}</span><div><b>{step}</b><small>{i === 0 ? report.date : isDone ? (i === currentStep ? 'Current status' : 'Updated by the civic team') : 'Waiting for the previous step'}</small></div></div>; })}</div>
    {report.status === 'Resolved' && report.resolutionPhotoData && <div className="closure-proof"><b>Repair evidence attached</b><div className="proof-pair">{report.photoData && <figure><img src={report.photoData} alt="Before repair"/><figcaption>Reported issue</figcaption></figure>}<figure><img src={report.resolutionPhotoData} alt="After repair"/><figcaption>After repair</figcaption></figure></div><small>Closure was confirmed by the administrator. Automated image verification is not connected in this demo.</small></div>}
    {onStatus && report.citizenReviewStatus && <div className="citizen-feedback-note"><b>Citizen close-out: {report.citizenReviewStatus === 'verified' ? 'verified' : 'reopened'}</b>{report.citizenFeedback && <p>“{report.citizenFeedback}”</p>}</div>}
    {onCitizenReview && report.status === 'Resolved' && <div className="citizen-review"><span className="eyebrow">CITIZEN CLOSE-OUT REVIEW</span><b>{report.citizenReviewStatus === 'verified' ? 'You verified this repair' : report.citizenReviewStatus === 'reopened' ? 'You asked for the issue to be reopened' : 'Did the repair solve the issue?'}</b>{!report.resolutionPhotoData && <p>No after-photo is attached to this sample resolution yet. You can still leave feedback or reopen the report.</p>}{report.citizenFeedback && <p>“{report.citizenFeedback}”</p>}<label className="field-label">Your feedback <span className="optional">Optional</span><textarea value={citizenFeedback} onChange={(event) => setCitizenFeedback(event.target.value)} placeholder="Tell the city what worked or what still needs attention" rows="2"/></label><div className="citizen-review-actions"><button className="button button-outline" type="button" onClick={() => onCitizenReview(report.id, 'reopened', citizenFeedback)}>Reopen issue</button><button className="button button-primary" type="button" onClick={() => onCitizenReview(report.id, 'verified', citizenFeedback)}>Verify repair</button></div></div>}
    {onStatus && <div className="detail-admin"><label>Update status<select value={report.status} onChange={(e) => onStatus(report.id, e.target.value)}>{statusSteps.filter((s) => s !== 'Resolved').map((s) => <option key={s}>{s}</option>)}{report.status === 'Resolved' && <option>Resolved</option>}</select></label><label>Assigned team<select value={report.department || getDepartment(report.category)} onChange={(e) => onStatus(report.id, report.status, e.target.value)}>{['Roads & Transport', 'Sanitation', 'Water Works', 'Electrical', 'Public Works', 'Municipal Helpdesk'].map((team) => <option key={team}>{team}</option>)}</select></label></div>}
    {onClosure && report.status !== 'Resolved' && <div className="closure-review"><div><span className="eyebrow">PROOFLOOP CLOSE-OUT</span><b>Add after-repair evidence</b><small>Compare the photos and confirm the repair manually. Automated visual verification is not connected.</small></div><input ref={afterInput} type="file" accept="image/*" hidden onChange={(e) => attachAfter(e.target.files?.[0])}/>{afterPhoto ? <div className="photo-preview"><img src={afterPhoto.data} alt="Repair evidence preview"/><span>{afterPhoto.name}</span><button type="button" onClick={() => { setAfterPhoto(null); setReviewReady(false); }} aria-label="Remove after photo"><X size={14}/></button></div> : <button className="upload-box" type="button" onClick={() => afterInput.current?.click()}><span className="upload-icon"><Camera size={17}/></span><span><b>Upload after photo</b><small>Required before confirming resolution</small></span><Upload size={16}/></button>}{afterPhoto && <div className="verification-preview"><div className="proof-pair">{report.photoData && <figure><img src={report.photoData} alt="Before repair"/><figcaption>Before</figcaption></figure>}<figure><img src={afterPhoto.data} alt="After repair"/><figcaption>After</figcaption></figure></div><p>{reviewReady ? 'Evidence is ready for your manual review.' : 'Review the before-and-after evidence, then continue.'}</p><button className="button button-primary" type="button" onClick={() => { if (!reviewReady) setReviewReady(true); else onClosure(report.id, afterPhoto); }}>{reviewReady ? 'Confirm repair and close report' : 'Review evidence'}</button></div>}{photoError && <p className="inline-error">{photoError}</p>}</div>}
    <div className="detail-footer"><Avatar initials={report.initials} color={report.color}/><span><b>{report.owner}</b><small>Community member</small></span><button className="button button-soft" onClick={onClose}>Done</button></div>
  </section></div>;
}

function Sidebar({ page, setPage, role, setRole, onReport, open, close }) {
  return <><div className={`sidebar-scrim ${open ? 'visible' : ''}`} onClick={close}/><aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
    <div className="brand"><BrandMark/><span>CivicPulse<small>PROOFLOOP</small></span><button className="mobile-close" onClick={close}><X size={18}/></button></div>
    <div className="workspace-switch"><div className="workspace-avatar">M</div><span><b>Mathura City</b><small>Community workspace</small></span><ChevronDown size={15}/></div>
    <div className="nav-label">WORKSPACE</div>
    <nav className="main-nav">{navItems.filter((item) => item.id !== 'admin' || role === 'admin').map(({ id, label, icon: Icon }) => <button key={id} className={`nav-link ${page === id ? 'active' : ''}`} onClick={() => { if (id === 'report') onReport(); else setPage(id); close(); }}><Icon size={18} strokeWidth={1.8}/><span>{label}</span></button>)}</nav>
    <div className="side-bottom"><div className="community-card"><div className="community-badge"><Users size={16}/></div><b>Small actions add up.</b><p>Your reports help the city see what needs attention.</p><div className="community-avatars"><Avatar initials="AS" color="#e4a545" size="tiny"/><Avatar initials="MK" color="#63a585" size="tiny"/><Avatar initials="IV" color="#7479bd" size="tiny"/><span>+ local demo</span></div></div>
      <div className="role-switch"><span>VIEW AS</span><button onClick={() => setRole(role === 'citizen' ? 'admin' : 'citizen')}><span className={`role-dot ${role}`}/>{role === 'citizen' ? 'Citizen view' : 'Admin view'}<ChevronDown size={14}/></button></div>
      <button className="help-link" onClick={()=>{close();document.getElementById("demo-guide").showModal()}}><CircleHelp size={17}/>Demo guide<ArrowRight size={14}/></button>
      <div className="user-profile"><Avatar initials="AS" color="#e4a545"/><span><b>Aarav Sharma</b><small>{role === 'admin' ? 'City administrator' : 'Community member'}</small></span><MoreHorizontal size={19}/></div>
    </div>
  </aside></>;
}

function ReportRow({ report, onClick }) {
  return <button className="report-row" onClick={() => onClick(report)}><span className="report-type-icon" data-category={report.category}>{report.category === 'Roads' ? '⌁' : report.category === 'Sanitation' ? '◌' : report.category === 'Water' ? '≈' : '☼'}</span><span className="report-main"><b>{report.title}</b><small><MapPin size={12}/>{report.place}</small></span><span className="row-date">{report.date}</span><StatusBadge status={report.status}/><Priority value={report.priority}/><ChevronRight size={17} className="row-chevron"/></button>;
}

function ProofLoopBoard({ reports, onReport, setPage }) {
  const candidates = reports.filter((report) => report.possibleDuplicateIds?.length && !report.duplicateDecision).length;
  const triaged = reports.filter((report) => Number.isFinite(Number(report.priorityScore))).length;
  const routed = reports.filter((report) => report.department || report.suggestedDepartment).length;
  const verified = reports.filter((report) => report.status === 'Resolved' && report.resolutionPhotoData).length;
  const stages = [
    { icon: FileText, title: 'Report', count: reports.length, note: 'evidence received', action: onReport },
    { icon: Link2, title: 'Fuse', count: candidates, note: 'matches to review', action: () => setPage('complaints') },
    { icon: Sparkles, title: 'Triage', count: triaged, note: 'scores explained', action: () => setPage('complaints') },
    { icon: Navigation, title: 'Route', count: routed, note: 'teams suggested', action: () => setPage('complaints') },
    { icon: CheckCircle2, title: 'Verify', count: verified, note: 'proof confirmed', action: () => setPage('complaints') },
  ];
  return <section className="workflow-board" aria-label="ProofLoop case workflow">
    <div className="workflow-board-head"><div><span className="eyebrow">THE PROOFLOOP · CASE FLOW</span><h2>From first report to verified repair</h2></div><span className="workflow-demo-tag"><i/>LOCAL DEMO</span></div>
    <div className="workflow-stages">{stages.map(({ icon: Icon, title, count, note, action }, index) => <button type="button" className="workflow-stage" key={title} onClick={action} aria-label={`${title}: ${count} ${note}. Open this stage.`}>
      <span className="workflow-stage-top"><i>{String(index + 1).padStart(2, '0')}</i><span className="workflow-stage-icon"><Icon size={15}/></span></span>
      <b>{title}</b><small>{note}</small><em>{count}</em>
      {index < stages.length - 1 && <span className="workflow-connector" aria-hidden="true"/>}
    </button>)}</div>
  </section>;
}

function Overview({ reports, onOpen, onReport, setPage }) {
  const active = reports.filter(r => r.status !== 'Resolved').length;
  const resolved = reports.filter(r => r.status === 'Resolved').length;
  const resolvedPercent = reports.length ? Math.round(resolved / reports.length * 100) : 0;
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const today = new Intl.DateTimeFormat('en-IN', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date()).toUpperCase();
  return <>
    <section className="overview-hero-band"><div className="welcome-row"><div><div className="eyebrow greeting"><span className="sun-dot"/> {today}</div><h1>{greeting}, Aarav <span className="wave">✳</span></h1><p>Here’s what’s happening around your neighborhood today.</p></div><button className="button button-primary" onClick={onReport}><Plus size={17}/> Report an issue</button></div>
    <ProofLoopBoard reports={reports} onReport={onReport} setPage={setPage}/></section>
    <div className="stats-grid">
      <div className="stat-card"><div className="stat-top"><span>Open reports</span><span className="stat-icon green"><Activity size={16}/></span></div><div className="stat-number">{active}<span className="stat-trend">in this demo</span></div><div className="stat-foot">Open means submitted, verified, assigned, or in progress</div><div className="sparkline"><svg viewBox="0 0 160 32"><path d="M1 25 C16 21 18 18 30 20 S48 15 61 18 S75 7 90 13 S110 20 121 11 S140 13 159 3" fill="none" stroke="#4f9979" strokeWidth="2"/><path d="M1 25 C16 21 18 18 30 20 S48 15 61 18 S75 7 90 13 S110 20 121 11 S140 13 159 3 V32 H1Z" fill="url(#sparkfill)"/><defs><linearGradient id="sparkfill" x1="0" x2="0" y1="0" y2="1"><stop stopColor="#a8d7bd" stopOpacity=".48"/><stop offset="1" stopColor="#a8d7bd" stopOpacity="0"/></linearGradient></defs></svg></div></div>
      <div className="stat-card"><div className="stat-top"><span>Resolved reports</span><span className="stat-icon amber"><CheckCircle2 size={16}/></span></div><div className="stat-number">{resolved}<span className="stat-trend">in this demo</span></div><div className="stat-foot">Marked resolved by city staff</div><div className="mini-bars">{[36,55,43,68,49,73,57,88,66,77,61,94].map((h,i)=><i key={i} style={{height:`${h}%`,opacity: i===11 ? 1 : .48}}/>)}</div></div>
      <div className="stat-card stat-wide"><div className="stat-top"><span>Total reports</span><span className="stat-icon lilac"><Users size={16}/></span></div><div className="stat-number">{reports.length}<span className="stat-trend">local records</span></div><div className="stat-foot">Stored in this browser for the prototype</div><div className="pulse-people"><span/><span/><span/><span/><span/><span/><span/><span/><span/><span/><span/><span/><span/><span/><span/><span/><span/><span/><span/><span/><span/></div></div>
    </div>
    <div className="overview-grid"><section className="panel recent-panel"><div className="panel-heading"><div><span className="eyebrow">THE NEIGHBORHOOD</span><h2>Recent reports <span className="small-count">{reports.length}</span></h2></div><button className="link-button" onClick={() => setPage('complaints')}>View all <ArrowRight size={15}/></button></div><div className="reports-list">{reports.slice(0,4).map(r => <ReportRow key={r.id} report={r} onClick={onOpen}/>)}</div><button className="list-footer" onClick={() => setPage('complaints')}>See all community reports <ArrowRight size={15}/></button></section>
      <section className="panel map-panel"><div className="panel-heading"><div><span className="eyebrow">ISSUES AROUND YOU</span><h2>Community map</h2></div><button className="icon-button small-icon" onClick={() => setPage('map')} aria-label="Open city map"><ArrowRight size={16}/></button></div><MapArtwork reports={reports.filter(hasMapCoordinates)} onSelect={onOpen}/><div className="map-legend"><span><i className="legend-open"/>Open <b>{reports.filter((r) => hasMapCoordinates(r) && r.status !== 'Resolved').length}</b></span><span><i className="legend-resolved"/>Resolved <b>{reports.filter((r) => hasMapCoordinates(r) && r.status === 'Resolved').length}</b></span><button onClick={() => setPage('map')}>Explore map <ArrowRight size={14}/></button></div></section></div>
    <div className="bottom-grid"><section className="insight-banner"><div className="insight-icon"><Sparkles size={20}/></div><div><span className="eyebrow">SAMPLE DATA INSIGHT</span><p><b>{reports.length ? Object.entries(reports.reduce((counts, report) => ({ ...counts, [report.category]: (counts[report.category] || 0) + 1 }), {})).sort((a, b) => b[1] - a[1])[0][0] : 'No'} reports</b> are the most common issue type in this local demo dataset.</p></div><button className="text-button" onClick={() => setPage('map')}>See reports <ArrowRight size={14}/></button><span className="insight-orb"/></section><section className="impact-card"><div className="impact-icon"><Target size={18}/></div><span><b>Neighborhood progress</b><small><strong>{resolved}</strong> of {reports.length} sample reports marked resolved.</small></span><div className="impact-ring" style={{ '--impact-progress': `${resolvedPercent}%` }}><span>{resolvedPercent}%</span></div></section></div>
  </>;
}

function AdminIntelligence({ reports, onOpen }) {
  const pending = reports.filter(isOpenReport);
  const groupCounts = (items, keyFor) => [...items.reduce((map, item) => {
    const key = keyFor(item);
    map.set(key, (map.get(key) || 0) + 1);
    return map;
  }, new Map())].map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count);
  const localities = groupCounts(pending, (report) => (report.place || 'Unspecified locality').split(',')[0].trim() || 'Unspecified locality').slice(0, 4);
  const departments = groupCounts(pending, (report) => report.department || report.suggestedDepartment || getDepartment(report.category)).slice(0, 5);
  const recurring = reports.filter((report) => report.possibleDuplicateIds?.length || (report.incidentId && reports.some((item) => item.id !== report.id && item.incidentId === report.incidentId))).length;
  const critical = [...new Map(pending.map(r=>[r.incidentId || r.id,r])).values()].filter((report) => Number(report.priorityScore) >= 70 || report.priority === 'High').sort((a, b) => (Number(b.priorityScore) || 0) - (Number(a.priorityScore) || 0));
  const resolvedDurationRows = reports.filter((report) => report.status === 'Resolved').map((report) => {
    const measured = report.createdAt && report.closureConfirmedAt ? (new Date(report.closureConfirmedAt) - new Date(report.createdAt)) / 3600000 : NaN;
    if (Number.isFinite(measured) && measured >= 0) return { hours: measured, sample: false };
    return Number.isFinite(Number(report.sampleResolutionHours)) ? { hours: Number(report.sampleResolutionHours), sample: true } : null;
  }).filter(Boolean);
  const averageHours = resolvedDurationRows.length ? resolvedDurationRows.reduce((sum, row) => sum + row.hours, 0) / resolvedDurationRows.length : null;
  const sampleDurationCount = resolvedDurationRows.filter((row) => row.sample).length;
  const maxLocality = Math.max(1, ...localities.map((row) => row.count));
  const maxDepartment = Math.max(1, ...departments.map((row) => row.count));
  return <section className="intel-dashboard">
    <div className="intel-heading"><div><span className="eyebrow">CIVIC INTELLIGENCE · LIVE DEMO DATA</span><h2>What needs attention across Mathura?</h2><p>Transparent, report-based signals for the city operations team.</p></div><span className="workflow-demo-tag"><i/>LOCAL RECORDS</span></div>
    <div className="intel-metrics">
      <article className="intel-metric intel-critical-metric"><span>Critical unresolved</span><b>{critical.length}</b><small>High-priority issues at the top of the queue</small></article>
      <article className="intel-metric"><span>Recurring reports</span><b>{recurring}</b><small>Possible duplicates or grouped incidents</small></article>
      <article className="intel-metric"><span>Avg. resolution time</span><b>{averageHours == null ? '—' : `${averageHours.toFixed(1)}h`}</b><small>{averageHours == null ? 'Appears after a timed, verified close-out' : `From ${resolvedDurationRows.length} resolved record${resolvedDurationRows.length === 1 ? '' : 's'}${sampleDurationCount ? ' · includes sample data' : ''}`}</small></article>
      <article className="intel-metric"><span>Departments pending</span><b>{departments.length}</b><small>Teams with at least one open report</small></article>
    </div>
    <div className="intel-columns">
      <article className="intel-panel"><div className="intel-panel-head"><span className="eyebrow">HOTSPOTS</span><h3>Most problematic localities</h3></div>{localities.length ? localities.map((row) => <div className="intel-bar-row" key={row.label}><span>{row.label}</span><i><b style={{ width: `${row.count / maxLocality * 100}%` }}/></i><em>{row.count}</em></div>) : <p className="intel-empty">No open reports yet.</p>}</article>
      <article className="intel-panel"><div className="intel-panel-head"><span className="eyebrow">WORKLOAD</span><h3>Department-wise pending</h3></div>{departments.length ? departments.map((row) => <div className="intel-bar-row" key={row.label}><span>{row.label}</span><i><b style={{ width: `${row.count / maxDepartment * 100}%` }}/></i><em>{row.count}</em></div>) : <p className="intel-empty">No department assignments yet.</p>}</article>
      <article className="intel-panel intel-critical-list"><div className="intel-panel-head"><span className="eyebrow">PRIORITY ENGINE</span><h3>Highest-priority unresolved</h3></div>{critical.length ? critical.slice(0,3).map((report) => <button key={report.id} onClick={() => onOpen(report)}><span><b>{report.title}</b><small>{report.place} · {getAffectedCount(report, reports)} submissions</small></span><em>{report.priorityScore || report.priority}</em><ChevronRight size={15}/></button>) : <p className="intel-empty">No high-priority open reports.</p>}</article>
    </div>
    <p className="intel-footnote">Demo calculations use browser-local sample records. City thresholds and priority weights need municipal review before operational use.</p>
  </section>;
}

function Complaints({ reports, onOpen, onReport, isAdmin = false }) {
  const [filter, setFilter] = useState('All reports');
  const [categoryFilter, setCategoryFilter] = useState('All categories');
  const [query, setQuery] = useState('');
  const filtered = reports.filter(r => (filter === 'All reports' || r.status === filter) && (categoryFilter === 'All categories' || r.category === categoryFilter) && `${r.title} ${r.place} ${r.id} ${r.category}`.toLowerCase().includes(query.toLowerCase()));
  const needsReview = reports.filter((report) => report.status === 'Submitted').length;
  const inProgress = reports.filter((report) => report.status === 'In progress' || report.status === 'Assigned').length;
  const resolvedCount = reports.filter((report) => report.status === 'Resolved').length;
  const departmentCount = new Set(reports.map((report) => report.department).filter(Boolean)).size;
  const visibleReports = isAdmin ? [...filtered].sort((a, b) => (Number(b.priorityScore) || 0) - (Number(a.priorityScore) || 0)) : filtered;
  return <><div className="page-heading"><div><span className="eyebrow">{isAdmin ? 'CITY OPERATIONS · DEMO' : 'COMMUNITY ACTIVITY'}</span><h1>{isAdmin ? 'Admin dashboard' : 'Community reports'}</h1><p>{isAdmin ? 'Review incoming reports and coordinate a clear path to resolution.' : 'Browse local reports and follow each issue through the demo workflow.'}</p></div>{isAdmin && <div className="admin-quick"><span><i/> Sample workspace: <b>local demo data</b></span></div>}</div>
    {isAdmin && <AdminIntelligence reports={reports} onOpen={onOpen}/>}
    {isAdmin && <div className="admin-stats"><div><span>Needs review</span><b>{needsReview}</b><small>Submitted reports in this demo</small></div><div><span>In progress</span><b>{inProgress}</b><small>Assigned or being handled</small></div><div><span>Resolved</span><b>{resolvedCount}</b><small className="green-text">Closure status in this browser</small></div><div><span>Departments</span><b>{departmentCount}</b><small>Represented in demo reports</small></div></div>}
    <section className="panel table-panel"><div className="table-toolbar"><div className="filter-tabs">{['All reports',...statusSteps].map(x=><button key={x} className={filter===x?'selected':''} onClick={()=>setFilter(x)}>{x}{x==='All reports'&&<span>{reports.length}</span>}</button>)}</div><div className="table-actions"><label className="table-search"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search reports"/></label><label className="category-filter"><Filter size={15}/><select aria-label="Filter by category" value={categoryFilter} onChange={(e)=>setCategoryFilter(e.target.value)}>{['All categories','Roads','Sanitation','Water','Streetlights','Public spaces','Other'].map((category)=><option key={category}>{category}</option>)}</select></label>{!isAdmin&&<button className="button button-primary compact-button" onClick={onReport}><Plus size={16}/>New report</button>}</div></div>
      <div className="table-head"><span>ISSUE</span><span>REPORTED BY</span><span>DATE</span><span>PRIORITY</span><span>STATUS</span><span/></div>
      <div className="table-body">{visibleReports.length ? visibleReports.map(r=><button className="table-row" key={r.id} onClick={()=>onOpen(r)}><span className="table-issue"><span className="report-type-icon" data-category={r.category}>{r.category === 'Roads'?'⌁':r.category==='Sanitation'?'◌':r.category==='Water'?'≈':'☼'}</span><span><b>{r.title}</b><small>{r.id} · {r.place}</small></span></span><span className="table-owner"><Avatar initials={r.initials} color={r.color} size="small"/>{r.owner}</span><span className="table-date">{r.date}</span><Priority value={r.priority}/><StatusBadge status={r.status}/><ChevronRight size={16} className="row-chevron"/></button>) : <div className="empty-state"><Search size={22}/><b>No reports found</b><span>Try a different search or filter.</span></div>}</div>
      <div className="table-foot"><span>Showing <b>{filtered.length}</b> of <b>{reports.length}</b> reports</span></div>
    </section>
  </>;
}

function CityMap({ reports, onOpen }) {
  const [selected, setSelected] = useState(null);
  const [mapFilter, setMapFilter] = useState('All issues');
  const visible = reports.filter((report) => mapFilter === 'All issues' || report.category === mapFilter);
  const located = visible.filter(hasMapCoordinates);
  const openCount = located.filter((report) => report.status !== 'Resolved').length;
  const resolvedCount = located.filter((report) => report.status === 'Resolved').length;
  return <><div className="page-heading"><div><span className="eyebrow">MATHURA · UTTAR PRADESH</span><h1>City map</h1><p>Real OpenStreetMap tiles with report pins. Demo sample coordinates are approximate.</p></div><button className="button button-primary" onClick={() => located[0] && onOpen(located[0])} disabled={!located.length}><MapPin size={16}/>View a report</button></div><div className="map-page-layout"><section className="panel full-map-panel"><div className="map-toolbar"><div><b>Community issues</b><small><span className="live-dot"/> {located.length} mapped reports</small></div><select value={mapFilter} onChange={(e) => { setMapFilter(e.target.value); setSelected(null); }}>{['All issues','Roads','Sanitation','Water','Streetlights','Public spaces','Other'].map((x) => <option key={x}>{x}</option>)}</select></div><MapArtwork reports={located} selectedId={selected?.id} onSelect={setSelected} large/><div className="full-map-footer"><span><i className="legend-open"/>Open <b>{openCount}</b></span><span><i className="legend-resolved"/>Resolved <b>{resolvedCount}</b></span><span><MapPin size={15}/> Mathura, India</span></div></section><aside className="panel map-issue-list"><div className="panel-heading"><div><span className="eyebrow">MAPPED REPORTS</span><h2>{located.length} reports</h2></div></div>{located.length ? located.map((report) => <button key={report.id} className={`map-issue ${selected?.id === report.id ? 'map-issue-active' : ''}`} onClick={() => setSelected(report)}><span className="map-issue-pin"><MapPin size={16}/></span><span><b>{report.title}</b><small>{report.place}</small><StatusBadge status={report.status}/></span></button>) : <div className="map-empty"><MapPin size={20}/><b>No mapped reports</b><span>Try another category or add a report with current location.</span></div>}{visible.length > located.length && <p className="map-note">{visible.length - located.length} report(s) use landmark-only locations and cannot be pinned yet.</p>}{selected && <button className="button button-soft map-selected-button" onClick={() => onOpen(selected)}>View selected report <ArrowRight size={15}/></button>}</aside></div></>;
}

function loadReports() {
  try {
    const saved = localStorage.getItem('civicpulse-reports');
    if (!saved) return seedReports;
    const known = new Map(seedReports.map((report) => [report.id, report]));
    const savedReports = JSON.parse(saved).map((report) => {
      const example = known.get(report.id);
      if (!example) return report;
      const updated = { ...example, ...report };
      if (!hasMapCoordinates(report)) Object.assign(updated, { lat: example.lat, lng: example.lng, locationSource: 'demo' });
      ['priorityScore', 'priorityBreakdown', 'possibleDuplicateIds', 'affectedCitizens'].forEach((key) => {
        if (report[key] == null && example[key] != null) updated[key] = example[key];
      });
      if (example.priorityBreakdown && report.priorityBreakdown?.some((item) => item.key === 'waiting' || item.key === 'exposure')) {
        updated.priorityScore = example.priorityScore;
        updated.priorityBreakdown = example.priorityBreakdown;
        updated.affectedCitizens = example.affectedCitizens;
      }
      return updated;
    });
    const savedIds = new Set(savedReports.map((report) => report.id));
    return [...savedReports, ...seedReports.filter((report) => !savedIds.has(report.id))];
  } catch { return seedReports; }
}

function CivicPulseApp({ onBackToPitch }) {
  const [page, setPage] = useState('overview');
  const [role, setRole] = useState('citizen');
  const [reports, setReports] = useState(loadReports);
  const [reportOpen, setReportOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [globalSearch, setGlobalSearch] = useState('');
  const searchInput = useRef(null);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  useEffect(() => { try { localStorage.setItem('civicpulse-reports', JSON.stringify(reports)); } catch { setToast('Browser storage is full. Remove large photos or reset demo data.'); } }, [reports]);
  useEffect(() => { if (toast) { const t = setTimeout(() => setToast(''), 3600); return () => clearTimeout(t); } }, [toast]);
  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); searchInput.current?.focus(); }
      if (event.key === 'Escape') { setGlobalSearch(''); setNotificationsOpen(false); setReportOpen(false); setSelected(null); }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
  useEffect(() => { if (role === 'admin' && page === 'overview') setPage('admin'); if (role === 'citizen' && page === 'admin') setPage('overview'); }, [role]);

  const currentNav = navItems.find(n => n.id === page)?.label || 'Overview';
  const openReport = useCallback((r) => setSelected(r), []);
  const createReport = (data) => {
    const id = `CP-${String(Date.now()).slice(-6)}`;
    const newReport = { ...data, id, incidentId: id, affectedCitizens: data.affectedCitizens || 1, date: 'Just now', owner: 'Aarav Sharma', initials: 'AS', color: '#C7CBB8', department: data.suggestedDepartment || getDepartment(data.category), updates: 1, createdAt: new Date().toISOString() };
    setReports(old => [newReport, ...old]); setReportOpen(false); setPage('complaints'); setToast(`Report submitted · ${newReport.id}`);
  };
  const updateStatus = (id, status, department) => {
    setReports((old) => {
      const target = old.find((report) => report.id === id);
      const members = target?.incidentId ? new Set(old.filter((report) => report.incidentId === target.incidentId).map((report) => report.id)) : new Set([id]);
      return old.map((report) => members.has(report.id) ? { ...report, status: status || report.status, department: department || report.department, updates: (report.updates || 1) + 1, updatedAt: new Date().toISOString() } : report);
    });
    setToast(department ? `Assigned to ${department}` : `Report status updated to ${status}`);
  };
  const confirmClosure = (id, photo) => {
    setReports((old) => {
      const target = old.find((report) => report.id === id);
      const members = target?.incidentId ? new Set(old.filter((report) => report.incidentId === target.incidentId).map((report) => report.id)) : new Set([id]);
      const now = new Date().toISOString();
      return old.map((report) => members.has(report.id) ? { ...report, status: 'Resolved', resolutionPhotoData: photo.data, resolutionPhotoName: photo.name, closureConfirmedAt: now, updates: (report.updates || 1) + 1 } : report);
    });
    setToast('Repair evidence saved and report resolved');
  };
  const reviewCitizenResolution = (id, action, feedback) => {
    const now = new Date().toISOString();
    setReports((old) => {
      const target = old.find((report) => report.id === id);
      const members = action === 'reopened' && target?.incidentId ? new Set(old.filter((report) => report.incidentId === target.incidentId).map((report) => report.id)) : new Set([id]);
      return old.map((report) => {
        if (!members.has(report.id)) return report;
        const updated = { ...report, status: action === 'reopened' ? 'In progress' : report.status, updates: (report.updates || 1) + 1 };
        if (report.id !== id) return updated;
        return { ...updated, citizenReviewStatus: action, citizenFeedback: feedback.trim(), citizenReviewedAt: now, reopenedAt: action === 'reopened' ? now : report.reopenedAt };
      });
    });
    setToast(action === 'reopened' ? 'Issue reopened and returned to the city team' : 'Repair verified · thank you for the feedback');
  };
  const reviewDuplicate = (id, decision) => {
    setReports((old) => {
      const source = old.find((report) => report.id === id);
      if (!source) return old;
      if (decision !== 'linked') {
        const members = new Set([id, ...(source.possibleDuplicateIds || [])]);
        return old.map((report) => members.has(report.id) ? { ...report, incidentId: report.id, affectedCitizens: 1, linkedReportIds: [], duplicateDecision: report.id === id ? 'separate' : report.duplicateDecision } : report);
      }
      const members = [...new Set([id, ...(source.possibleDuplicateIds || [])])];
      const groupReports = old.filter((report) => members.includes(report.id));
      const incidentId = source.incidentId || source.id;
      const priority = scoreIncidentGroup(groupReports);
      return old.map((report) => members.includes(report.id) ? { ...report, ...priority, incidentId, affectedCitizens: groupReports.length, linkedReportIds: groupReports.map((member) => member.id).filter((memberId) => memberId !== report.id), duplicateDecision: 'linked' } : report);
    });
    setToast(decision === 'linked' ? 'Reports grouped under one incident; original submissions retained' : 'Reports kept separate');
  };
  const searchMatches = useMemo(() => globalSearch.trim() ? reports.filter(r => `${r.title} ${r.place} ${r.id} ${r.category}`.toLowerCase().includes(globalSearch.toLowerCase())).slice(0,4) : [], [globalSearch,reports]);
  return <div className="app-shell">
    <Sidebar page={page} setPage={setPage} role={role} setRole={setRole} onReport={()=>setReportOpen(true)} open={menuOpen} close={()=>setMenuOpen(false)}/>
    <dialog id="demo-guide" className="demo-guide"><form method="dialog"><button className="button button-soft" style={{float:'right'}}>Close</button></form><small>CIVICPULSE / WALKTHROUGH</small><h2>Try one repair</h2><ol><li>Choose Report an issue and load the sample pothole. Preview the priority and submit.</li><li>Switch to Admin view. Open your report and review nearby matches before linking them.</li><li>Assign the road team and upload a repair photo. Review the evidence and confirm closure.</li><li>Return to Citizen view to verify the repair or reopen it.</li></ol><p>Sample records stay in this browser.</p></dialog><main className="main-area"><header className="topbar"><div className="topbar-left"><button className="mobile-menu" onClick={()=>setMenuOpen(true)} aria-label="Open menu"><Menu size={20}/></button><button className="topbar-pitch-link" onClick={onBackToPitch}><ChevronLeft size={14}/>Pitch story</button><span className="crumb-muted">Workspace</span><ChevronRight size={15}/><span>{currentNav}</span></div><div className="topbar-right"><div className="global-search"><Search size={16}/><input ref={searchInput} value={globalSearch} onChange={e=>setGlobalSearch(e.target.value)} placeholder="Search anything…"/><kbd>Ctrl K</kbd>{globalSearch&&<div className="search-dropdown">{searchMatches.length?searchMatches.map(r=><button key={r.id} onClick={()=>{setSelected(r);setGlobalSearch('')}}><span className="report-type-icon">⌁</span><span><b>{r.title}</b><small>{r.id} · {r.place}</small></span><ChevronRight size={15}/></button>):<span className="search-empty">No matching reports</span>}</div>}</div><div className="notification-wrap"><IconButton icon={Bell} label="Notifications" onClick={()=>setNotificationsOpen(!notificationsOpen)}/><i className="notification-dot"/>{notificationsOpen&&<div className="notification-pop"><b>You’re all caught up</b><span>This local demo does not send alerts.</span></div>}</div><span className="topbar-divider"/><button className="topbar-avatar" onClick={()=>setRole(role==='citizen'?'admin':'citizen')} title="Switch to the other view"><Avatar initials="AS" color="#e4a545" size="small"/><ChevronDown size={13}/></button></div></header>
      <div className="content-area" key={page}>{page==='overview'?<Overview reports={reports} onOpen={openReport} onReport={()=>setReportOpen(true)} setPage={setPage}/>:page==='complaints'?<Complaints reports={reports} onOpen={openReport} onReport={()=>setReportOpen(true)}/>:page==='admin'?<Complaints reports={reports} onOpen={openReport} isAdmin/>:<CityMap reports={reports} onOpen={openReport}/>}</div>
      <footer className="app-footer"><span>© {new Date().getFullYear()} CivicPulse AI</span><span><span className="live-dot"/> Local demo · sample reports stay in this browser</span></footer>
    </main>
    {reportOpen&&<ReportModal reports={reports} onClose={()=>setReportOpen(false)} onSubmit={createReport}/>}
    {selected&&<DetailModal report={reports.find(r=>r.id===selected.id)||selected} reports={reports} onClose={()=>setSelected(null)} onStatus={role==='admin'?updateStatus:null} onClosure={role==='admin'?confirmClosure:null} onDuplicateReview={role==='admin'?reviewDuplicate:null} onCitizenReview={role==='citizen'?reviewCitizenResolution:null}/>}
    {toast&&<div className="toast"><span className="toast-check"><Check size={14}/></span>{toast}<button onClick={()=>setToast('')} aria-label="Dismiss"><X size={14}/></button></div>}
  </div>;
}

function App() {
  const [screen, setScreen] = useState('pitch');
  useEffect(() => { window.scrollTo(0, 0); }, [screen]);
  return screen === 'pitch'
    ? <PitchPage onOpenDemo={() => setScreen('demo')} />
    : <CivicPulseApp onBackToPitch={() => setScreen('pitch')} />;
}

export default App;


