module Api
  module V1
    class BaseController < ApplicationController
      before_action :authenticate_user!
      private

      def authenticate_user!
        token = request.headers['Authorization']&.split&.last
        payload = JwtService.decode(token)
        @current_user = User.find_by(id: payload&.dig('user_id'))

        return if @current_user

        render json: { error: 'Non autorisé' }, status: :unauthorized
      rescue StandardError
        render json: { error: 'Jeton invalide ou expiré' }, status: :unauthorized
      end

      def current_user
        @current_user
      end
    end
  end
end
