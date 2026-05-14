class ChoreOccurrenceGenerator
  def initialize(chore)
    @chore = chore
  end

  def generate(from_date, to_date)
    dates = case @chore.recurrence_type
    when "one_time" then single_dates
    when "daily"    then daily_dates(from_date, to_date)
    when "weekly"   then weekly_dates(from_date, to_date)
    when "monthly"  then monthly_dates(from_date, to_date)
    else []
    end

    dates.each do |date|
      next if ChoreOccurrence.exists?(chore: @chore, due_date: date)
      ChoreOccurrence.create!(
        chore: @chore,
        team_member: @chore.team_member,
        due_date: date,
        status: :pending
      )
    end
  end

  private

  def single_dates
    [@chore.start_date]
  end

  def daily_dates(from_date, to_date)
    start = [@chore.start_date, from_date].max
    (start..to_date).to_a
  end

  def weekly_dates(from_date, to_date)
    days = @chore.recurrence_days_array
    return [] if days.empty?

    start = [@chore.start_date, from_date].max
    (start..to_date).select { |d| days.include?(d.wday) }
  end

  def monthly_dates(from_date, to_date)
    day = @chore.recurrence_day_of_month
    return [] unless day

    start = [@chore.start_date, from_date].max
    dates = []
    current = start.beginning_of_month
    while current <= to_date
      candidate = safe_date(current.year, current.month, day)
      dates << candidate if candidate && candidate >= start && candidate <= to_date
      current = current.next_month
    end
    dates
  end

  def safe_date(year, month, day)
    Date.new(year, month, [day, Date.new(year, month, -1).day].min)
  rescue ArgumentError
    nil
  end
end
