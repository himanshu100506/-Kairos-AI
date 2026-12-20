import { useEffect, useRef, useState } from 'react'

function TextField({ label, value, onChange, placeholder = '', type = 'text' }) {
  return <label className="field">{label}<input type={type} value={value || ''} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} /></label>
}

function TextArea({ label, value, onChange, placeholder = '' }) {
  return <label className="field">{label}<textarea value={value || ''} placeholder={placeholder} rows="3" onChange={(event) => onChange(event.target.value)} /></label>
}

function ItemEditor({ title, section, item, fields, index, count, updateItem, removeItem, moveItem }) {
  return (
    <fieldset className="item-editor">
      <legend>{title} {index + 1}</legend>
      <div className="item-actions">
        <button type="button" className="icon-button" aria-label={`Move ${title.toLowerCase()} ${index + 1} up`} disabled={index === 0} onClick={() => moveItem(section, item.id, -1)}>↑</button>
        <button type="button" className="icon-button" aria-label={`Move ${title.toLowerCase()} ${index + 1} down`} disabled={index === count - 1} onClick={() => moveItem(section, item.id, 1)}>↓</button>
        <button type="button" className="text-button danger-text" onClick={() => removeItem(section, item.id)}>Remove</button>
      </div>
      <div className="field-grid">
        {fields.map((field) => field.multiline
          ? <TextArea key={field.key} label={field.label} value={item[field.key]} onChange={(value) => updateItem(section, item.id, field.key, value)} />
          : <TextField key={field.key} label={field.label} value={item[field.key]} onChange={(value) => updateItem(section, item.id, field.key, value)} />)}
      </div>
    </fieldset>
  )
}

function FormSection({ sectionKey, title, open, onToggle, highlighted, children }) {
  const contentId = `form-fields-${sectionKey}`
  return (
    <section id={`form-section-${sectionKey}`} className="form-section" data-section={sectionKey} data-highlighted={highlighted || undefined}>
      <h2>
        <button type="button" className="form-section-toggle" aria-expanded={open} aria-controls={contentId} onClick={onToggle}>
          <span>{title}</span><span className="accordion-mark" aria-hidden="true">{open ? '−' : '+'}</span>
        </button>
      </h2>
      {open && <div id={contentId} className="form-section-content">{children}</div>}
    </section>
  )
}

