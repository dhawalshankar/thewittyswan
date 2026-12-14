---
title: I Stopped Asking "Which AI Tool?" and Started Asking "Who's Conducting?" 🦢🎼
date: 2026-12-14 13:45:00 +05:30
categories:
  - netsec
layout: post
---
Hello! I'm TheWittySwan, and this week I want to write about something that quietly connected almost everything I've built so far:

**Orchestration.**

Lately, AI shows up in almost every part of how we build software: autocomplete, chat, coding agents, review bots.

The more I used these tools, the more I noticed that the interesting question wasn't *which tool is best*.

It was:

> Who decides the goal, the boundaries, and what finally gets merged?

That's the orchestrator's job.

---

## Section 1: What Is an Orchestrator?

In an orchestra, the conductor doesn't play any instrument.

Yet without the conductor:

- the violins start at different times
- the drums drown out the flute
- nobody knows when to slow down

A conductor **coordinates specialists toward one outcome**.

<p align="center">
  <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/c/c6/Maazel_08.jpg/640px-Maazel_08.jpg" alt="A conductor leading an orchestra" width="480"><br>
  <sub>A conductor coordinating an orchestra. Photo: Wikimedia Commons (check the file page for licence and credit).</sub>
</p>

Software has the same role:

```mermaid
flowchart TD
    G["Goal"] --> O["Orchestrator"]
    O --> A["Decide what needs to happen"]
    O --> B["Assign work to specialists"]
    O --> C["Track progress"]
    O --> D["Handle failures"]
    O --> E["Combine the results"]
```

A worker does a task. An orchestrator decides **which tasks, in what order, by whom, and what happens when something breaks.**

```mermaid
flowchart LR
    O["Orchestrator<br/>decides which tasks,<br/>in what order, by whom,<br/>and what if it fails"] --> W["Worker<br/>does one task"]
```

---

## Section 2: Orchestration Was Already Everywhere

Long before AI agents became fashionable, orchestration was a core idea in engineering.

| Where | What gets orchestrated | Example idea |
|---|---|---|
| Containers | Many services across many machines | Kubernetes schedules, restarts and scales containers |
| Data | Steps that depend on each other | Workflow tools run jobs in order and retry failures |
| CI/CD | Build, test, scan, deploy | A pipeline runs stages and stops if one fails |
| Microservices | Calls across several APIs | One service coordinates a multi-step business process |
| AI systems | Models, tools, memory, agents | A controller routes tasks and merges outputs |

<p align="center">
  <img src="https://img.shields.io/badge/Kubernetes-326CE5?style=for-the-badge&logo=kubernetes&logoColor=white" alt="Kubernetes" height="32">
  <img src="https://img.shields.io/badge/Apache%20Airflow-017CEE?style=for-the-badge&logo=apacheairflow&logoColor=white" alt="Apache Airflow" height="32">
  <img src="https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white" alt="Docker" height="32">
  <img src="https://img.shields.io/badge/GitHub%20Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white" alt="GitHub Actions" height="32">
</p>

Different domains, same questions:

1. What is the goal?
2. What are the steps?
3. Who does each step?
4. What if a step fails?
5. How do we know it's done?

---

## Section 3: The Core Patterns

Most orchestrators combine a few simple patterns.

### 1. Pipeline (sequential)

```mermaid
flowchart LR
    A["Step A"] --> B["Step B"] --> C["Step C"]
```

### 2. Fan-out / Fan-in (parallel)

```mermaid
flowchart LR
    T["Task"] --> W1["Worker 1"]
    T --> W2["Worker 2"]
    T --> W3["Worker 3"]
    W1 --> C["Combine"]
    W2 --> C
    W3 --> C
```

### 3. Router

```mermaid
flowchart LR
    R["Request"] --> RT{"Router"}
    RT -->|billing| SA["Specialist A"]
    RT -->|technical| SB["Specialist B"]
    RT -->|otherwise| SC["Specialist C"]
```

