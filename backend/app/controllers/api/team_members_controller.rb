module Api
  class TeamMembersController < ApplicationController
    def index
      render json: TeamMember.order(:name)
    end

    def create
      member = TeamMember.new(team_member_params)
      if member.save
        render json: member, status: :created
      else
        render json: { errors: member.errors.full_messages }, status: :unprocessable_entity
      end
    end

    def destroy
      member = TeamMember.find(params[:id])
      member.destroy
      head :no_content
    end

    private

    def team_member_params
      params.require(:team_member).permit(:name, :color)
    end
  end
end
