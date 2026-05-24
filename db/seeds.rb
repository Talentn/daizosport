admin = User.find_or_create_by!(email: 'admin@daizosport.local') do |user|
  user.name = 'Admin Daizo'
  user.password = 'admin1234'
  user.password_confirmation = 'admin1234'
  user.admin = true
end

products = [
  {
    name: 'T-shirt Daizo',
    description: 'T-shirt sportif avec logo Daizo, disponible en plusieurs tailles et couleurs.',
    price_cents: 1990,
    sizes: %w[S M L XL],
    colors: ['Noir', 'Blanc', 'Rouge']
  },
  {
    name: 'Sweat à capuche Daizo',
    description: 'Sweat confortable idéal pour le sport et le quotidien.',
    price_cents: 4490,
    sizes: %w[S M L XL],
    colors: ['Noir', 'Gris', 'Bleu']
  },
  {
    name: 'Short de sport Daizo',
    description: 'Short léger et respirant pour toutes vos séances.',
    price_cents: 2990,
    sizes: %w[S M L],
    colors: ['Noir', 'Bleu']
  }
]

products.each do |product_attrs|
  product = Product.find_or_create_by!(name: product_attrs[:name]) do |record|
    record.description = product_attrs[:description]
    record.price_cents = product_attrs[:price_cents]
    record.sizes = product_attrs[:sizes]
    record.colors = product_attrs[:colors]
    record.active = true
  end

  product_attrs[:sizes].each do |size|
    product_attrs[:colors].each do |color|
      variant = product.variants.find_or_initialize_by(size: size, color: color)
      variant.stock = 12 if variant.stock.to_i.zero?
      variant.save!
    end
  end
end
