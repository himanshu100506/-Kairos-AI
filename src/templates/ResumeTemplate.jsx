function Section({ title, children }) {
  return <section className="resume-section"><h2>{title}</h2>{children}</section>
}

function DateRange({ startDate, endDate }) {
  if (!startDate && !endDate) return null
  return <span className="resume-dates">{[startDate, endDate].filter(Boolean).join(' – ')}</span>
}

export default function ResumeTemplate({ resume }) {
  const { personal, summary, education, experience, projects, skills, links } = resume
  const contact = [personal.email, personal.phone, personal.location].filter(Boolean)

  return (
    <article className="resume-content">
      <header className="resume-header">
        <p className="resume-name" role="heading" aria-level="2">{personal.name || 'Your Name'}</p>
        {personal.title && <p className="resume-title">{personal.title}</p>}
        <div className="resume-contact">
          {contact.length > 0 && <span>{contact.join(' | ')}</span>}
          {links.map((link) => <span key={link.id}>{link.label ? `${link.label}: ` : ''}{link.url}</span>)}
        </div>
      </header>
      {summary && <Section title="Professional Summary"><p className="preserve-lines">{summary}</p></Section>}
      {experience.length > 0 && <Section title="Experience">
        {experience.map((item) => <div className="resume-entry" key={item.id}>
          <div className="entry-heading"><strong>{item.role || 'Role'}{item.company && `, ${item.company}`}</strong><DateRange startDate={item.startDate} endDate={item.endDate} /></div>
          {item.location && <p className="entry-subtitle">{item.location}</p>}
          {item.description && <p className="preserve-lines">{item.description}</p>}
        </div>)}
      </Section>}
      {education.length > 0 && <Section title="Education">
        {education.map((item) => <div className="resume-entry" key={item.id}>
          <div className="entry-heading"><strong>{item.school || 'School'}</strong><DateRange startDate={item.startDate} endDate={item.endDate} /></div>
          {(item.degree || item.location) && <p className="entry-subtitle">{[item.degree, item.location].filter(Boolean).join(' · ')}</p>}
          {item.details && <p className="preserve-lines">{item.details}</p>}
        </div>)}
      </Section>}
      {projects.length > 0 && <Section title="Projects">
        {projects.map((item) => <div className="resume-entry" key={item.id}>
          <div className="entry-heading"><strong>{item.name || 'Project'}</strong>{item.url && <span className="resume-dates">{item.url}</span>}</div>
          {item.description && <p className="preserve-lines">{item.description}</p>}
        </div>)}
      </Section>}
      {skills && <Section title="Skills"><p>{skills.split(',').map((skill) => skill.trim()).filter(Boolean).join(' · ')}</p></Section>}
    </article>
  )
}
