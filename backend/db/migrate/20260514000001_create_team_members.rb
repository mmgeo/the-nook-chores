class CreateTeamMembers < ActiveRecord::Migration[8.1]
  def change
    create_table :team_members do |t|
      t.string :name, null: false
      t.string :color, null: false, default: "#3b82f6"
      t.timestamps
    end
  end
end
