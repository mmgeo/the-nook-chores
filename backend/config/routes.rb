Rails.application.routes.draw do
  get "up" => "rails/health#show", as: :rails_health_check

  namespace :api do
    resources :team_members, only: [:index, :create, :destroy]
    resources :chores, only: [:index, :create, :update, :destroy]
    resources :chore_occurrences, only: [:index, :update]
  end
end
