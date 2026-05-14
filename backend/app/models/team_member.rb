class TeamMember < ApplicationRecord
  has_many :chores, dependent: :nullify
  has_many :chore_occurrences, dependent: :nullify

  validates :name, presence: true
  validates :color, presence: true
end
