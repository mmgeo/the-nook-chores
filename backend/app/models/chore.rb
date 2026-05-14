class Chore < ApplicationRecord
  belongs_to :team_member, optional: true
  has_many :chore_occurrences, dependent: :destroy

  enum :recurrence_type, { one_time: 0, daily: 1, weekly: 2, monthly: 3 }

  validates :title, presence: true
  validates :start_date, presence: true
  validates :recurrence_day_of_month, numericality: { in: 1..31 }, allow_nil: true

  after_create :generate_occurrences
  after_update :regenerate_occurrences, if: :schedule_changed?

  def recurrence_days_array
    return [] if recurrence_days.blank?
    JSON.parse(recurrence_days)
  rescue JSON::ParserError
    []
  end

  private

  def schedule_changed?
    saved_change_to_recurrence_type? || saved_change_to_recurrence_days? ||
      saved_change_to_recurrence_day_of_month? || saved_change_to_start_date? ||
      saved_change_to_team_member_id?
  end

  def generate_occurrences
    ChoreOccurrenceGenerator.new(self).generate(Date.today, 3.months.from_now.to_date)
  end

  def regenerate_occurrences
    chore_occurrences.where("due_date >= ?", Date.today).where(status: :pending).destroy_all
    generate_occurrences
  end
end
