class CreateChores < ActiveRecord::Migration[8.1]
  def change
    create_table :chores do |t|
      t.string  :title, null: false
      t.text    :description
      t.integer :recurrence_type, null: false, default: 0
      t.string  :recurrence_days
      t.integer :recurrence_day_of_month
      t.references :team_member, null: true, foreign_key: true
      t.date    :start_date, null: false
      t.boolean :active, null: false, default: true
      t.string  :color, default: "#6366f1"
      t.timestamps
    end
  end
end
