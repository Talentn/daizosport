class ProductVariant < ApplicationRecord
  belongs_to :product

  validates :size, :color, presence: true
  validates :stock, numericality: { only_integer: true, greater_than_or_equal_to: 0 }
  validates :color, uniqueness: { scope: %i[product_id size], message: 'déjà définie pour cette taille' }
end
