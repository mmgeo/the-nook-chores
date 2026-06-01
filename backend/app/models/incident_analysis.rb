class IncidentAnalysis < ApplicationRecord
  validates :prompt, presence: true
  validates :analysis_text, presence: true
  validates :root_cause, presence: true
  validates :recommended_actions, presence: true
end
