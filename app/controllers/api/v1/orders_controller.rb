module Api
  module V1
    class OrdersController < BaseController
      before_action :authenticate_user!, only: %i[index show]

      def index
        orders = current_user.orders.order(created_at: :desc).includes(:order_items)
        render json: orders.as_json(include: { order_items: { only: %i[id product_id product_name quantity size color unit_price_cents] } }, only: %i[id status guest_email total_cents created_at])
      end

      def show
        order = current_user.orders.find(params[:id])
        render json: order.as_json(include: { order_items: { only: %i[id product_id product_name quantity size color unit_price_cents] } }, only: %i[id status guest_email total_cents first_name last_name address city zip phone created_at])
      end

      def create
        order = Order.new(order_params)
        order.user = current_user if current_user
        order.status = 'en_attente'

        build_items(order)

        if order.order_items.empty?
          render json: { error: 'Le panier est vide' }, status: :unprocessable_entity
          return
        end

        stock_error = validate_stock(order)
        if stock_error
          render json: { error: stock_error }, status: :unprocessable_entity
          return
        end

        order.total_cents = order.order_items.sum(&:unit_price_cents)

        Order.transaction do
          order.save!
          decrement_stock!(order)
        end

        render json: order.as_json(include: { order_items: { only: %i[id product_id product_name quantity size color unit_price_cents] } }, only: %i[id status guest_email total_cents first_name last_name address city zip phone created_at]), status: :created
      rescue ActiveRecord::RecordInvalid => e
        render json: { error: e.record.errors.full_messages.join(', ') }, status: :unprocessable_entity
      end

      private

      def build_items(order)
        items_params.each do |item_data|
          product = Product.includes(:variants).find_by(id: item_data[:product_id])
          next unless product

          order.order_items.build(
            product: product,
            product_name: product.name,
            quantity: item_data[:quantity].to_i.clamp(1, 99),
            size: item_data[:size].presence || product.sizes.first,
            color: item_data[:color].presence || product.colors.first,
            unit_price_cents: product.price_cents * item_data[:quantity].to_i,
          )
        end
      end

      def validate_stock(order)
        order.order_items.each do |item|
          product = item.product
          next unless product

          available = product.stock_for(item.size, item.color)
          next if available >= item.quantity

          return "Stock insuffisant pour #{product.name} (#{item.size}, #{item.color}). Disponible : #{available}"
        end
        nil
      end

      def decrement_stock!(order)
        order.order_items.each do |item|
          product = item.product
          next unless product

          variant = product.variants.lock.find_by!(size: item.size, color: item.color)
          variant.update!(stock: variant.stock - item.quantity)
        end
      end

      def order_params
        params.require(:order).permit(:guest_email, :first_name, :last_name, :address, :city, :zip, :phone)
      end

      def items_params
        params.require(:items).map do |item|
          item.permit(:product_id, :quantity, :size, :color)
        end
      end
    end
  end
end
