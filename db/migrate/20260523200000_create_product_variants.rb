class CreateProductVariants < ActiveRecord::Migration[8.1]
  def change
    create_table :product_variants do |t|
      t.references :product, null: false, foreign_key: true
      t.string :size, null: false
      t.string :color, null: false
      t.integer :stock, null: false, default: 0

      t.timestamps
    end

    add_index :product_variants, %i[product_id size color], unique: true
  end
end
