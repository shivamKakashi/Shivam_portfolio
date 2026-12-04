// Browser-window mock-ups of my work projects (data.ts → featured), shared by layouts 2 and 3.
import type { CSSProperties } from 'react'
import './screens.css'

function Words({ text, from = 0 }: { text: string; from?: number }) {
  return (
    <>
      {text.split(' ').map((w, i) => (
        <span className="s-word" key={i} style={{ '--w': from + i } as CSSProperties}>
          {w}{' '}
        </span>
      ))}
    </>
  )
}

function ChatScreen() {
  return (
    <>
      <div className="s-file">
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
          <path d="M4 1.5h5.5L13 5v9.5H4z M9.5 1.5V5H13" fill="none" stroke="currentColor" strokeWidth="1.2" />
        </svg>
        tenancy-agreement.pdf
        <span className="s-file-meta">
          <i className="live" /> 38 chunks indexed
        </span>
      </div>
      <p className="s-msg user">How much notice do I need to give before moving out?</p>
      <div className="s-msg bot">
        <Words text="Two months, in writing. The notice period starts on the first day of the next rental month." />
        <span className="s-sources">
          <b>Section 7.2</b>
          <b>Page 4</b>
        </span>
      </div>
      <div className="s-input">
        Ask anything about this PDF… <span>↑</span>
      </div>
    </>
  )
}

const jobs = [
  ['NL', 'Full-Stack Developer', 'Northline · Bengaluru', 'React · Node.js', 'New'],
  ['QB', 'Frontend Engineer', 'Quillbase · Remote', 'TypeScript · Redux', 'Applied'],
  ['FS', 'Backend Developer', 'Fieldstone · Lucknow', 'Express · PostgreSQL', 'Interview'],
]

function JobsScreen() {
  return (
    <>
      <div className="s-search">
        <span>Full-stack developer</span>
        <span>Lucknow · Remote</span>
        <b>Search</b>
      </div>
      <div className="s-filters">
        {['React', 'Node.js', '0–3 yrs', 'Full-time'].map((f) => (
          <span key={f}>{f}</span>
        ))}
      </div>
      <ul className="s-jobs">
        {jobs.map(([logo, title, where, stack, status], i) => (
          <li key={title} style={{ '--w': i } as CSSProperties}>
            <span className="s-logo">{logo}</span>
            <span className="s-job">
              <strong>{title}</strong>
              <span>{where}</span>
            </span>
            <span className="s-job-stack">{stack}</span>
            <span className={`s-status s-status--${status.toLowerCase()}`}>{status}</span>
          </li>
        ))}
      </ul>
    </>
  )
}

function RuleScreen() {
  const tokens = ['Amount', '×', 'FX rate', '−', 'Fee', '+', 'Tax']
  return (
    <>
      <div className="s-rule-head">
        <strong>Rule: Net settlement</strong>
        <span className="s-role">Reviewer · can approve</span>
      </div>
      <div className="s-formula">
        {tokens.map((t, i) => (
          <span key={i} className={i % 2 ? 'op' : 'tok'} style={{ '--w': i } as CSSProperties}>
            {t}
          </span>
        ))}
      </div>
      <p className="s-result">= ₹84,120.50</p>
      <ul className="s-txns">
        {[
          ['TX-2041', '₹12,400.00', 'Approved'],
          ['TX-2042', '₹3,180.25', 'Pending'],
          ['TX-2043', '₹68,540.25', 'Approved'],
        ].map(([id, amt, st], i) => (
          <li key={id} style={{ '--w': i } as CSSProperties}>
            <span>{id}</span>
            <span>{amt}</span>
            <span className={`s-status s-status--${st.toLowerCase()}`}>{st}</span>
          </li>
        ))}
      </ul>
    </>
  )
}

const screens = [
  { url: 'chat.local/pdf', view: <ChatScreen /> },
  { url: 'hire.local/jobs', view: <JobsScreen /> },
  { url: 'tms.local/rules', view: <RuleScreen /> },
]

/** A browser window showing screen number `step`. That screen animates in once `active` is true. */
export function Browser({ step, active = true, className = '' }: { step: number; active?: boolean; className?: string }) {
  return (
    <div className={`browser ${className}`} aria-hidden="true">
      <div className="s-device-bar">
        <i />
        <i />
        <i />
        <span className="s-url">{screens[step].url}</span>
      </div>
      <div className="s-screens">
        {screens.map((s, i) => (
          <div key={s.url} className={`s-screen ${i === step && active ? 'on' : ''}`}>
            {s.view}
          </div>
        ))}
      </div>
    </div>
  )
}
