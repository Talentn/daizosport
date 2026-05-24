module Api
  module V1
    module Admin
      class ProductsController < BaseController
        include ProductSerializable

        before_action :ensure_admin!
        before_action :set_product, only: %i[show update destroy]

        def index
          products = Product.with_attached_photos.includes(:variants).order(created_at: :desc)
          render json: products.map { |product| product_json(product) }
        end

        def show
          render json: product_json(@product)
        end

        def create
          product = Product.new(normalized_product_params)

          ActiveRecord::Base.transaction do
            attach_color_photos(product)
            product.save!
            sync_variants!(product)
          end

          render json: product_json(product.reload), status: :created
        rescue ActiveRecord::RecordInvalid => e
          render json: { error: e.record.errors.full_messages.join(', ') }, status: :unprocessable_entity
        rescue StandardError => e
          render json: { error: e.message }, status: :unprocessable_entity
        end

        def update
          ActiveRecord::Base.transaction do
            purge_photos
            attach_color_photos(@product)
            @product.update!(normalized_product_params)
            sync_variants!(@product)
          end

          render json: product_json(@product.reload)
        rescue ActiveRecord::RecordInvalid => e
          render json: { error: e.record.errors.full_messages.join(', ') }, status: :unprocessable_entity
        rescue StandardError => e
          render json: { error: e.message }, status: :unprocessable_entity
        end

        def destroy
          @product.destroy
          head :no_content
        end

        private

        def set_product
          @product = Product.with_attached_photos.includes(:variants).find(params[:id])
        end

        def ensure_admin!
          render json: { error: 'Accès admin requis' }, status: :forbidden unless current_user&.admin?
        end

        def normalized_product_params
          permitted = params.require(:product).permit(:name, :description, :price_cents, :active, sizes: [], colors: [], photos: [])
          permitted[:sizes] = normalize_list(permitted[:sizes])
          permitted[:colors] = normalize_list(permitted[:colors])
          permitted.except(:photos)
        end

        def normalize_list(values)
          Array(values).flat_map { |value| value.to_s.split(',') }.map(&:strip).reject(&:blank?).uniq
        end

        def attach_color_photos(product)
          photos = Array(params.dig(:product, :photos)).select(&:present?)
          colors = Array(params[:photo_colors]).map(&:to_s).map(&:strip)
          return if photos.empty?

          photos.each_with_index do |photo, index|
            color = colors[index]
            next if color.blank?

            product.photos.attach(io: photo, filename: photo.original_filename, metadata: { color: color })
          end
        end

        def purge_photos
          ids = Array(params[:purge_photo_ids]).map(&:to_i).reject(&:zero?)
          return if ids.blank?

          @product.photos.attachments.where(id: ids).each(&:purge)
        end

        def sync_variants!(product)
          variants_data = variants_params
          seen_keys = []

          variants_data.each do |variant_data|
            size = variant_data[:size].to_s.strip
            color = variant_data[:color].to_s.strip
            stock = variant_data[:stock].to_i.clamp(0, 99_999)
            next if size.blank? || color.blank?

            seen_keys << [size, color]
            variant = product.variants.find_or_initialize_by(size: size, color: color)
            variant.stock = stock
            variant.save!
          end

          product.variants.where.not([:size, :color] => seen_keys).destroy_all
        end

        def variants_params
          Array(params.dig(:product, :variants)).map do |variant|
            variant.permit(:size, :color, :stock)
          end
        end
      end
    end
  end
end
