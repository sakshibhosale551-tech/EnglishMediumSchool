import { useLayoutEffect } from 'react'

const revealSelector = [
  '[data-reveal]',
  '[data-reveal-image]',
  '.page-transition > section:not(.hero)',
  '.page-transition .about-story-image',
  '.page-transition .facility-photo-strip',
  '.page-transition .facility-image-grid figure',
  '.page-transition .full-gallery-item',
  '.page-transition .teacher-card',
  '.page-transition .academic-card',
  '.page-transition .facility-card',
  '.page-transition .program-card',
  '.page-transition .gallery-tile',
  '.page-transition .activity-row',
  '.page-transition .home-teacher-card',
  '.site-footer',
  '.admin-page .admin-login',
  '.admin-page .admin-main > h1',
  '.admin-page .admin-main > p',
  '.admin-page .admin-tabs',
  '.admin-page .admin-main > section',
  '.admin-page .admin-content-manager',
  '.admin-page .admin-media-upload',
  '.admin-page .admin-media-card',
  '.admin-page .admin-list article',
  '.admin-page .admin-add-form',
].join(',')

export function useScrollReveals(routeKey: string) {
  useLayoutEffect(() => {
    const prefersReducedMotion = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      document.querySelectorAll<HTMLElement>(revealSelector).forEach((element) => {
        element.classList.remove('motion-pending')
        element.classList.add('is-entered')
      })
      return
    }

    const observedTargets = new Set<HTMLElement>()
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('is-entered')
        observer.unobserve(entry.target)
      })
    }, { threshold: 0.12, rootMargin: '0px 0px -4% 0px' })

    const observeTarget = (element: HTMLElement) => {
      if (element.classList.contains('is-entered') || element.classList.contains('motion-pending')) return
      element.classList.add('motion-pending')
      observer.observe(element)
      observedTargets.add(element)
    }
    const scanNode = (node: Node) => {
      if (!(node instanceof Element)) return
      if (node.matches(revealSelector)) observeTarget(node as HTMLElement)
      node.querySelectorAll<HTMLElement>(revealSelector).forEach(observeTarget)
    }

    document.querySelectorAll<HTMLElement>(revealSelector).forEach(observeTarget)
    const mutationObserver = new MutationObserver((records) => {
      records.forEach((record) => record.addedNodes.forEach(scanNode))
    })
    document.querySelectorAll('.page-transition, .site-footer, .admin-page').forEach((root) => {
      mutationObserver.observe(root, { childList: true, subtree: true })
    })

    return () => {
      observer.disconnect()
      mutationObserver.disconnect()
      observedTargets.forEach((element) => {
        if (!element.classList.contains('is-entered')) element.classList.remove('motion-pending')
      })
    }
  }, [routeKey])
}
