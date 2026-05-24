class Product < ApplicationRecord
  has_many_attached :photos
  has_many :variants, class_name: 'ProductVariant', dependent: :destroy

  validates :name, :description, :price_cents, presence: true
  validates :price_cents, numericality: { only_integer: true, greater_than_or_equal_to: 0 }
  validate :sizes_and_colors_present

  def price
    price_cents.to_f / 100
  end

  def stock_for(size, color)
    variants.find_by(size: size, color: color)&.stock.to_i
  end

  def photos_for_color(color)
    photos.attachments.select { |attachment| attachment.blob.metadata['color'] == color }
  end

  private

  def sizes_and_colors_present
    errors.add(:sizes, 'doit contenir au moins une taille') if Array(sizes).empty?
    errors.add(:colors, 'doit contenir au moins une couleur') if Array(colors).empty?
  end
end
