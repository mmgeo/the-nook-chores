module Api
  class ChoreOccurrencesController < ApplicationController
    def index
      start_date = params[:start]&.to_date || Date.today.beginning_of_month
      end_date   = params[:end]&.to_date   || Date.today.end_of_month

      ensure_occurrences_generated(end_date)

      occurrences = ChoreOccurrence
        .includes(chore: :team_member)
        .for_range(start_date, end_date)
        .order(:due_date)

      render json: occurrences.map { |o| occurrence_json(o) }
    end

    def update
      occurrence = ChoreOccurrence.find(params[:id])
      if occurrence.update(occurrence_params)
        occurrence.update!(completed_at: Time.current) if occurrence.completed?
        render json: occurrence_json(occurrence)
      else
        render json: { errors: occurrence.errors.full_messages }, status: :unprocessable_entity
      end
    end

    private

    def occurrence_params
      params.require(:chore_occurrence).permit(:status, :notes)
    end

    def ensure_occurrences_generated(end_date)
      Chore.where(active: true).each do |chore|
        last_occurrence = chore.chore_occurrences.maximum(:due_date)
        next if last_occurrence && last_occurrence >= end_date
        ChoreOccurrenceGenerator.new(chore).generate(
          (last_occurrence ? last_occurrence + 1.day : chore.start_date),
          end_date
        )
      end
    end

    def occurrence_json(o)
      o.as_json.merge(
        chore_title: o.chore.title,
        chore_color: o.chore.color,
        team_member_name: o.team_member&.name || o.chore.team_member&.name,
        team_member_color: o.team_member&.color || o.chore.team_member&.color
      )
    end
  end
end
