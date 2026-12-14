module Jekyll
  module Filters
    def date_to_ist_rfc822(input)
      input.to_time.getlocal("+05:30").strftime("%a, %d %b %Y %H:%M:%S %z")
    end
  end
end
