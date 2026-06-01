class CreateLogEntries < ActiveRecord::Migration[8.1]
  def change
    create_table :log_entries do |t|
      t.string :source, null: false
      t.string :severity, null: false, default: "info"
      t.text :content, null: false

      t.timestamps
    end

    add_index :log_entries, :created_at
    add_index :log_entries, :severity
  end
end
