import { useEffect, useRef, useState } from 'react'
import ResumeForm from '../components/ResumeForm.jsx'
import ResumePreview from '../components/ResumePreview.jsx'
import Brand from '../components/Brand.jsx'
import { useResume } from '../hooks/useResume.js'

const MAX_IMPORT_SIZE = 1024 * 1024

function hasText(value) {
  return typeof value === 'string' && value.trim().length > 0
}

function hasItemContent(items) {
  return items.some((item) => Object.entries(item).some(([key, value]) => key !== 'id' && hasText(value)))
}

export default function Builder() {
  const resumeState = useResume()
  const { resume } = resumeState
  const [mobilePreviewOpen, setMobilePreviewOpen] = useState(false)
  const [showResetConfirmation, setShowResetConfirmation] = useState(false)
  const [templatePhase, setTemplatePhase] = useState('idle')
  const [focusRequest, setFocusRequest] = useState(null)
  const [openSections, setOpenSections] = useState({ personal: true })
  const [message, setMessage] = useState('')
  const fileInput = useRef(null)
  const resetDialog = useRef(null)
  const templateTimer = useRef(null)
  const focusSequence = useRef(0)

  useEffect(() => {
    document.title = 'Kairos AI | Free Resume Builder'
    return () => window.clearTimeout(templateTimer.current)
  }, [])

  useEffect(() => {
    const dialog = resetDialog.current
    if (!dialog) return
    if (showResetConfirmation && !dialog.open) dialog.showModal()
    if (!showResetConfirmation && dialog.open) dialog.close()
  }, [showResetConfirmation])

  const completedSections = [
    Object.values(resume.personal).some(hasText),
    hasText(resume.summary),
    hasItemContent(resume.experience),
    hasItemContent(resume.education),
    hasItemContent(resume.projects),
    hasText(resume.skills),
    hasItemContent(resume.links),
  ].filter(Boolean).length
  const completeness = Math.round((completedSections / 7) * 100)

  function downloadData() {
    const blob = new Blob([JSON.stringify(resume, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `${resume.personal.name.trim().replace(/\s+/g, '-').toLowerCase() || 'my'}-resume.json`
    anchor.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    setMessage('Resume data exported as JSON.')
  }

  async function importData(event) {
    const [file] = event.target.files || []
    if (!file) return
    if (file.size > MAX_IMPORT_SIZE) {
      setMessage('Import rejected. JSON files must be 1 MB or smaller.')
      event.target.value = ''
      return
    }
    try {
      const persisted = resumeState.replaceResume(JSON.parse(await file.text()))
      setMessage(persisted ? 'Resume data imported and saved.' : 'Resume imported in this tab, but could not be saved.')
    } catch (error) {
      setMessage(error instanceof SyntaxError ? 'The selected file is not valid JSON.' : error.message || 'The selected file could not be imported.')
    }
    event.target.value = ''
  }

  function changeTemplate(template) {
    if (template === resume.settings.template) {
      window.clearTimeout(templateTimer.current)
      setTemplatePhase('idle')
      return
    }
    window.clearTimeout(templateTimer.current)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      resumeState.updateField('settings', 'template', template)
      setTemplatePhase('idle')
      return
    }
    setTemplatePhase('out')
    templateTimer.current = window.setTimeout(() => {
      resumeState.updateField('settings', 'template', template)
      setTemplatePhase('in')
      templateTimer.current = window.setTimeout(() => setTemplatePhase('idle'), 320)
    }, 140)
  }

  function focusSection(section) {
    setMobilePreviewOpen(false)
    setOpenSections((current) => ({ ...current, [section]: true }))
    focusSequence.current += 1
    setFocusRequest({ section, token: focusSequence.current })
  }

  function handlePreviewClick(event) {
    const section = event.target.closest('.resume-section')
    const sectionTitle = section?.querySelector('h2')?.textContent?.toLowerCase()
    const map = {
      'professional summary': 'summary',
      experience: 'experience',
      education: 'education',
      projects: 'projects',
      skills: 'skills',
    }
    const target = map[sectionTitle] || (event.target.closest('.resume-contact') ? 'links' : 'personal')
    focusSection(target)
  }

  return (
    <main className="builder-page">
      <header className="builder-header">
        <Brand />
        <nav className="header-actions" aria-label="Resume actions">
          <button type="button" className="chrome-button sample-button" onClick={resumeState.loadSample}>Load sample</button>
          <button type="button" className="chrome-button reset-button" onClick={() => setShowResetConfirmation(true)}>Reset</button>
          <label className="chrome-button import-button">
            Import JSON
            <input ref={fileInput} type="file" accept="application/json,.json" onChange={importData} aria-label="Import resume data from JSON file" />
          </label>
          <button type="button" className="chrome-button export-button" onClick={downloadData}>Export JSON</button>
          <button type="button" className="chrome-button pdf-button" onClick={() => window.print()}>Download PDF <span aria-hidden="true">↗</span></button>
        </nav>
      </header>

      {resumeState.storageWarning && <p className="storage-warning" role="alert">{resumeState.storageWarning}</p>}
      <section className={`completeness ${completeness === 100 ? 'is-complete' : ''}`} aria-label="Resume completeness">
        <div className="completeness-copy"><strong>{completeness === 100 ? 'That’s the whole story.' : 'A little more of your story.'}</strong><span>{completedSections} of 7 sections have content</span></div>
        <div className="progress-track" role="progressbar" aria-label="Resume completeness" aria-valuemin="0" aria-valuemax="100" aria-valuenow={completeness}>
          <span className="progress-fill" style={{ width: `${completeness}%` }} />
        </div>
        <span className="completeness-percent">{completeness}%</span>
      </section>

      {message && <p className="status-message" role="status">{message}</p>}

      <div className="builder-layout">
        <section className="editor-panel" aria-label="Resume editor">
          <div className="editor-intro">
            <h1>Build your Resume</h1>
            <p>Your changes save automatically in this browser.</p>
          </div>
          <div className="template-picker">
            <h2>Choose your paper</h2>
            <div className="paper-swatches" role="group" aria-label="Resume template">
              {[
                { id: 'classic', label: 'Classic', tone: 'stock-classic' },
                { id: 'modern', label: 'Modern', tone: 'stock-modern' },
                { id: 'compact', label: 'Compact', tone: 'stock-compact' },
              ].map((option) => <button
                type="button"
                key={option.id}
                className={`paper-swatch ${option.tone} ${resume.settings.template === option.id ? 'selected' : ''}`}
                aria-label={`${option.label} paper template`}
                aria-pressed={resume.settings.template === option.id}
                onClick={() => changeTemplate(option.id)}
              >
                <span className="swatch-sheet" aria-hidden="true"><i /><i /><i /></span>
                <span>{option.label}</span>
              </button>)}
            </div>
            <div className="fine-controls">
              <label className="field color-field">Accent color
                <input type="color" value={resume.settings.accent} onChange={(event) => resumeState.updateField('settings', 'accent', event.target.value)} />
              </label>
              <label className="field font-control">Font size <span className="range-value">{resume.settings.fontSize} pt</span>
                <input type="range" min="8" max="12" step="0.5" value={resume.settings.fontSize} onChange={(event) => resumeState.updateField('settings', 'fontSize', Number(event.target.value))} />
              </label>
            </div>
          </div>
          <ResumeForm
            resume={resume}
            actions={resumeState}
            focusRequest={focusRequest}
            openSections={openSections}
            setOpenSections={setOpenSections}
          />
        </section>

        <section className={`preview-panel ${mobilePreviewOpen ? 'mobile-preview-open' : ''}`} aria-label="Live resume preview">
          <div className="preview-toolbar">
            <div><h2>Your resume, in real time</h2><p>A4 paper · Selectable text · Click a section to edit</p></div>
            <button type="button" className="chrome-button close-preview" onClick={() => setMobilePreviewOpen(false)}>Back to editing</button>
          </div>
          <div className={`paper-stage phase-${templatePhase}`} onClick={handlePreviewClick}>
            <ResumePreview resume={resume} />
          </div>
        </section>
      </div>
      <button type="button" className="mobile-preview-button" onClick={() => setMobilePreviewOpen(true)}>Preview <span aria-hidden="true">↗</span></button>
      <p className="builder-privacy">Your data never leaves your browser.</p>
      <dialog
        ref={resetDialog}
        className="confirmation-dialog"
        aria-labelledby="reset-dialog-title"
        aria-describedby="reset-dialog-description"
        onCancel={(event) => {
          event.preventDefault()
          setShowResetConfirmation(false)
        }}
      >
        <h2 id="reset-dialog-title">Reset your resume?</h2>
        <p id="reset-dialog-description">This clears the resume saved in this browser. Export your data first if you want to keep a copy.</p>
        <div className="dialog-actions">
          <button type="button" className="chrome-button" onClick={() => setShowResetConfirmation(false)}>Keep editing</button>
          <button type="button" className="chrome-button reset-confirm-button" onClick={() => {
            resumeState.reset()
            setMessage('Resume reset.')
            setShowResetConfirmation(false)
          }}>Reset resume</button>
        </div>
      </dialog>
    </main>
  )
}
