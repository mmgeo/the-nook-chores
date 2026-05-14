class ChoreOccurrence < ApplicationRecord
  belongs_to :chore
  belongs_to :team_member, optional: true

  enum :status, { pending: 0, completed: 1, skipped: 2 }

  validates :due_date, presence: true
  validates :status, presence: true

  scope :for_range, ->(start_date, end_date) {
    where(due_date: start_date..end_date)
  }
end
