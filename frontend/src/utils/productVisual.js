export function getProductVisual(name = '') {
  const key = name.toLowerCase()
  if (key.includes('t-shirt') || key.includes('tshirt')) return 'tshirt'
  if (key.includes('sweat') || key.includes('hoodie') || key.includes('capuche')) return 'hoodie'
  if (key.includes('short')) return 'shorts'
  if (key.includes('chaussure') || key.includes('basket')) return 'shoes'
  return 'default'
}

export function formatPrice(millimes) {
  return `${(millimes / 100).toFixed(3).replace('.', ',')} TND`
}

export function variantKey(size, color) {
  return `${size}|${color}`
}

export function getPhotosForColor(product, color) {
  const photos = (product.photos || []).filter((photo) => photo.color === color)
  if (photos.length > 0) return photos
  return product.photos || []
}

export function getStock(product, size, color) {
  const variant = (product.variants || []).find((entry) => entry.size === size && entry.color === color)
  return variant?.stock ?? 0
}

export function getTotalStock(product) {
  return (product.variants || []).reduce((sum, variant) => sum + variant.stock, 0)
}

export function colorHasPhoto(product, color) {
  return (product.photos || []).some((photo) => photo.color === color)
}
