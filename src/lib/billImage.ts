export async function createBillImage(element: HTMLElement, fileName = 'masis-electrical-bill.png'): Promise<File> {
  const { toBlob } = await import('html-to-image')
  await document.fonts.ready
  await Promise.all(Array.from(element.querySelectorAll('img'), (image) => image.decode()))

  const width = element.offsetWidth
  const height = element.offsetHeight

  // Fit larger bills within a mobile-friendly canvas size while retaining the full page.
  const pixelRatio = Math.min(2, Math.sqrt(16_000_000 / (width * height)))
  const blob = await toBlob(element, {
    width,
    height,
    pixelRatio,
    backgroundColor: '#ffffff',
    preferredFontFormat: 'woff2',
  })

  if (!blob || blob.size === 0) throw new Error('Bill image could not be created.')

  return new File([blob], fileName, { type: 'image/png' })
}

export function downloadBillImage(file: File) {
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = file.name
  document.body.appendChild(link)
  try {
    link.click()
  } finally {
    link.remove()
    // Give mobile browsers time to read the file before releasing its URL.
    window.setTimeout(() => URL.revokeObjectURL(url), 30_000)
  }
}
