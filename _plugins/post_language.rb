module Jekyll
  module PostLanguage
    DEFAULT_LANGUAGE = "en"
    AUTOMATIC_LANGUAGE = "auto"
    SCRIPT_LANGUAGES = {
      "hi" => /[\u0900-\u097F]/
    }.freeze

    def self.resolve(post)
      language = post.data["lang"].to_s.strip
      return language unless language.empty? || language.casecmp(AUTOMATIC_LANGUAGE).zero?
      return DEFAULT_LANGUAGE if language.empty?

      text = [post.data["title"], post.content].compact.join("\n")
      SCRIPT_LANGUAGES.each do |language_code, script_pattern|
        return language_code if text.match?(script_pattern)
      end

      DEFAULT_LANGUAGE
    end
  end
end

Jekyll::Hooks.register :site, :post_read do |site|
  site.posts.docs.each do |post|
    post.data["lang"] = Jekyll::PostLanguage.resolve(post)
  end
end
