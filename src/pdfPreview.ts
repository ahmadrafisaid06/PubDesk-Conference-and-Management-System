import './pdfPreview.css'
import * as pdfjsLib from 'pdfjs-dist'
import type { PDFDocumentProxy } from 'pdfjs-dist'
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import { getAuthHeaders, appendAuthTokenToUrl } from './authSession'
import { resolveApiUrl } from './api'

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl

interface ViewerState {
  url: string
  zoom: number
  renderToken: number
  lastWidth: number
  pdfDoc: PDFDocumentProxy | null
  observer?: ResizeObserver
}

const viewerStateMap = new WeakMap<HTMLElement, ViewerState>()

function escapeAttr(val: string): string {
  return val.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

/**
 * Hydrate all `.pdf-canvas-viewer[data-pdf-url]` containers using pdf.js canvas rendering
 * so PDFs display crisply and full-width across desktop, tablet, and mobile browsers.
 */
export function hydratePdfPreviewContainers(root: ParentNode = document): void {
  const containers = Array.from(root.querySelectorAll<HTMLElement>('.pdf-canvas-viewer[data-pdf-url]'))
  for (const container of containers) {
    const rawUrl = container.getAttribute('data-pdf-url') || ''
    if (!rawUrl) continue
    const url = resolveApiUrl(rawUrl)
    const existing = viewerStateMap.get(container)
    if (existing && existing.url === url && container.dataset.hydrated === '1') {
      continue
    }
    initSinglePdfViewer(container, url)
  }
}

function initSinglePdfViewer(container: HTMLElement, url: string): void {
  const prevState = viewerStateMap.get(container)
  prevState?.observer?.disconnect()

  const state: ViewerState = {
    url,
    zoom: 1,
    renderToken: 0,
    lastWidth: 0,
    pdfDoc: null,
  }
  viewerStateMap.set(container, state)
  container.dataset.hydrated = '1'

  const newTabUrl = appendAuthTokenToUrl(url)
  container.innerHTML = `
    <div class="pdf-canvas-toolbar">
      <span class="pdf-toolbar-info" data-role="info">Memuat PDF...</span>
      <div class="pdf-toolbar-actions">
        <button type="button" class="pdf-tool-btn" data-role="zoom-out" title="Perkecil">−</button>
        <span class="pdf-zoom-label" data-role="zoom-label">Fit</span>
        <button type="button" class="pdf-tool-btn" data-role="zoom-in" title="Perbesar">+</button>
        <button type="button" class="pdf-tool-btn" data-role="zoom-reset" title="Sesuaikan Lebar">Fit</button>
        <a href="${escapeAttr(newTabUrl)}" target="_blank" rel="noopener" class="pdf-tool-btn" title="Buka PDF di Tab Baru">Tab Baru</a>
      </div>
    </div>
    <div class="pdf-canvas-pages" data-role="pages">
      <div class="pdf-status-card">Memuat pratinjau dokumen PDF...</div>
    </div>
  `

  const infoEl = container.querySelector<HTMLElement>('[data-role="info"]')
  const zoomLabelEl = container.querySelector<HTMLElement>('[data-role="zoom-label"]')
  const zoomOutBtn = container.querySelector<HTMLButtonElement>('[data-role="zoom-out"]')
  const zoomInBtn = container.querySelector<HTMLButtonElement>('[data-role="zoom-in"]')
  const zoomResetBtn = container.querySelector<HTMLButtonElement>('[data-role="zoom-reset"]')
  const pagesEl = container.querySelector<HTMLElement>('[data-role="pages"]')
  if (!pagesEl) return

  const updateToolbar = () => {
    if (zoomLabelEl) {
      zoomLabelEl.textContent = state.zoom === 1 ? 'Fit' : `${Math.round(state.zoom * 100)}%`
    }
    if (zoomOutBtn) zoomOutBtn.disabled = state.zoom <= 0.65
    if (zoomInBtn) zoomInBtn.disabled = state.zoom >= 2.2
  }

  const renderPages = async () => {
    if (!container.isConnected || !state.pdfDoc) return
    const token = ++state.renderToken
    const doc = state.pdfDoc
    const style = window.getComputedStyle(pagesEl)
    const padX = (parseFloat(style.paddingLeft) || 0) + (parseFloat(style.paddingRight) || 0)
    const rawAvailable = pagesEl.clientWidth - padX
    if (rawAvailable <= 0) return

    const targetBaseWidth = Math.min(Math.max(160, rawAvailable), 820)
    state.lastWidth = pagesEl.clientWidth

    if (infoEl) infoEl.textContent = `${doc.numPages} Halaman`
    updateToolbar()

    const dpr = Math.min(window.devicePixelRatio || 1, 2.5)
    pagesEl.innerHTML = ''

    for (let pageNum = 1; pageNum <= doc.numPages; pageNum++) {
      if (token !== state.renderToken || !container.isConnected) return
      const page = await doc.getPage(pageNum)
      if (token !== state.renderToken || !container.isConnected) return

      const baseVp = page.getViewport({ scale: 1 })
      const cssScale = (targetBaseWidth / baseVp.width) * state.zoom
      const cssVp = page.getViewport({ scale: cssScale })

      const sheet = document.createElement('div')
      sheet.className = 'pdf-page-sheet'

      const canvas = document.createElement('canvas')
      canvas.className = 'pdf-canvas-page'
      canvas.width = Math.max(1, Math.floor(cssVp.width * dpr))
      canvas.height = Math.max(1, Math.floor(cssVp.height * dpr))
      canvas.style.width = `${Math.floor(cssVp.width)}px`
      canvas.style.height = `${Math.floor(cssVp.height)}px`

      const badge = document.createElement('span')
      badge.className = 'pdf-page-badge'
      badge.textContent = `${pageNum} / ${doc.numPages}`

      sheet.appendChild(canvas)
      sheet.appendChild(badge)
      pagesEl.appendChild(sheet)

      const ctx = canvas.getContext('2d')
      if (!ctx) continue

      const renderTask = page.render({
        canvas,
        canvasContext: ctx,
        viewport: cssVp,
        transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : undefined,
      })
      await renderTask.promise
    }
  }

  zoomOutBtn?.addEventListener('click', () => {
    state.zoom = Math.max(0.6, Math.round((state.zoom - 0.2) * 10) / 10)
    void renderPages()
  })
  zoomInBtn?.addEventListener('click', () => {
    state.zoom = Math.min(2.2, Math.round((state.zoom + 0.2) * 10) / 10)
    void renderPages()
  })
  zoomResetBtn?.addEventListener('click', () => {
    if (state.zoom === 1) return
    state.zoom = 1
    void renderPages()
  })

  if (typeof ResizeObserver !== 'undefined') {
    let resizeTimer: number | null = null
    const ro = new ResizeObserver(() => {
      if (!container.isConnected || !state.pdfDoc) return
      const nextWidth = pagesEl.clientWidth
      if (nextWidth > 0 && Math.abs(nextWidth - state.lastWidth) > 14) {
        if (resizeTimer) window.clearTimeout(resizeTimer)
        resizeTimer = window.setTimeout(() => {
          void renderPages()
        }, 120)
      }
    })
    ro.observe(pagesEl)
    state.observer = ro
  }

  const httpHeaders = getAuthHeaders()
  const loadingTask = pdfjsLib.getDocument({
    url,
    ...(Object.keys(httpHeaders).length > 0 ? { httpHeaders } : {}),
  })
  loadingTask.promise
    .then(async (doc) => {
      if (!container.isConnected || viewerStateMap.get(container) !== state) return
      state.pdfDoc = doc
      await renderPages()
    })
    .catch(() => {
      if (!container.isConnected || viewerStateMap.get(container) !== state) return
      if (infoEl) infoEl.textContent = 'Pratinjau Gagal Dimuat'
      pagesEl.innerHTML = `
        <div class="pdf-status-card">
          <div>Pratinjau PDF tidak dapat dirender langsung untuk berkas ini.</div>
          <a href="${escapeAttr(newTabUrl)}" target="_blank" rel="noopener">Buka PDF di Tab Baru</a>
        </div>
      `
    })
}