### 4. Planner and Executor

```mermaid
flowchart TD
    P["Planner: here are the steps"] --> E["Executor: run the next step"]
    E --> CK{"Did it work?"}
    CK -->|yes, more steps| E
    CK -->|no| P
    CK -->|yes, all done| D["Done"]
```

### 5. Human in the loop

```mermaid
flowchart LR
    AG["Agent proposes"] --> H{"Human approves?"}
    H -->|yes| S["System continues"]
    H -->|no| AG
```

That last one is my favourite. It's the difference between *automation* and *accountability*.

---

## Section 4: Orchestration in AI Workflows

A single model call is rarely the whole solution. A real AI workflow involves:

- a **model** for reasoning
- **tools** for searching, running code or calling APIs
- **memory** for context
- **rules** for what is allowed
- **checks** to validate the output

```mermaid
flowchart TD
    U["User goal"] --> PL["Plan"]
    PL --> PK["Pick tool or model"]
    PK --> RN["Run it"]
    RN --> CH{"Check the result"}
    CH -->|good| NX["Continue to next step"]
    CH -->|bad| RT["Retry"]
    CH -->|unsure| HU["Ask a human"]
    RT --> PK
    NX --> PL
```

This holds whether you're using an IDE assistant, a coding agent, a chatbot platform, or something you built yourself. Tools like Copilot now offer some of this too. But the structure matters more than the brand.

---

## Section 5: The Layer I Don't Want to Give Away

Here's how I picture my own workflow now:

```mermaid
flowchart TD
    H["Me<br/>goals, rules, review, final decision"] --> OS["Orchestrating system<br/>plans, routes, tracks, retries"]
    OS --> SP["Specialists<br/>models, tools, agents doing the work"]
```

The tools can get better at layers 1 and 2. Layer 3 is where **judgment** lives, and that's the part I'm working hardest to build.

If I only copy what an AI writes, I'm a passenger. If I decide what it's allowed to do and verify what it returns, I'm the conductor.

---

## Section 6: How Orchestration Goes Wrong

Orchestrators fail in predictable ways.

- **Drift.** Workers slowly move away from the original goal.
- **Cascading errors.** A wrong output from step 2 feeds steps 3, 4 and 5.
- **Over-permissioned workers.** Everything gets access "just in case."
- **Hidden state.** Nobody knows what happened or why.
- **No stop condition.** The loop runs forever, or the bill does.
- **Blind trust.** Merging output nobody reviewed.

```mermaid
flowchart LR
    S1["Step 1: OK"] --> S2["Step 2: subtle error"]
    S2 --> S3["Step 3: builds on error"]
    S3 --> S4["Step 4: bigger error"]
    S4 --> S5["Step 5: failure everyone notices"]
```

---

## Section 7: The Security Lesson (Again)

In my Wireshark experiment, my biggest mistake was starting a server in the wrong folder and exposing files I never meant to share.

The lesson was:

> A service only knows the boundaries you give it.

Orchestration makes that lesson bigger. Every worker is a service, and the orchestrator decides what it can reach. That's why sandboxed environments run code with no network, no root user and a read-only filesystem.

```mermaid
flowchart LR
    W["Worker<br/>limited scope"] -->|allowed| P["Project folder"]
    W -.->|blocked| S["Secrets and credentials"]
    W -.->|blocked| N["Open network access"]
```

For every worker (human, script or AI), I now ask:

- What is the **minimum** access it needs?
- What happens if it **misbehaves**?
- Is every action **logged**?
- Which actions need **human approval**?
- Can I **undo** what it does?

Good orchestration is as much about **limiting power** as using it.

---

## Section 8: Build a Tiny Orchestrator in Go (Mini Lab)

Reading is easy, so let's make it real. Here's a toy orchestrator in Go with a registry of workers, parallel execution and per-worker timeouts. There's no AI in it, only the pattern.

