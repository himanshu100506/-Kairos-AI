import { useState, useSyncExternalStore } from 'react'

const STORAGE_KEY = 'kairos-ai-resume-v1'
const LEGACY_STORAGE_KEY = atob('Y2xlYXJmb2xpby1yZXN1bWUtdjE=')
const STORAGE_WARNING = 'Your resume is open in this tab, but changes are not being saved. Check browser storage or export your data before closing.'

function normalizeItems(items, section) {
  if (items === undefined || items === null) return []
  if (!Array.isArray(items)) throw new Error(`The ${section} section must be a list.`)
  return items.map((item, index) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      throw new Error(`The ${section} section contains an invalid entry.`)
    }
    return {
      ...item,
      id: typeof item.id === 'string' && item.id ? item.id : `${section}-${Date.now()}-${index}`,
    }
  })
}

export const emptyResume = {
  personal: { name: '', title: '', email: '', phone: '', location: '' },
  summary: '',
  education: [],
  experience: [],
  projects: [],
  skills: '',
  links: [],
  settings: { template: 'classic', accent: '#2438FF', fontSize: 10 },
}

export const sampleResume = {
  personal: {
    name: 'Jordan Davis',
    title: 'Product Designer',
    email: 'jordan.davis@email.com',
    phone: '(555) 012-3456',
    location: 'Portland, OR',
  },
  summary: 'Product designer with 6+ years of experience creating useful, thoughtful digital products. I bring research, interaction design, and cross-functional teams together to make complex ideas feel simple.',
  education: [
    { id: 'edu-1', school: 'Oregon State University', degree: 'BFA, Graphic Design', location: 'Corvallis, OR', startDate: '2013', endDate: '2017', details: '' },
  ],
  experience: [
    { id: 'exp-1', role: 'Senior Product Designer', company: 'Northstar Labs', location: 'Portland, OR', startDate: '2021', endDate: 'Present', description: 'Led end-to-end design for a customer analytics platform used by 12,000+ teams.\nPartnered with product and engineering to improve onboarding completion by 28%.' },
    { id: 'exp-2', role: 'Product Designer', company: 'Fieldwork', location: 'Remote', startDate: '2018', endDate: '2021', description: 'Designed mobile and web experiences for a suite of collaboration tools.\nEstablished a shared component library that streamlined product delivery.' },
  ],
  projects: [
    { id: 'prj-1', name: 'Open Pantry', url: 'openpantry.org', description: 'Volunteer-led resource matching local food banks with neighborhood donors.' },
  ],
  skills: 'Product strategy, User research, Interaction design, Prototyping, Accessibility, Design systems',
  links: [
    { id: 'link-1', label: 'Portfolio', url: 'jordandavis.design' },
  ],
  settings: { template: 'classic', accent: '#2438FF', fontSize: 10 },
}

function readStoredResume() {
  try {
    if (typeof window === 'undefined') return emptyResume
    const activeStored = localStorage.getItem(STORAGE_KEY)
    const isLegacyData = activeStored === null
    const stored = activeStored ?? localStorage.getItem(LEGACY_STORAGE_KEY)
    if (!stored) return emptyResume
    const parsed = JSON.parse(stored)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return emptyResume
    const resume = {
      ...emptyResume,
      ...parsed,
      personal: { ...emptyResume.personal, ...(parsed.personal || {}) },
      settings: { ...emptyResume.settings, ...(parsed.settings || {}) },
      education: normalizeItems(parsed.education, 'education'),
      experience: normalizeItems(parsed.experience, 'experience'),
      projects: normalizeItems(parsed.projects, 'projects'),
      links: normalizeItems(parsed.links, 'links'),
    }
    if (isLegacyData) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(resume))
        localStorage.removeItem(LEGACY_STORAGE_KEY)
      } catch (error) {
        console.error('Unable to migrate saved resume data to the new storage key.', error)
      }
    }
    return resume
  } catch (error) {
    console.error('Unable to read the saved resume from localStorage.', error)
    return emptyResume
  }
}

