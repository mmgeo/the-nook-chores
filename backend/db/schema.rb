# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[8.1].define(version: 2026_05_29_000002) do
  create_table "chore_occurrences", force: :cascade do |t|
    t.integer "chore_id", null: false
    t.datetime "completed_at"
    t.datetime "created_at", null: false
    t.date "due_date", null: false
    t.text "notes"
    t.integer "status", default: 0, null: false
    t.integer "team_member_id"
    t.datetime "updated_at", null: false
    t.index ["chore_id", "due_date"], name: "index_chore_occurrences_on_chore_id_and_due_date", unique: true
    t.index ["chore_id"], name: "index_chore_occurrences_on_chore_id"
    t.index ["due_date"], name: "index_chore_occurrences_on_due_date"
    t.index ["team_member_id"], name: "index_chore_occurrences_on_team_member_id"
  end

  create_table "chores", force: :cascade do |t|
    t.boolean "active", default: true, null: false
    t.string "color", default: "#6366f1"
    t.datetime "created_at", null: false
    t.text "description"
    t.integer "recurrence_day_of_month"
    t.string "recurrence_days"
    t.integer "recurrence_type", default: 0, null: false
    t.date "start_date", null: false
    t.integer "team_member_id"
    t.string "title", null: false
    t.datetime "updated_at", null: false
    t.index ["team_member_id"], name: "index_chores_on_team_member_id"
  end

  create_table "incident_analyses", force: :cascade do |t|
    t.text "analysis_text", null: false
    t.datetime "created_at", null: false
    t.text "prompt", null: false
    t.text "recommended_actions", null: false
    t.text "root_cause", null: false
    t.text "source_logs", null: false
    t.datetime "updated_at", null: false
    t.index ["created_at"], name: "index_incident_analyses_on_created_at"
  end

  create_table "log_entries", force: :cascade do |t|
    t.text "content", null: false
    t.datetime "created_at", null: false
    t.string "severity", default: "info", null: false
    t.string "source", null: false
    t.datetime "updated_at", null: false
    t.index ["created_at"], name: "index_log_entries_on_created_at"
    t.index ["severity"], name: "index_log_entries_on_severity"
  end

  create_table "team_members", force: :cascade do |t|
    t.string "color", default: "#3b82f6", null: false
    t.datetime "created_at", null: false
    t.string "name", null: false
    t.datetime "updated_at", null: false
  end

  add_foreign_key "chore_occurrences", "chores"
  add_foreign_key "chore_occurrences", "team_members"
  add_foreign_key "chores", "team_members"
end
