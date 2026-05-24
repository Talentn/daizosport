class CreateEcommerceTables < ActiveRecord::Migration[8.1]
  def change
    create_table :users do |t|
      t.string :name, null: false
      t.string :email, null: false, index: { unique: true }
      t.string :password_digest, null: false
      t.boolean :admin, default: false, null: false

      t.timestamps
    end

    create_table :products do |t|
      t.string :name, null: false
      t.text :description, null: false
      t.integer :price_cents, null: false, default: 0
      t.json :sizes, default: []
      t.json :colors, default: []
      t.boolean :active, default: true, null: false

      t.timestamps
    end

    create_table :orders do |t|
      t.references :user, foreign_key: true
      t.string :guest_email
      t.string :status, null: false, default: 'en_attente'
      t.integer :total_cents, null: false, default: 0
      t.string :first_name, null: false
      t.string :last_name, null: false
      t.string :address, null: false
      t.string :city, null: false
      t.string :zip, null: false
      t.string :phone, null: false

      t.timestamps
    end

    create_table :order_items do |t|
      t.references :order, foreign_key: true, null: false
      t.references :product, foreign_key: true
      t.string :product_name, null: false
      t.integer :quantity, null: false, default: 1
      t.string :size, null: false
      t.string :color, null: false
      t.integer :unit_price_cents, null: false, default: 0

      t.timestamps
    end
  end
end