const EMPTY_STORAGE_SNAPSHOT = { ready: false, resume: emptyResume }
const storageListeners = new Set()
let storageSnapshot = EMPTY_STORAGE_SNAPSHOT

function getStorageSnapshot() {
  return typeof window === 'undefined' ? EMPTY_STORAGE_SNAPSHOT : storageSnapshot
}

function subscribeToStorage(listener) {
  if (typeof window === 'undefined') return () => {}
  storageListeners.add(listener)
  if (!storageSnapshot.ready) {
    storageSnapshot = { ready: true, resume: readStoredResume() }
    for (const notify of storageListeners) notify()
  }
  return () => storageListeners.delete(listener)
}

export function useResume() {
  const savedState = useSyncExternalStore(subscribeToStorage, getStorageSnapshot, () => EMPTY_STORAGE_SNAPSHOT)
  const [editedResume, setEditedResume] = useState(null)
  const [storageWarning, setStorageWarning] = useState('')
  const resume = editedResume ?? savedState.resume

  function persistResume(nextResume) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextResume))
      setStorageWarning('')
      return true
    } catch (error) {
      console.error('Unable to save the resume to localStorage.', error)
      setStorageWarning(STORAGE_WARNING)
      return false
    }
  }

  function updateResume(updater) {
    const nextResume = updater(editedResume ?? savedState.resume)
    setEditedResume(nextResume)
    return persistResume(nextResume)
  }

  function updateField(section, field, value) {
    updateResume((current) => section === 'personal' || section === 'settings'
      ? { ...current, [section]: { ...current[section], [field]: value } }
      : { ...current, [section]: value })
  }

  function updateItem(section, id, field, value) {
    updateResume((current) => ({
      ...current,
      [section]: current[section].map((item) => item.id === id ? { ...item, [field]: value } : item),
    }))
  }

  function addItem(section, fields) {
    updateResume((current) => ({
      ...current,
      [section]: [...current[section], { id: `${section}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, ...fields }],
    }))
  }

  function removeItem(section, id) {
    updateResume((current) => ({ ...current, [section]: current[section].filter((item) => item.id !== id) }))
  }

  function moveItem(section, id, direction) {
    updateResume((current) => {
      const items = [...current[section]]
      const index = items.findIndex((item) => item.id === id)
      const nextIndex = index + direction
      if (index < 0 || nextIndex < 0 || nextIndex >= items.length) return current
      ;[items[index], items[nextIndex]] = [items[nextIndex], items[index]]
      return { ...current, [section]: items }
    })
  }

  function replaceResume(imported) {
    if (!imported || typeof imported !== 'object' || Array.isArray(imported) ||
      !imported.personal || typeof imported.personal !== 'object' || Array.isArray(imported.personal)) {
      throw new Error('This file does not look like resume data. Choose a valid resume JSON file.')
    }
    if (imported.settings !== undefined && (!imported.settings || typeof imported.settings !== 'object' || Array.isArray(imported.settings))) {
      throw new Error('The settings section in this file is invalid.')
    }
    if (imported.summary !== undefined && typeof imported.summary !== 'string') {
      throw new Error('The summary in this file must be text.')
    }
    if (imported.skills !== undefined && typeof imported.skills !== 'string') {
      throw new Error('The skills in this file must be text.')
    }
    const nextResume = {
      ...emptyResume,
      ...imported,
      personal: { ...emptyResume.personal, ...imported.personal },
      settings: { ...emptyResume.settings, ...(imported.settings || {}) },
      education: normalizeItems(imported.education, 'education'),
      experience: normalizeItems(imported.experience, 'experience'),
      projects: normalizeItems(imported.projects, 'projects'),
      links: normalizeItems(imported.links, 'links'),
    }
    return updateResume(() => nextResume)
  }

  return {
    resume,
    storageWarning,
    updateField,
    updateItem,
    addItem,
    removeItem,
    moveItem,
    replaceResume,
    reset: () => updateResume(() => emptyResume),
    loadSample: () => updateResume(() => sampleResume),
  }
}
