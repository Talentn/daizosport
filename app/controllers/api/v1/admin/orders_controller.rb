module Api
  module V1
    module Admin
      class OrdersController < BaseController
        before_action :authenticate_user!
        before_action :ensure_admin!

        def index
          orders = Order.order(created_at: :desc).includes(:order_items)
          render json: orders.as_json(include: { order_items: { only: %i[id product_id product_name quantity size color unit_price_cents] } }, only: %i[id status guest_email total_cents first_name last_name address city zip phone created_at])
        end

        def update
          order = Order.find(params[:id])
          if order.update(status: params.require(:status))
            render json: order.as_json(only: %i[id status])
          else
            render json: { error: order.errors.full_messages.join(', ') }, status: :unprocessable_entity
          end
        end

        private

        def ensure_admin!
          render json: { error: 'Accès admin requis' }, status: :forbidden unless current_user&.admin?
        end
      end
    end
  end
end
