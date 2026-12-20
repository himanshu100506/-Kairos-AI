import ResumeTemplate from '../templates/ResumeTemplate.jsx'

export default function ResumePreview({ resume }) {
  return (
    <div className={`resume-paper template-${resume.settings.template}`} style={{ '--resume-accent': resume.settings.accent, '--resume-font-size': `${resume.settings.fontSize}pt` }}>
      <ResumeTemplate resume={resume} />
    </div>
  )
}
