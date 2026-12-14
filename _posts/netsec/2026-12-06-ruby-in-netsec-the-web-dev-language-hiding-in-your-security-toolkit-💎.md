---
title: Ruby in NetSec!
date: 2026-12-07 00:00:00 +05:30
categories:
  - netsec
layout: post
---
### The "Web Dev Language" Hiding in Your Security Toolkit 💎




Hello! I'm TheWittySwan, and this week I got curious about a question that sounds slightly strange:




**Why is a language famous for Rails and web apps sitting underneath so many security tools?**




When people say "scripting for security", the usual answer is Python. And that's fair. But the more I looked, the more I kept running into Ruby: in frameworks, scanners and libraries that security people have relied on for years.




So I decided to explore it properly, with a small lab on my own machine.




And here's a plot twist I'll explain in Section 3: the Jekyll site you're reading this on runs on Ruby too.

---




## Section 1: Ruby's Quiet Footprint in Security




Here are some well-known projects built in Ruby:




| Project | What it is | How a defender thinks about it |
|---|---|---|
| **[Metasploit Framework](https://www.metasploit.com/)** | Penetration testing framework (ported from Perl to Ruby in 2006) | Used by authorized testers to validate whether weaknesses are real |
| **[BeEF](https://beefproject.com/)** | Browser exploitation framework for assessing client-side security | Shows why browser hardening and XSS prevention matter |
| **[WPScan](https://wpscan.com/)** | Black-box WordPress vulnerability scanner | A reminder to patch plugins and themes |
| **[Brakeman](https://brakemanscanner.org/)** | Static analysis scanner for Ruby on Rails apps | Catches risky code *before* deployment |
| **[PacketFu](https://github.com/packetfu/packetfu)** | Mid-level packet manipulation library | Helps you understand packet structure from code |




A few of these (Metasploit, BeEF) are **[dual-use](https://en.wikipedia.org/wiki/Dual-use_technology)**: they help professionals test systems they're authorized to test, and they can obviously be misused. I'll talk about them as part of the ecosystem, but this blog won't walk through attacking anything.




---




## Section 2: Why Ruby Fits Security Work




<p align="center">
  <img src="https://upload.wikimedia.org/wikipedia/commons/7/73/Ruby_logo.svg" alt="The Ruby programming language's red faceted gemstone logo" width="150">
  <br>
  <sub>Ruby's little red gem — the language's official logo. © Yukihiro Matsumoto, CC BY-SA 2.5, via Wikimedia Commons.</sub>
</p>




A few reasons Ruby keeps appearing in this space:




1. **[Readable code](https://en.wikipedia.org/wiki/Source_code).** Security scripts are often quick, throwaway and need to be understood weeks later.
2. **A great [REPL](https://en.wikipedia.org/wiki/Read%E2%80%93eval%E2%80%93print_loop).** `irb` lets you poke at objects, responses and data interactively.
3. **[RubyGems](https://rubygems.org/).** Most things you need are one `gem install` away.
4. **[Metaprogramming](https://en.wikipedia.org/wiki/Metaprogramming) and [DSLs](https://en.wikipedia.org/wiki/Domain-specific_language).** Frameworks can offer clean, declarative ways to describe tests and modules.
5. **Solid standard library for networking and crypto.** `socket`, `net/http`, `openssl` and `digest` ship with Ruby, and the OpenSSL bindings expose a large part of the underlying API.




```mermaid
flowchart LR
    I["Idea"] --> R["Quick Ruby script"]
    R --> T["Test in irb / lab"]
    T --> F["Refine or turn into a gem"]
    F --> S["Share with the team"]
```




---




## Section 3: Plot Twist, This Site Runs on Ruby Too




While writing this, I realised I'm standing on the very thing I'm writing about.




This blog is built with **[Jekyll](https://jekyllrb.com/)**, and **Jekyll is written in Ruby**. So you don't have to look at Metasploit or WPScan to find Ruby in the wild. It's been quietly turning my Markdown into the page in front of you.




Let me explain how that works, because it's a nice, safe way to understand Ruby, web security and static sites in one go.




### What is a static site generator?




A normal dynamic website builds each page on a server when you visit it, often with a database behind it.




A **[static site generator](https://en.wikipedia.org/wiki/Static_site_generator)** does the work *ahead of time*. I write posts in Markdown, Jekyll combines them with layouts and settings, and it outputs plain HTML, CSS and JavaScript files. Those files are then hosted anywhere (for example, GitHub Pages).




```mermaid
flowchart LR
    M["Markdown posts"] --> J["jekyll build<br/>(Ruby)"]
    L["Layouts and Liquid templates"] --> J
    C["_config.yml settings"] --> J
    J --> S["_site folder<br/>plain HTML, CSS, JS"]
    S --> H["Hosting<br/>e.g. GitHub Pages"]
    H --> B["Your browser"]
```




### Where exactly is the Ruby?




Everywhere in the build step:




- **Jekyll itself** is a Ruby gem.
- **Themes and plugins** are usually gems too.
- **[Bundler](https://bundler.io/)** reads a `Gemfile` and locks exact versions in `Gemfile.lock`.
- **[Liquid](https://shopify.github.io/liquid/)**, the template language Jekyll uses for layouts, is also a Ruby library.




A minimal setup looks like this:




```ruby
# Gemfile
source "https://rubygems.org"




gem "jekyll"
```




```bash
bundle install
bundle exec jekyll serve
```




By default, `jekyll serve` previews the site on your own machine at `http://127.0.0.1:4000`. Notice the address: it's the same localhost rule from my lab. I'm testing on *my* machine first.




### Why static sites are good for security




A static site has **no database and no server-side code running when you visit**. That removes whole categories of problems:




- no SQL injection against a database that isn't there
- no login form to brute-force
- no application server to patch on every request




That's a real advantage. But "fewer risks" is not "zero risks", so here's the honest version:




| What helps | What still needs care |
|---|---|
| No database or app server at request time | **[Supply chain risk](https://en.wikipedia.org/wiki/Supply_chain_attack):** your gems, themes and plugins can have vulnerabilities |
| Pages are just files, easy to cache and host | **[Third-party scripts](https://en.wikipedia.org/wiki/Third-party_script):** anything loaded from a CDN runs in your visitors' browsers |
| Everything is in a Git repo, so changes are tracked | **[Secrets](https://owasp.org/www-community/vulnerabilities/Use_of_hard-coded_password):** if the repo is public, never commit keys or tokens |
| Hosts like GitHub Pages limit which plugins they'll run (check their docs) | **Hosting settings:** make sure HTTPS is enforced |




A small example of that last point: Jekyll turns Markdown into HTML, but it doesn't draw Mermaid diagrams by itself. The diagrams in this post are drawn in your browser by a JavaScript library. That's a third-party script, so it's worth loading a **[pinned version](https://docs.npmjs.com/cli/v10/configuring-npm/package-lock-json)** from a source you trust.




```mermaid
flowchart TD
    R["Ruby"] --> G["RubyGems and Bundler"]
    G --> J["Jekyll and plugins"]
    J --> H["Static HTML"]
    G -.->|supply chain risk| A["Check with bundler-audit"]
    H -.->|third-party JS| P["Pin versions, review scripts"]
```




### Bonus Lab: audit your own site




This is the same defensive habit as the other labs, pointed at a site *I own*:




1. In your Jekyll project, run [`bundle audit check --update`](https://github.com/rubysec/bundler-audit) to look for gems with known vulnerabilities.
2. Run [`bundle outdated`](https://bundler.io/man/bundle-outdated.1.html) to see which gems have newer versions.
3. Run `bundle exec jekyll build`, then open the `_site` folder. You'll see only plain files, which is exactly why the attack surface is smaller.
4. Search your repo for anything that looks like a key or token before you push.




One small practical tip: Liquid, Jekyll's template language, treats certain curly-brace patterns as instructions. If you ever write *about* Liquid inside a post, you'll need to tell Jekyll to leave that text alone (look up the raw and endraw Liquid tags), or the page may break.




Ruby is not only in the tools I'm studying. It's in the engine publishing my notes about them.




---




## Section 4: The Rules of My Lab




Before writing any code, here are the boundaries I'm setting. This is the same lesson from my Wireshark experiment:




> A tool only knows the boundaries you give it.




- I only test **my own machine** ([`127.0.0.1`](https://en.wikipedia.org/wiki/Localhost)) or devices I own.
- I use **sample data** for log analysis.
- I never point anything at systems I don't have written permission to test.




Unauthorized scanning or probing can be illegal and can get you banned from networks. A lab is where mistakes are cheap.




---




## Section 5: Lab 1, Which Ports Are Open on My Own Machine?




Ruby's `socket` library makes a basic TCP check very small. This script only checks [`127.0.0.1`](https://en.wikipedia.org/wiki/Localhost), the machine you're sitting at.




```ruby
require "socket"
require "timeout"




# Lab use only: check which ports are open on YOUR OWN machine.
HOST  = "127.0.0.1"
PORTS = [22, 80, 443, 8000, 8080]




def open?(host, port, timeout: 0.5)
  Timeout.timeout(timeout) do
    TCPSocket.new(host, port).close
    true
  end
rescue Timeout::Error, Errno::ECONNREFUSED, Errno::EHOSTUNREACH
  false
end




PORTS.each do |port|
  state = open?(HOST, port) ? "open" : "closed"
  puts "#{HOST}:#{port} #{state}"
end
```




To see something interesting, start a local test server in another terminal first:




```bash
python3 -m http.server 8000
```




Run the script again and port `8000` should flip from `closed` to `open`.




Then open Wireshark on the loopback interface, filter with `tcp.port == 8000`, and watch the handshake your script created.




```mermaid
sequenceDiagram
    autonumber
    participant R as Ruby client
    participant S as Local TCP server :8000


    rect rgb(235, 245, 255)
        Note over R,S: Part 1 — TCP three-way handshake
        R->>S: SYN
        S-->>R: SYN + ACK
        R->>S: ACK
        Note over R,S: Connection established<br/>Port accepted the TCP connection
    end


    rect rgb(255, 245, 235)
        Note over R,S: Part 2 — Graceful connection termination
        R->>S: FIN
        S-->>R: ACK
        S-->>R: FIN
        R->>S: ACK
        Note over R,S: Connection closed
    end
```




<p align="center">
  <img src="https://upload.wikimedia.org/wikipedia/commons/7/71/TCP_Three-Way_Handshake.svg" alt="Diagram of the TCP three-way handshake" width="420"><br>
  <sub>TCP three-way handshake. Diagram by Fleshgrinder, public domain, via Wikimedia Commons.</sub>
</p>




That's the whole idea behind a TCP connect check: if the three-way handshake completes, a service accepted the connection on that port. The later FIN/ACK exchange is connection cleanup — it is not part of deciding whether the port was open.




This is roughly what your capture will look like in Wireshark. Look for the TCP packets and their flags — especially SYN, ACK and FIN:




<p align="center">
  <img src="https://upload.wikimedia.org/wikipedia/commons/0/03/Wireshark_screenshot.png" alt="Screenshot of the Wireshark packet analyzer" width="760"><br>
  <sub>Wireshark packet capture showing protocols such as ARP, DNS, TCP and HTTP. Screenshot via Wikimedia Commons; GPL v2 or later.</sub>
</p>




**What defenders learn from this:** every open port is a door. If you didn't mean to open it, close it.




---




## Section 6: Lab 2, Spotting Brute-Force Patterns in Logs




Defense is mostly about **noticing**. Here's a small Ruby script that reads an SSH-style auth log and counts failed logins per IP address.




First, a sample log (`sample_auth.log`). The IPs come from reserved documentation ranges, so they aren't real hosts:




```
Dec 14 10:01:02 lab sshd[101]: Failed password for invalid user admin from 192.0.2.10 port 4022 ssh2
Dec 14 10:01:05 lab sshd[101]: Failed password for invalid user admin from 192.0.2.10 port 4023 ssh2
Dec 14 10:01:09 lab sshd[101]: Failed password for root from 192.0.2.10 port 4024 ssh2
Dec 14 10:02:11 lab sshd[102]: Failed password for alice from 198.51.100.7 port 5100 ssh2
Dec 14 10:03:00 lab sshd[103]: Accepted password for alice from 198.51.100.7 port 5101 ssh2
Dec 14 10:04:00 lab sshd[104]: Failed password for invalid user test from 192.0.2.10 port 4030 ssh2
Dec 14 10:04:05 lab sshd[104]: Failed password for invalid user test from 192.0.2.10 port 4031 ssh2
```




Now the script (`log_watch.rb`):




```ruby
THRESHOLD = 5
PATTERN   = /Failed password for (?:invalid user )?(\S+) from (\d{1,3}(?:\.\d{1,3}){3})/




failures = Hash.new(0)




File.foreach(ARGV.fetch(0, "auth.log")) do |line|
  match = PATTERN.match(line)
  failures[match[2]] += 1 if match
end




failures.sort_by { |_ip, count| -count }.each do |ip, count|
  flag = count >= THRESHOLD ? "REVIEW" : "ok"
  puts format("%-15s %3d failed logins  [%s]", ip, count, flag)
end
```




Run it:




```bash
ruby log_watch.rb sample_auth.log
```




You should see something like:




```
192.0.2.10        5 failed logins  [REVIEW]
198.51.100.7      1 failed logins  [ok]
```




```mermaid
flowchart LR
    L["Auth log"] --> P["Parse with regex"]
    P --> C["Count failures per IP"]
    C --> T{"Above threshold?"}
    T -->|yes| A["Flag for human review"]
    T -->|no| OK["Ignore"]
```




Notice the last box: **a human reviews the flag**. The script doesn't block anyone on its own, because automated blocking can lock out legitimate users. The same human-in-the-loop idea applies in security as it does in AI workflows.




In real life you'd also reach for tools like fail2ban, rate limiting and key-based SSH. The point of this lab is to understand *what those tools are looking at*.




---




## Section 7: Lab 3, Did This File Change?




Integrity checking is one of the simplest and most useful habits in security. Ruby's `digest` library handles it in a few lines:




```ruby
require "digest"




path = ARGV.fetch(0) { abort "usage: ruby integrity.rb <file> [expected_sha256]" }
actual = Digest::SHA256.file(path).hexdigest
puts "SHA-256: #{actual}"




if (expected = ARGV[1])
  puts actual.casecmp?(expected) ? "MATCH" : "MISMATCH - do not trust this file"
end
```




```mermaid
flowchart LR
    F["File"] --> H["SHA-256"]
    H --> D["Fingerprint"]
    E["Publisher's checksum"] --> C{"Compare"}
    D --> C
    C -->|Match| M["Integrity verified"]
    C -->|Mismatch| X["Do not trust the file"]
```


Download something with a published checksum, run the script, and compare. If the hash doesn't match, the file is not what the publisher released.




---




## Section 8: Ruby for Defending Ruby (and Rails)




Ruby isn't only used to *test* systems. It's also used to protect them.




- **[Brakeman](https://brakemanscanner.org/)** statically analyzes a Rails app's code to find security issues at any stage of development. Typically you install it with `gem install brakeman` and run `brakeman` from the app's root.
- **bundler-audit** checks your `Gemfile.lock` for gems with known vulnerabilities. Typically `gem install bundler-audit`, then [`bundle audit check --update`](https://github.com/rubysec/bundler-audit).




```mermaid
flowchart TD
    C["Write code"] --> B["Run Brakeman"]
    B --> D["Run bundler-audit"]
    D --> R["Review findings"]
    R --> F["Fix, then commit"]
    F --> CI["Repeat in CI on every push"]
```




Check each tool's documentation for current install steps and options, since they change over time.




---




## Section 9: Where Ruby Struggles (Honestly)




I don't want this to read like a fan letter, so here's the other side:




- **Smaller security community than Python.** More tutorials, libraries and examples exist for Python.
- **Performance.** For heavy packet processing or large-scale scanning, languages like Go or Rust are often a better fit.
- **Concurrency limits.** Ruby's runtime has historically made true parallelism harder than in Go.
- **Dependency and version friction.** Some security tools need specific Ruby versions. For example, BeEF requires Ruby 3.0 or newer, and tools like `rbenv` or Docker help manage that.
- **Maintenance varies.** Always check whether a gem or tool is still actively maintained before depending on it.




A good rule: choose the language for the job, not the identity.




---




## Section 10: What I Learned




I started with:




> "Ruby is a web language that happens to show up in security."




I finished with:




> "Ruby is a language that makes it quick to *understand* things, and in security, understanding comes before everything else."




Three small scripts taught me three real ideas:




1. A **port check** showed me what a handshake and an open door look like.
2. A **log parser** showed me that defense starts with noticing patterns.
3. A **[checksum](https://en.wikipedia.org/wiki/Checksum)** showed me how to verify instead of trust.




And the Jekyll site added a fourth: **fewer moving parts means a smaller attack surface, but your dependencies are still part of it.**




None of that required anything dangerous. And that's the part I want to remember: the best way to learn network security is to build small, safe labs where you can see every step.




```mermaid
flowchart TD
    A["Build a tiny lab"] --> B["Observe with Wireshark"]
    B --> C["Automate with a small script"]
    C --> D["Ask: what would a defender do?"]
    D --> A
```




---




## Further Reading

- [Metasploit Framework](https://docs.metasploit.com/) and [BeEF documentation](https://github.com/beefproject/beef/wiki) — for authorized testing and understanding defensive controls.
- [WPScan](https://wpscan.com/), [Brakeman](https://brakemanscanner.org/) and [PacketFu](https://github.com/packetfu/packetfu) project pages.
- [Ruby documentation](https://www.ruby-lang.org/en/documentation/) and [standard library reference](https://docs.ruby-lang.org/en/master/).
- [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/) for secure coding and common web vulnerabilities.
- [bundler-audit](https://github.com/rubysec/bundler-audit) for checking vulnerable Ruby dependencies.
- [Jekyll documentation](https://jekyllrb.com/docs/), [GitHub Pages documentation](https://docs.github.com/en/pages) and [Bundler documentation](https://bundler.io/docs.html).
- [RFC 9293: Transmission Control Protocol](https://www.rfc-editor.org/rfc/rfc9293.html) — the current TCP specification, including connection establishment and termination.
- [Mermaid sequence diagram syntax](https://mermaid.js.org/syntax/sequenceDiagram.html) — including supported line breaks in notes and messages.
- [Wireshark User's Guide](https://www.wireshark.org/docs/wsug_html_chunked/).

---




That's all from TheWittySwan this week.




If you try the labs, tell me which one surprised you most.




See you next time.




Signing out, happy (and responsible) capturing!! 🦢💎






