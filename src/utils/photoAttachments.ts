export const MAX_PHOTOS = 5
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024
export const MAX_TOTAL_BYTES = 15 * 1024 * 1024

export type PhotoAttachment = { content: string; name: string }

export function photoSelectionError(files: File[]): string | null {
  if (files.length > MAX_PHOTOS) return `You can attach up to ${MAX_PHOTOS} photos.`
  const oversized = files.find((file) => file.size > MAX_PHOTO_BYTES)
  if (oversized) return `"${oversized.name}" exceeds the 5 MB per-photo limit.`
  const totalSize = files.reduce((sum, file) => sum + file.size, 0)
  if (totalSize > MAX_TOTAL_BYTES) {
    return 'Total photo size exceeds 15 MB. Please reduce the number of photos.'
  }
  return null
}

export function fileToBase64(file: File): Promise<PhotoAttachment> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const dataUrl = reader.result as string
      const content = dataUrl.split(',')[1] ?? ''
      resolve({ content, name: file.name })
    }
    reader.onerror = () => reject(new Error(`Failed to read ${file.name}`))
    reader.readAsDataURL(file)
  })
}

export function filesToPhotoAttachments(files: File[]): Promise<PhotoAttachment[]> {
  return Promise.all(files.map(fileToBase64))
}

export type PhotoPicker = { getFiles: () => File[] }

export function bindPhotoPickerByPrefix(prefix: string): PhotoPicker {
  const button = document.getElementById(`${prefix}-photos-btn`) as HTMLButtonElement | null
  const input = document.getElementById(`${prefix}-photos-input`) as HTMLInputElement | null
  const previews = document.getElementById(`${prefix}-photos-previews`)
  const errorEl = document.getElementById(`${prefix}-photos-error`)

  let selectedFiles: File[] = []

  function showError(message: string) {
    if (!errorEl) return
    errorEl.textContent = message
    errorEl.style.display = 'block'
  }

  function clearError() {
    if (!errorEl) return
    errorEl.textContent = ''
    errorEl.style.display = 'none'
  }

  function renderPreviews() {
    if (!previews) return
    if (selectedFiles.length === 0) {
      previews.style.display = 'none'
      previews.replaceChildren()
      return
    }
    previews.style.display = 'flex'
    previews.replaceChildren()
    selectedFiles.forEach((file, idx) => {
      const thumb = document.createElement('div')
      thumb.className = 'hfo-photo-thumb'

      const img = document.createElement('img')
      img.src = URL.createObjectURL(file)
      img.alt = file.name
      img.onload = () => URL.revokeObjectURL(img.src)

      const removeBtn = document.createElement('button')
      removeBtn.type = 'button'
      removeBtn.className = 'hfo-photo-remove'
      removeBtn.setAttribute('aria-label', `Remove ${file.name}`)
      removeBtn.textContent = '×'
      removeBtn.addEventListener('click', () => {
        selectedFiles = selectedFiles.filter((_, i) => i !== idx)
        clearError()
        renderPreviews()
      })

      thumb.append(img, removeBtn)
      previews.append(thumb)
    })
  }

  button?.addEventListener('click', () => input?.click())

  input?.addEventListener('change', () => {
    if (!input) return
    clearError()
    const incoming = Array.from(input.files ?? [])
    const merged = [...selectedFiles, ...incoming]
    const error = photoSelectionError(merged)
    if (error) {
      showError(error)
      input.value = ''
      return
    }
    selectedFiles = merged
    input.value = ''
    renderPreviews()
  })

  return { getFiles: () => selectedFiles }
}
