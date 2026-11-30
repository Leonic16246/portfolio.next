import { describe, expect, it } from 'vitest'
import { toProject, type ProjectDoc } from './project-docs'

const doc: ProjectDoc = {
  title: 'Quarter',
  description: 'A hackathon project',
  skills: ['Next.js', 'WEB3'],
  source: 'https://github.com/example/quarter',
  image: { url: '/payload-api/media/file/q.png?prefix=payload%2Fmedia' },
}

describe('toProject', () => {
  it('maps a project to what the projects page shows', () => {
    expect(toProject(doc)).toEqual({
      title: 'Quarter',
      imgsrc: '/payload-api/media/file/q.png?prefix=payload%2Fmedia',
      desc: 'A hackathon project',
      skills: ['Next.js', 'WEB3'],
      source: 'https://github.com/example/quarter',
    })
  })

  it('has no image when the project has none', () => {
    expect(toProject({ ...doc, image: null }).imgsrc).toBeNull()
    expect(toProject({ ...doc, image: undefined }).imgsrc).toBeNull()
  })

  it('has no image when its media doc was not populated or has no address', () => {
    expect(toProject({ ...doc, image: 4 }).imgsrc).toBeNull()
    expect(toProject({ ...doc, image: {} }).imgsrc).toBeNull()
  })

  it('turns missing skills and source into an empty list and empty text', () => {
    const project = toProject({ ...doc, skills: null, source: undefined })
    expect(project.skills).toEqual([])
    expect(project.source).toBe('')
  })
})
