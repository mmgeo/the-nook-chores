class LogEntry < ApplicationRecord
  SEVERITY_LEVELS = %w[debug info warning error critical].freeze

  validates :content, presence: true
  validates :source, presence: true
  validates :severity, presence: true, inclusion: { in: SEVERITY_LEVELS }
end
