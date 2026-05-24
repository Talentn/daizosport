import { useEffect, useMemo, useState } from 'react'
import { createAdminProduct, updateAdminProduct } from '../api'
import { variantKey } from '../utils/productVisual'

const emptyForm = {
  name: '',
  description: '',
  price: '',
  sizes: '',
  colors: '',
  active: true,
}

function parseList(value) {
  return value.split(',').map((item) => item.trim()).filter(Boolean)
}

function buildStockMatrix(sizes, colors, existingVariants = []) {
  const matrix = {}
  sizes.forEach((size) => {
    colors.forEach((color) => {
      const key = variantKey(size, color)
      const existing = existingVariants.find((variant) => variant.size === size && variant.color === color)
      matrix[key] = existing?.stock ?? 0
    })
  })
  return matrix
}

function groupPhotosByColor(photos = []) {
  return photos.reduce((groups, photo) => {
    if (!photo.color) return groups
    groups[photo.color] = [...(groups[photo.color] || []), photo]
    return groups
  }, {})
}

export default function AdminProductForm({ product, onSave, onCancel }) {
  const [form, setForm] = useState(emptyForm)
  const [pendingByColor, setPendingByColor] = useState({})
  const [pendingPreviewUrls, setPendingPreviewUrls] = useState({})
  const [purgePhotoIds, setPurgePhotoIds] = useState([])
  const [stockMatrix, setStockMatrix] = useState({})
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const sizes = useMemo(() => parseList(form.sizes), [form.sizes])
  const colors = useMemo(() => parseList(form.colors), [form.colors])

  useEffect(() => {
    if (!product) {
      setForm(emptyForm)
      setPendingByColor({})
      setPendingPreviewUrls({})
      setPurgePhotoIds([])
      setStockMatrix({})
      return
    }

    setForm({
      name: product.name,
      description: product.description,
      price: (product.price_cents / 100).toFixed(3),
      sizes: (product.sizes || []).join(', '),
      colors: (product.colors || []).join(', '),
      active: product.active,
    })
    setPendingByColor({})
    setPendingPreviewUrls({})
    setPurgePhotoIds([])
    setStockMatrix(buildStockMatrix(product.sizes || [], product.colors || [], product.variants || []))
  }, [product])

  useEffect(() => {
    setStockMatrix((current) => buildStockMatrix(sizes, colors, Object.entries(current).map(([key, stock]) => {
      const [size, color] = key.split('|')
      return { size, color, stock }
    })))
  }, [form.sizes, form.colors])

  useEffect(() => {
    const toRevoke = []
    const map = {}
    Object.entries(pendingByColor).forEach(([color, files]) => {
      map[color] = (files || []).map((file) => {
        const url = URL.createObjectURL(file)
        toRevoke.push(url)
        return url
      })
    })
    setPendingPreviewUrls(map)
    return () => {
      toRevoke.forEach((u) => URL.revokeObjectURL(u))
    }
  }, [pendingByColor])

  const photosByColor = groupPhotosByColor(product?.photos || [])
  const visiblePhotosByColor = Object.fromEntries(
    Object.entries(photosByColor).map(([color, photos]) => [
      color,
      photos.filter((photo) => !purgePhotoIds.includes(photo.id)),
    ])
  )

  const addPendingFiles = (color, files) => {
    const list = Array.from(files || []).filter(Boolean)
    if (!list.length) return
    setPendingByColor((current) => ({
      ...current,
      [color]: [...(current[color] || []), ...list],
    }))
  }

  const removePendingAtIndex = (color, index) => {
    setPendingByColor((current) => ({
      ...current,
      [color]: (current[color] || []).filter((_, i) => i !== index),
    }))
  }

  const togglePurgePhoto = (photoId) => {
    setPurgePhotoIds((current) =>
      current.includes(photoId) ? current.filter((id) => id !== photoId) : [...current, photoId]
    )
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSaving(true)

    if (!form.name || !form.description || !form.price) {
      setError('Nom, description et prix sont obligatoires.')
      setSaving(false)
      return
    }

    if (sizes.length === 0 || colors.length === 0) {
      setError('Ajoutez au moins une taille et une couleur (séparées par des virgules).')
      setSaving(false)
      return
    }

    const missingPhotoColors = colors.filter((color) => {
      const hasExisting = (visiblePhotosByColor[color] || []).length > 0
      const hasNew = ((pendingByColor[color] || []).length > 0)
      return !hasExisting && !hasNew
    })

    if (missingPhotoColors.length > 0) {
      setError(`Ajoutez au moins une photo pour chaque couleur : ${missingPhotoColors.join(', ')}`)
      setSaving(false)
      return
    }

    const formData = new FormData()
    formData.append('product[name]', form.name)
    formData.append('product[description]', form.description)
    formData.append('product[price_cents]', Math.round(parseFloat(form.price) * 100))
    formData.append('product[active]', form.active ? '1' : '0')
    sizes.forEach((size) => formData.append('product[sizes][]', size))
    colors.forEach((color) => formData.append('product[colors][]', color))

    colors.forEach((color) => {
      (pendingByColor[color] || []).forEach((file) => {
        formData.append('product[photos][]', file)
        formData.append('photo_colors[]', color)
      })
    })

    purgePhotoIds.forEach((id) => formData.append('purge_photo_ids[]', id))

    sizes.forEach((size) => {
      colors.forEach((color) => {
        formData.append('product[variants][][size]', size)
        formData.append('product[variants][][color]', color)
        formData.append('product[variants][][stock]', stockMatrix[variantKey(size, color)] ?? 0)
      })
    })

    try {
      if (product) {
        await updateAdminProduct(product.id, formData)
      } else {
        await createAdminProduct(formData)
      }
      onSave()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="admin-product-form" onSubmit={handleSubmit}>
      <h3>{product ? 'Modifier le produit' : 'Nouveau produit'}</h3>

      <label>
        Nom
        <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
      </label>

      <label>
        Description
        <textarea rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
      </label>

      <label>
        Prix (TND)
        <input type="number" min="0" step="0.001" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
      </label>

      <label>
        Tailles (séparées par des virgules)
        <input type="text" placeholder="S, M, L, XL" value={form.sizes} onChange={(e) => setForm({ ...form, sizes: e.target.value })} required />
      </label>

      <label>
        Couleurs (séparées par des virgules)
        <input type="text" placeholder="Noir, Blanc, Rouge" value={form.colors} onChange={(e) => setForm({ ...form, colors: e.target.value })} required />
      </label>

      <label className="admin-checkbox">
        <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />
        Produit actif (visible en boutique)
      </label>

      {colors.length > 0 && (
        <div className="admin-photo-section">
          <span className="admin-photo-section__label">Photos par couleur (une ou plusieurs par couleur)</span>
          <p className="admin-photo-hint muted">Minimum une image par couleur. Vous pouvez en ajouter plusieurs ; la galerie sur la fiche produit les affichera toutes.</p>
          <div className="admin-color-photos">
            {colors.map((color) => (
              <div key={color} className="admin-color-photo">
                <strong>{color}</strong>
                <div className="admin-color-photo__grid">
                  {(visiblePhotosByColor[color] || []).map((photo) => (
                    <div key={photo.id} className="admin-photo-thumb">
                      <img src={photo.url} alt={`${color}`} />
                      <button type="button" className="admin-photo-remove" onClick={() => togglePurgePhoto(photo.id)}>
                        Supprimer
                      </button>
                    </div>
                  ))}
                  {(pendingPreviewUrls[color] || []).map((src, index) => (
                    <div key={`pending-${color}-${index}`} className="admin-photo-thumb admin-photo-thumb--new">
                      <img src={src} alt={`Nouvelle ${index + 1}`} />
                      <button type="button" className="admin-photo-remove" onClick={() => removePendingAtIndex(color, index)}>
                        Retirer
                      </button>
                    </div>
                  ))}
                </div>
                <label className="admin-photo-upload">
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => {
                      addPendingFiles(color, e.target.files)
                      e.target.value = ''
                    }}
                  />
                  <span>Ajouter des photos</span>
                </label>
              </div>
            ))}
          </div>
        </div>
      )}

      {sizes.length > 0 && colors.length > 0 && (
        <div className="admin-stock-section">
          <span className="admin-photo-section__label">Gestion de stock</span>
          <div className="admin-stock-table-wrap">
            <table className="admin-stock-table">
              <thead>
                <tr>
                  <th>Taille</th>
                  {colors.map((color) => (
                    <th key={color}>{color}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sizes.map((size) => (
                  <tr key={size}>
                    <td>{size}</td>
                    {colors.map((color) => {
                      const key = variantKey(size, color)
                      return (
                        <td key={key}>
                          <input
                            type="number"
                            min="0"
                            value={stockMatrix[key] ?? 0}
                            onChange={(e) => setStockMatrix({ ...stockMatrix, [key]: Math.max(0, parseInt(e.target.value, 10) || 0) })}
                          />
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {error && <p className="message error">{error}</p>}

      <div className="admin-form-actions">
        <button type="submit" className="button" disabled={saving}>
          {saving ? 'Enregistrement...' : product ? 'Mettre à jour' : 'Créer le produit'}
        </button>
        <button type="button" className="button-outline" onClick={onCancel}>
          Annuler
        </button>
      </div>
    </form>
  )
}
