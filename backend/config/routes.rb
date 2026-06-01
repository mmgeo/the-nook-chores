Rails.application.routes.draw do
  get "up" => "rails/health#show", as: :rails_health_check

  namespace :api do
    root to: "status#show"

    resources :team_members, only: [:index, :create, :destroy]
    resources :chores, only: [:index, :create, :update, :destroy]
    resources :chore_occurrences, only: [:index, :update]
    resources :log_entries, only: [:index, :create]
    resources :incident_analyses, only: [:index, :create]
  end
end