<p align="center">
  <img src="https://img.shields.io/badge/Go-00ADD8?style=for-the-badge&logo=go&logoColor=white" alt="Go" height="32">
</p>

```go
package main

import (
	"context"
	"fmt"
	"strings"
	"sync"
	"time"
)

type Worker func(ctx context.Context, text string) (string, error)

func summarize(ctx context.Context, text string) (string, error) {
	return fmt.Sprintf("summary(%d chars)", len(text)), nil
}

func countWords(ctx context.Context, text string) (string, error) {
	return fmt.Sprintf("words=%d", len(strings.Fields(text))), nil
}

func checkSafety(ctx context.Context, text string) (string, error) {
	if strings.Contains(strings.ToLower(text), "password") {
		return "FLAGGED", nil
	}
	return "safe", nil
}

var workers = map[string]Worker{
	"summarize": summarize,
	"count":     countWords,
	"safety":    checkSafety,
}

type outcome struct {
	val string
	err error
}

func orchestrate(text string, steps []string) map[string]string {
	results := make(map[string]string)
	var mu sync.Mutex
	var wg sync.WaitGroup

	for _, name := range steps {
		w, ok := workers[name]
		if !ok {
			mu.Lock()
			results[name] = "failed: unknown worker"
			mu.Unlock()
			continue
		}
		wg.Add(1)
		go func(name string, w Worker) {
			defer wg.Done()
			ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
			defer cancel()

			ch := make(chan outcome, 1)
			go func() {
				v, err := w(ctx, text)
				ch <- outcome{v, err}
			}()

			var res string
			select {
			case o := <-ch:
				if o.err != nil {
					res = "failed: " + o.err.Error()
				} else {
					res = o.val
				}
			case <-ctx.Done():
				res = "failed: " + ctx.Err().Error()
			}

			mu.Lock()
			results[name] = res
			mu.Unlock()
		}(name, w)
	}

	wg.Wait()
	return results
}

func main() {
	fmt.Println(orchestrate("My password is hunter2", []string{"summarize", "count", "safety"}))
}
```

```mermaid
flowchart LR
    IN["Input text"] --> OR["orchestrate()"]
    OR --> W1["summarize"]
    OR --> W2["countWords"]
    OR --> W3["checkSafety"]
    W1 --> RS["results map"]
    W2 --> RS
    W3 --> RS
```

What this tiny program shows:

- a **registry** of specialists (the router's options)
- **fan-out** with goroutines
- **timeouts and error handling** per worker
- **fan-in**, where results are collected safely behind a mutex

Now extend it:

1. Add a worker that fails or sleeps too long, and watch the orchestrator survive.
2. If `safety` returns `FLAGGED`, stop and ask a human.
3. Log every call with a timestamp.
4. Make one step depend on another (a pipeline).

Each extension teaches a real orchestration idea.

---

## Section 9: What I Learned

I started thinking:

> "Orchestrators are a fancy DevOps or AI buzzword."

I finished thinking:

> "Orchestration is the skill of turning a goal into coordinated, checkable work."

Tools will keep changing. Today it's containers and agents, tomorrow something I haven't heard of yet. But these habits will stay useful:

```mermaid
flowchart TD
    A["Define the goal"] --> B["Split it into tasks"]
    B --> C["Give clear rules and limited access"]
    C --> D["Run, monitor, handle failures"]
    D --> E["Verify before trusting"]
```

Typing was never the hard part. Coordination, judgment and accountability are.

---

## Further Reading

- Kubernetes documentation on controllers and scheduling
- Workflow orchestration tools such as Apache Airflow
- The saga pattern for coordinating microservices
- Agent frameworks and their routing, planning and tool-use designs
- Principle of least privilege

---

That's all from TheWittySwan this week.

If you build your own tiny orchestrator, tell me what broke first. That's where the learning is.

See you next time.

Signing out, happy orchestrating!! 🦢🎼
