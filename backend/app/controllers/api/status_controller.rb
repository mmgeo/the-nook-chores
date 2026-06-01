module Api
  class StatusController < ApplicationController
    def show
      render json: {
        status: "ok",
        api_version: "v1",
        routes: [
          "team_members",
          "chores",
          "chore_occurrences",
          "log_entries",
          "incident_analyses"
        ]
      }
    end
  end
end
