module Jekyll
  module ISTDateFilters
    def date_to_ist_rfc822(input)
      input.to_time.getlocal("+05:30").strftime("%a, %d %b %Y %H:%M:%S %z")
    end
  end
end

Liquid::Template.register_filter(Jekyll::ISTDateFilters)

Jekyll::Hooks.register :site, :post_read do |site|
  site.posts.docs.reject! do |post|
    draft = post.data["draft"].to_s.casecmp("true").zero?
    unpublished = post.data["published"].to_s.casecmp("false").zero?
    status = %w[draft unpublished].include?(post.data["status"].to_s.downcase)

    draft || unpublished || status
  end
end
