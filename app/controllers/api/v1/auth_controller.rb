module Api
  module V1
    class AuthController < BaseController
      skip_before_action :authenticate_user!, only: %i[login signup], raise: false

      def login
        user = User.find_by(email: params[:email].to_s.downcase)

        if user&.authenticate(params[:password])
          render json: { token: JwtService.encode(user_id: user.id), user: user.as_json(only: %i[id email name admin]) }
        else
          render json: { error: 'Email ou mot de passe invalide' }, status: :unauthorized
        end
      end

      def signup
        user = User.new(signup_params)
        user.admin = false

        if user.save
          render json: { token: JwtService.encode(user_id: user.id), user: user.as_json(only: %i[id email name admin]) }
        else
          render json: { error: user.errors.full_messages.join(', ') }, status: :unprocessable_entity
        end
      end

      def me
        authenticate_user!
        render json: { user: current_user.as_json(only: %i[id email name admin]) }
      end

      private

      def signup_params
        params.permit(:email, :password, :password_confirmation, :name)
      end
    end
  end
end
