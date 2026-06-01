module Api
  class IncidentAnalysesController < ApplicationController
    def index
      render json: IncidentAnalysis.order(created_at: :desc)
    end

    def create
      source_text = analysis_source_text
      if source_text.blank?
        render json: { error: "Provide log_text or log_entry_ids for analysis." }, status: :unprocessable_entity
        return
      end

      analysis_result = IncidentAnalysisService.new.analyze(source_text)
      analysis = IncidentAnalysis.new(
        prompt: analysis_result[:prompt],
        analysis_text: analysis_result[:analysis_text],
        root_cause: analysis_result[:root_cause],
        recommended_actions: analysis_result[:recommended_actions].to_json,
        source_logs: source_text
      )

      if analysis.save
        render json: analysis, status: :created
      else
        render json: { errors: analysis.errors.full_messages }, status: :unprocessable_entity
      end
    rescue KeyError => e
      render json: { error: "Claude API key is missing. Set CLAUDE_API_KEY." }, status: :unprocessable_entity
    rescue StandardError => e
      render json: { error: e.message }, status: :unprocessable_entity
    end

    private

    def analysis_params
      params.require(:analysis).permit(:log_text, :source, :severity, log_entry_ids: [])
    end

    def analysis_source_text
      if analysis_params[:log_entry_ids].present?
        log_entries = LogEntry.where(id: analysis_params[:log_entry_ids])
        log_entries.map { |entry| format_log_entry(entry) }.join("\n")
      elsif analysis_params[:log_text].present?
        format_log_value(
          analysis_params[:log_text],
          analysis_params[:source] || "unknown",
          analysis_params[:severity] || "info"
        )
      else
        ""
      end
    end

    def format_log_entry(entry)
      "[#{entry.source}] #{entry.severity.upcase}: #{entry.content}"
    end

    def format_log_value(text, source, severity)
      "[#{source}] #{severity.upcase}: #{text}"
    end
  end
end
