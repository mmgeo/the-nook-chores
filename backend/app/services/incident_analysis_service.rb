require "net/http"
require "uri"
require "json"

class IncidentAnalysisService
  CLAUDE_API_URL = ENV.fetch("CLAUDE_API_URL", "https://api.anthropic.com/v1/messages")
  DEFAULT_MODEL = "claude-opus-4-6"

  def initialize(model: ENV.fetch("CLAUDE_MODEL", DEFAULT_MODEL))
    @model = model
    @api_key = ENV.fetch("CLAUDE_API_KEY")
  end

  def analyze(source_text)
    prompt = build_prompt(source_text)
    result = send_request(prompt)
    extracted_text = extract_text(result)

    parsed = parse_json(extracted_text)
    {
      prompt: prompt,
      analysis_text: parsed.dig("analysis_text") || extracted_text,
      root_cause: parsed.dig("root_cause") || fallback_root_cause(extracted_text),
      recommended_actions: parsed.dig("recommended_actions") || fallback_recommendations(extracted_text)
    }
  end

  private

  def build_prompt(source_text)
    <<~PROMPT
      You are an experienced SRE and incident responder.
      Analyze the following server or application logs, determine the most likely root cause, identify the impact, and suggest concrete remediation steps.

      Requirements:
      - Return only valid JSON.
      - Do not include any markdown, code fences, or explanatory text outside the JSON object.
      - Return a well-formed JSON object containing keys: root_cause, impact_summary, recommended_actions, analysis_text.
      - recommended_actions should be an array of short action items.
      - analysis_text should include a short narrative overview.

      Logs:
      #{source_text}
    PROMPT
  end

  def send_request(prompt)
    uri = URI.parse(CLAUDE_API_URL)
    request = Net::HTTP::Post.new(uri)
    request["Content-Type"] = "application/json"
    request["anthropic-version"] = "2023-06-01"
    request["x-api-key"] = @api_key
    request.body = {
      model: @model,
      system: "You are an experienced SRE and incident responder. Respond only with valid JSON. Do not include any markdown, code fences, or text outside the JSON object. The response must be a single JSON object with keys root_cause, impact_summary, recommended_actions, and analysis_text.",
      messages: [
        {
          role: "user",
          content: prompt
        }
      ],
      max_tokens: 700,
      temperature: 0.0
    }.to_json

    response = Net::HTTP.start(uri.hostname, uri.port, use_ssl: uri.scheme == "https") do |http|
      http.request(request)
    end

    unless response.is_a?(Net::HTTPSuccess)
      raise "Claude API request failed: #{response.code} #{response.body}"
    end

    JSON.parse(response.body)
  end

  def extract_text(result)
    if result["content"].is_a?(Array)
      result["content"].map do |block|
        if block.is_a?(Hash)
          block["text"] || block["content"] || block.to_s
        else
          block.to_s
        end
      end.join
    else
      result["completion"] || result["output"] || result["text"] || result["content"] || ""
    end
  end

  def parse_json(text)
    clean_text = text.to_s.gsub(/```json/i, "").gsub(/```/, "")
    extract_json_objects(clean_text).each do |json_text|
      begin
        return JSON.parse(json_text)
      rescue JSON::ParserError
        next
      end
    end
    {}
  end

  def extract_json_objects(text)
    objects = []
    start_index = nil
    depth = 0

    text.each_char.with_index do |char, index|
      if char == '{'
        depth += 1
        start_index ||= index
      elsif char == '}' && depth.positive?
        depth -= 1
        if depth.zero? && start_index
          objects << text[start_index..index]
          start_index = nil
        end
      end
    end

    objects
  end

  def fallback_root_cause(text)
    first_line = text.to_s.lines.reject { |line| line.strip.empty? || line.strip.start_with?("```") }.first.to_s.strip
    first_line.present? ? first_line : "Root cause could not be determined from Claude output."
  end

  def fallback_recommendations(text)
    ["Review the full incident analysis returned by Claude."]
  end
end
