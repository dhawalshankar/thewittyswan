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

---

## Section 1: Ruby's Quiet Footprint in Security

Here are some well-known projects built in Ruby:

| Project | What it is | How a defender thinks about it |
|---|---|---|
| **Metasploit Framework** | Penetration testing framework (ported from Perl to Ruby in 2006) | Used by authorized testers to validate whether weaknesses are real |
| **BeEF** | Browser exploitation framework for assessing client-side security | Shows why browser hardening and XSS prevention matter |
| **WPScan** | Black-box WordPress vulnerability scanner | A reminder to patch plugins and themes |
| **Brakeman** | Static analysis scanner for Ruby on Rails apps | Catches risky code *before* deployment |
| **PacketFu** | Mid-level packet manipulation library | Helps you understand packet structure from code |

A few of these (Metasploit, BeEF) are **dual-use**: they help professionals test systems they're authorized to test, and they can obviously be misused. I'll talk about them as part of the ecosystem, but this blog won't walk through attacking anything.

---

## Section 2: Why Ruby Fits Security Work

<p align="center">
  <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/7/73/Ruby_logo.svg/640px-Ruby_logo.svg.png" alt="The official Ruby logo" width="140"><br>
  <sub>The Ruby logo, &copy; Yukihiro Matsumoto, licensed CC BY-SA 2.5. Via Wikimedia Commons.</sub>
</p>

A few reasons Ruby keeps appearing in this space:

1. **Readable code.** Security scripts are often quick, throwaway and need to be understood weeks later.
2. **A great REPL.** `irb` lets you poke at objects, responses and data interactively.
3. **RubyGems.** Most things you need are one `gem install` away.
4. **Metaprogramming and DSLs.** Frameworks can offer clean, declarative ways to describe tests and modules.
5. **Solid standard library for networking and crypto.** `socket`, `net/http`, `openssl` and `digest` ship with Ruby, and the OpenSSL bindings expose a large part of the underlying API.

```mermaid
flowchart LR
    I["Idea"] --> R["Quick Ruby script"]
    R --> T["Test in irb / lab"]
    T --> F["Refine or turn into a gem"]
    F --> S["Share with the team"]
```

---

## Section 3: The Rules of My Lab

Before writing any code, here are the boundaries I'm setting. This is the same lesson from my Wireshark experiment:

> A tool only knows the boundaries you give it.

- I only test **my own machine** (`127.0.0.1`) or devices I own.
- I use **sample data** for log analysis.
- I never point anything at systems I don't have written permission to test.

Unauthorized scanning or probing can be illegal and can get you banned from networks. A lab is where mistakes are cheap.

---

## Section 4: Lab 1, Which Ports Are Open on My Own Machine?

Ruby's `socket` library makes a basic TCP check very small. This script only checks `127.0.0.1`, the machine you're sitting at.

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
    participant R as Ruby script
    participant S as Local server :8000
    R->>S: SYN
    S->>R: SYN, ACK
    R->>S: ACK
    Note over R,S: Connection established, so the port is "open"
    R->>S: close
```

<p align="center">
  <img src="https://commons.wikimedia.org/wiki/Special:FilePath/TCP_Three-Way_Handshake.svg?width=420" alt="Diagram of the TCP three-way handshake" width="420"><br>
  <sub>TCP three-way handshake. Diagram by Fleshgrinder, public domain, via Wikimedia Commons.</sub>
</p>

That's the whole idea behind a TCP connect check: if the three-way handshake completes, something is listening.

This is roughly what your capture will look like in Wireshark:

<p align="center">
  <img src="https://commons.wikimedia.org/wiki/Special:FilePath/Wireshark_3.6_screenshot.png?width=760" alt="Screenshot of the Wireshark packet analyzer" width="760"><br>
  <sub>Wireshark 3.6. Software: The Wireshark team (GPL). Screenshot: VulcanSphere, via Wikimedia Commons.</sub>
</p>

**What defenders learn from this:** every open port is a door. If you didn't mean to open it, close it.

---

## Section 5: Lab 2, Spotting Brute-Force Patterns in Logs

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

## Section 6: Lab 3, Did This File Change?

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

Download something with a published checksum, run the script, and compare. If the hash doesn't match, the file is not what the publisher released.

---

## Section 7: Ruby for Defending Ruby (and Rails)

Ruby isn't only used to *test* systems. It's also used to protect them.

- **Brakeman** statically analyzes a Rails app's code to find security issues at any stage of development. Typically you install it with `gem install brakeman` and run `brakeman` from the app's root.
- **bundler-audit** checks your `Gemfile.lock` for gems with known vulnerabilities. Typically `gem install bundler-audit`, then `bundle audit check --update`.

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

## Section 8: Where Ruby Struggles (Honestly)

I don't want this to read like a fan letter, so here's the other side:

- **Smaller security community than Python.** More tutorials, libraries and examples exist for Python.
- **Performance.** For heavy packet processing or large-scale scanning, languages like Go or Rust are often a better fit.
- **Concurrency limits.** Ruby's runtime has historically made true parallelism harder than in Go.
- **Dependency and version friction.** Some security tools need specific Ruby versions. For example, BeEF requires Ruby 3.0 or newer, and tools like `rbenv` or Docker help manage that.
- **Maintenance varies.** Always check whether a gem or tool is still actively maintained before depending on it.

A good rule: choose the language for the job, not the identity.

---

## Section 9: What I Learned

I started with:

> "Ruby is a web language that happens to show up in security."

I finished with:

> "Ruby is a language that makes it quick to *understand* things, and in security, understanding comes before everything else."

Three small scripts taught me three real ideas:

1. A **port check** showed me what a handshake and an open door look like.
2. A **log parser** showed me that defense starts with noticing patterns.
3. A **checksum** showed me how to verify instead of trust.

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

- Metasploit Framework and BeEF documentation (for authorized testing and learning how defenses should respond)
- WPScan and Brakeman project pages
- Ruby standard library docs for `socket`, `openssl`, `digest` and `net/http`
- OWASP resources on secure coding and common web vulnerabilities
- The `bundler-audit` project on GitHub

---

That's all from TheWittySwan this week.

If you try the labs, tell me which one surprised you most.

See you next time.

Signing out, happy (and responsible) capturing!! 🦢💎
