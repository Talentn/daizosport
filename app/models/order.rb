class Order < ApplicationRecord
  belongs_to :user, optional: true
  has_many :order_items, dependent: :destroy

  enum :status, { en_attente: 'en_attente', confirme: 'confirme', livre: 'livre' }, suffix: true

  validates :guest_email, presence: true, unless: -> { user.present? }
  validates :first_name, :last_name, :address, :city, :zip, :phone, presence: true
  validates :status, presence: true
end
