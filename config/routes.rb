Rails.application.routes.draw do
  get "up" => "rails/health#show", as: :rails_health_check

  namespace :api do
    namespace :v1 do
      post "auth/login", to: "auth#login"
      post "auth/signup", to: "auth#signup"
      get "auth/me", to: "auth#me"

      resources :products, only: [:index, :show]
      resources :orders, only: [:index, :show, :create]

      namespace :admin do
        resources :orders, only: [:index, :update]
        resources :products
      end
    end
  end
end
