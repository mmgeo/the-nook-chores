class CreateChoreOccurrences < ActiveRecord::Migration[8.1]
  def change
    create_table :chore_occurrences do |t|
      t.references :chore,       null: false, foreign_key: true
      t.references :team_member, null: true,  foreign_key: true
      t.date       :due_date,    null: false
      t.integer    :status,      null: false, default: 0
      t.datetime   :completed_at
      t.text       :notes
      t.timestamps
    end

    add_index :chore_occurrences, [:chore_id, :due_date], unique: true
    add_index :chore_occurrences, :due_date
  end
end
