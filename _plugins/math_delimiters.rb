module TheWittySwan
  module MathDelimiters
    MARKDOWN_EXTENSIONS = %w[.md .markdown .mkd .mdown].freeze
    FENCE_OPEN_RE = /\A([ \t]{0,3})(`{3,}|~{3,})/.freeze

    module_function

    def normalize(content)
      return content if content.nil? || (!content.include?('\[') && !content.include?('\('))

      out = +""
      i = 0
      len = content.length
      at_line_start = true
      in_fence = false
      fence_char = nil
      fence_len = 0

      while i < len
        if at_line_start
          line_end = content.index("\n", i)
          line_slice_end = line_end ? line_end + 1 : len
          line = content[i...line_slice_end]

          if in_fence
            out << line
            if fence_close?(line, fence_char, fence_len)
              in_fence = false
              fence_char = nil
              fence_len = 0
            end
            i = line_slice_end
            at_line_start = true
            next
          elsif (match = FENCE_OPEN_RE.match(line))
            marker = match[2]
            fence_char = marker[0]
            fence_len = marker.length
            in_fence = true
            out << line
            i = line_slice_end
            at_line_start = true
            next
          end
        end

        ch = content[i]

        # Leave inline code spans untouched.
        if ch == "`"
          tick_end = i
          tick_end += 1 while tick_end < len && content[tick_end] == "`"
          tick_count = tick_end - i
          closing = find_closing_backticks(content, tick_end, tick_count)
          if closing
            out << content[i...closing]
            at_line_start = content[closing - 1] == "\n"
            i = closing
          else
            out << content[i...tick_end]
            at_line_start = false
            i = tick_end
          end
          next
        end

        # Convert LaTeX \[...\] and \(...\) into kramdown $$...$$ delimiters
        # so kramdown preserves underscores, braces, and commands inside math.
        if ch == "\\" && i + 1 < len
          next_ch = content[i + 1]
          if (next_ch == "[" || next_ch == "(") && even_preceding_backslashes?(content, i)
            close_char = next_ch == "[" ? "]" : ")"
            close_pos = find_closing_delimiter(content, i + 2, close_char)
            if close_pos
              inner = content[(i + 2)...close_pos]
              after = close_pos + 2
              if next_ch == "["
                out << format_display_math(out, content, after, inner)
              else
                out << "$$#{inner}$$"
              end
              at_line_start = content[after - 1] == "\n"
              i = after
              next
            end
          end
        end

        out << ch
        at_line_start = (ch == "\n")
        i += 1
      end

      out
    end

    def fence_close?(line, fence_char, fence_len)
      line.match?(/\A[ \t]{0,3}#{Regexp.escape(fence_char)}{#{fence_len},}[ \t]*\r?\n?\z/)
    end

    def even_preceding_backslashes?(str, index)
      count = 0
      k = index - 1
      while k >= 0 && str[k] == "\\"
        count += 1
        k -= 1
      end
      count.even?
    end

    def find_closing_backticks(str, start_pos, tick_count)
      len = str.length
      pos = start_pos
      while pos < len
        if str[pos] == "`"
          run_end = pos
          run_end += 1 while run_end < len && str[run_end] == "`"
          return run_end if (run_end - pos) == tick_count

          pos = run_end
        else
          pos += 1
        end
      end
      nil
    end

    def find_closing_delimiter(str, start_pos, close_char)
      pos = start_pos
      while (found = str.index(close_char, pos))
        backslashes = 0
        k = found - 1
        while k >= start_pos && str[k] == "\\"
          backslashes += 1
          k -= 1
        end
        return found - 1 if backslashes.odd?

        pos = found + 1
      end
      nil
    end

    def format_display_math(out, content, after_pos, inner)
      line_start = out.rindex("\n")
      prefix = line_start ? out[(line_start + 1)..] : out
      return "$$#{inner}$$" if prefix.match?(/\A[ \t>]+\z/)

      eol = content.include?("\r\n") ? "\r\n" : "\n"
      leading =
        if out.empty? || out.match?(/\r?\n[ \t]*\r?\n\z/)
          ""
        elsif out.end_with?("\n")
          eol
        else
          "#{eol}#{eol}"
        end

      rest = content[after_pos..] || ""
      trailing =
        if rest.empty? || rest.match?(/\A[ \t]*\r?\n[ \t]*\r?\n/) || rest.match?(/\A[ \t]*\z/)
          ""
        elsif rest.match?(/\A[ \t]*\r?\n/)
          eol
        else
          "#{eol}#{eol}"
        end

      "#{leading}$$#{eol}#{inner.strip}#{eol}$$#{trailing}"
    end
  end
end

Jekyll::Hooks.register :posts, :pre_render do |post|
  next unless TheWittySwan::MathDelimiters::MARKDOWN_EXTENSIONS.include?(post.extname.to_s.downcase)

  post.content = TheWittySwan::MathDelimiters.normalize(post.content)
end
