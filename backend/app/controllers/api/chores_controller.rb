module Api
  class ChoresController < ApplicationController
    def index
      chores = Chore.where(active: true).includes(:team_member, :chore_occurrences)
      render json: chores.map { |c| chore_json(c) }
    end

    def create
      chore = Chore.new(chore_params)
      chore.active = true
      if chore.save
        render json: chore_json(chore), status: :created
      else
        render json: { errors: chore.errors.full_messages }, status: :unprocessable_entity
      end
    end

    def update
      chore = Chore.find(params[:id])
      if chore.update(chore_params)
        render json: chore_json(chore)
      else
        render json: { errors: chore.errors.full_messages }, status: :unprocessable_entity
      end
    end

    def destroy
      chore = Chore.find(params[:id])
      chore.chore_occurrences.where("due_date >= ?", Date.today).where(status: :pending).destroy_all
      chore.update!(active: false)
      head :no_content
    end

    private

    def chore_params
      params.require(:chore).permit(
        :title, :description, :recurrence_type,
        :recurrence_days, :recurrence_day_of_month,
        :team_member_id, :start_date, :color
      )
    end

    def chore_json(chore)
      chore.as_json.merge(
        team_member: chore.team_member&.as_json(only: [:id, :name, :color])
      )
    end
  end
end
