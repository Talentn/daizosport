module Api
  module V1
    class ProductsController < BaseController
      include ProductSerializable

      skip_before_action :authenticate_user!, only: %i[index show]

      def index
        products = Product.where(active: true).with_attached_photos.includes(:variants).order(created_at: :asc)
        render json: products.map { |product| product_json(product) }
      end

      def show
        product = Product.with_attached_photos.includes(:variants).find(params[:id])
        render json: product_json(product)
      end
    end
  end
end
