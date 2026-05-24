module ProductSerializable
  extend ActiveSupport::Concern
  include Rails.application.routes.url_helpers

  private

  def product_json(product)
    {
      id: product.id,
      name: product.name,
      description: product.description,
      price_cents: product.price_cents,
      sizes: product.sizes || [],
      colors: product.colors || [],
      active: product.active,
      photos: product_photos_json(product),
      variants: product_variants_json(product),
      created_at: product.created_at
    }
  end

  def product_photos_json(product)
    return [] unless product.photos.attached?

    product.photos.attachments.map do |attachment|
      blob = attachment.blob
      {
        id: attachment.id,
        url: rails_blob_url(blob, only_path: false),
        filename: blob.filename.to_s,
        color: blob.metadata['color']
      }
    end
  end

  def product_variants_json(product)
    product.variants.map do |variant|
      {
        size: variant.size,
        color: variant.color,
        stock: variant.stock
      }
    end
  end
end
