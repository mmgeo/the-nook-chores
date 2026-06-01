class CreateIncidentAnalyses < ActiveRecord::Migration[8.1]
  def change
    create_table :incident_analyses do |t|
      t.text :prompt, null: false
      t.text :analysis_text, null: false
      t.text :root_cause, null: false
      t.text :recommended_actions, null: false
      t.text :source_logs, null: false

      t.timestamps
    end

    add_index :incident_analyses, :created_at
  end
end