export default function ResumeForm({ resume, actions, focusRequest, openSections, setOpenSections }) {
  const { personal } = resume
  const { updateField, updateItem, addItem, removeItem, moveItem } = actions
  const [highlightedSection, setHighlightedSection] = useState('')
  const highlightTimer = useRef(null)
  const fields = {
    experience: [
      { key: 'role', label: 'Job title' }, { key: 'company', label: 'Company' },
      { key: 'location', label: 'Location' }, { key: 'startDate', label: 'Start date' },
      { key: 'endDate', label: 'End date' }, { key: 'description', label: 'Highlights', multiline: true },
    ],
    education: [
      { key: 'school', label: 'School' }, { key: 'degree', label: 'Degree / field of study' },
      { key: 'location', label: 'Location' }, { key: 'startDate', label: 'Start date' },
      { key: 'endDate', label: 'End date' }, { key: 'details', label: 'Details', multiline: true },
    ],
    projects: [
      { key: 'name', label: 'Project name' }, { key: 'url', label: 'Project URL' },
      { key: 'description', label: 'Description', multiline: true },
    ],
  }

  useEffect(() => {
    if (!focusRequest || !openSections[focusRequest.section]) return undefined
    const frame = window.requestAnimationFrame(() => {
      const section = document.getElementById(`form-section-${focusRequest.section}`)
      const firstField = section?.querySelector('input:not([type="color"]), textarea, select, button.add-button')
      section?.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        block: 'center',
      })
      firstField?.focus({ preventScroll: true })
      setHighlightedSection(focusRequest.section)
      window.clearTimeout(highlightTimer.current)
      highlightTimer.current = window.setTimeout(() => setHighlightedSection(''), 1500)
    })
    return () => window.cancelAnimationFrame(frame)
  }, [focusRequest, openSections])

  useEffect(() => () => window.clearTimeout(highlightTimer.current), [])

  function toggleSection(section) {
    setOpenSections((current) => ({ ...current, [section]: !current[section] }))
  }

  function renderItems(section, title, defaults) {
    return <div className="repeatable-list">
      {resume[section].map((item, index) => <ItemEditor key={item.id} title={title} section={section} item={item} fields={fields[section]} index={index} count={resume[section].length} updateItem={updateItem} removeItem={removeItem} moveItem={moveItem} />)}
      <button type="button" className="add-button" onClick={() => addItem(section, defaults)}>+ Add {title.toLowerCase()}</button>
    </div>
  }

  return (
    <div className="form-sections">
      <FormSection sectionKey="personal" title="Personal information" open={Boolean(openSections.personal)} onToggle={() => toggleSection('personal')} highlighted={highlightedSection === 'personal'}>
        <div className="field-grid">
          <TextField label="Full name" value={personal.name} onChange={(value) => updateField('personal', 'name', value)} placeholder="e.g. Jordan Davis" />
          <TextField label="Professional title" value={personal.title} onChange={(value) => updateField('personal', 'title', value)} placeholder="e.g. Product Designer" />
          <TextField label="Email" type="email" value={personal.email} onChange={(value) => updateField('personal', 'email', value)} placeholder="you@example.com" />
          <TextField label="Phone" type="tel" value={personal.phone} onChange={(value) => updateField('personal', 'phone', value)} placeholder="(555) 555-0123" />
          <TextField label="Location" value={personal.location} onChange={(value) => updateField('personal', 'location', value)} placeholder="City, State" />
        </div>
      </FormSection>
      <FormSection sectionKey="summary" title="Professional summary" open={Boolean(openSections.summary)} onToggle={() => toggleSection('summary')} highlighted={highlightedSection === 'summary'}>
        <TextArea label="Summary" value={resume.summary} onChange={(value) => updateField('summary', null, value)} placeholder="A few sentences about your experience and what you bring to the role." />
      </FormSection>
      <FormSection sectionKey="experience" title="Experience" open={Boolean(openSections.experience)} onToggle={() => toggleSection('experience')} highlighted={highlightedSection === 'experience'}>
        {renderItems('experience', 'Experience', { role: '', company: '', location: '', startDate: '', endDate: '', description: '' })}
      </FormSection>
      <FormSection sectionKey="education" title="Education" open={Boolean(openSections.education)} onToggle={() => toggleSection('education')} highlighted={highlightedSection === 'education'}>
        {renderItems('education', 'Education', { school: '', degree: '', location: '', startDate: '', endDate: '', details: '' })}
      </FormSection>
      <FormSection sectionKey="projects" title="Projects" open={Boolean(openSections.projects)} onToggle={() => toggleSection('projects')} highlighted={highlightedSection === 'projects'}>
        {renderItems('projects', 'Project', { name: '', url: '', description: '' })}
      </FormSection>
      <FormSection sectionKey="skills" title="Skills" open={Boolean(openSections.skills)} onToggle={() => toggleSection('skills')} highlighted={highlightedSection === 'skills'}>
        <TextArea label="Skills" value={resume.skills} onChange={(value) => updateField('skills', null, value)} placeholder="Separate skills with commas, e.g. Research, Prototyping, Accessibility" />
      </FormSection>
      <FormSection sectionKey="links" title="Links" open={Boolean(openSections.links)} onToggle={() => toggleSection('links')} highlighted={highlightedSection === 'links'}>
        {resume.links.map((link, index) => <fieldset className="item-editor link-editor" key={link.id}>
          <legend>Link {index + 1}</legend>
          <div className="item-actions"><button type="button" className="text-button danger-text" onClick={() => removeItem('links', link.id)}>Remove</button></div>
          <div className="field-grid">
            <TextField label="Link label" value={link.label} onChange={(value) => updateItem('links', link.id, 'label', value)} placeholder="Portfolio" />
            <TextField label="URL" value={link.url} onChange={(value) => updateItem('links', link.id, 'url', value)} placeholder="yourwebsite.com" />
          </div>
        </fieldset>)}
        <button type="button" className="add-button" onClick={() => addItem('links', { label: '', url: '' })}>+ Add link</button>
      </FormSection>
    </div>
  )
}
