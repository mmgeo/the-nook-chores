module Api
  class LogEntriesController < ApplicationController
    def index
      render json: LogEntry.order(created_at: :desc)
    end

    def create
      entry = LogEntry.new(log_entry_params)
      entry.severity = "info" if entry.severity.blank?

      if entry.save
        render json: entry, status: :created
      else
        render json: { errors: entry.errors.full_messages }, status: :unprocessable_entity
      end
    end

    private

    def log_entry_params
      params.require(:log_entry).permit(:source, :severity, :content)
    end
  end
end
