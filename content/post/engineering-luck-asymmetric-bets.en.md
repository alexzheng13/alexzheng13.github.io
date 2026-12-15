---
title: "Engineering Luck with Asymmetric Bets"
date: 2026-12-15
slug: "engineering-luck-asymmetric-bets"
description: "How power-law distributions, independent trial count N, Jensen's inequality, and the barbell strategy turn luck into a low-cost, high-frequency, public asymmetric system."
categories: [Life & Reflections]
tags: [Probability, Asymmetric Bets, Barbell Strategy, Decision Making, Convexity]
toc: true
mathjax: true
mathjaxEnableSingleDollar: true
---

> Instead of trying to raise the odds of any single attempt succeeding, redesign your actions into a low-cost, high-frequency, publicly exposed asymmetric betting system—accepting a 90%+ failure rate up front, capping the downside, and exposing the upside to nonlinear random outcomes.

Luck is neither mysticism nor a side effect of personality. Mathematically, it is governed by the number of independent trials N, the convexity of your payoff function, and your external luck surface area.

<!--more-->

## 1. Two structural traps behind linear strategies

Most people stall when pursuing outsized opportunities because of two systemic mismatches.

### 1.1 Playing a power-law world with Mediocristan rules

The human brain evolved in normal-distribution environments (height, stamina, hunting, farming). In those settings, single-event upside is strictly capped while a single mistake can be fatal, so the optimal strategy is stability, avoiding errors, and raising your average score.

Modern internet distribution, software, capital, research, and media follow a power law (Pareto / Power Law) with no upper cap. Long-term outcomes are decided not by scoring reliably around the mean, but by the top 1% right-tail events. Obsessing over never making mistakes and hitting a safe passing grade applies Mediocristan habits to an Extremistan game.

### 1.2 Psychological aversion to low win rates

- **Loss aversion (Prospect Theory, Kahneman & Tversky)**: The pain of a loss feels 2 to 2.5 times stronger than the pleasure of an equivalent gain. Faced with a high-expected-value game where 19 attempts get zero response and the 20th pays 100x, the brain quits around failure #4 and retreats to narrow paths that offer small, predictable feedback every time.
- **Ancestral fear of social ostracism**: In small ancestral tribes, 20 public failures risked exile and real survival danger. On the modern internet, shipping 20 public projects that fail carries virtually zero objective cost, yet the amygdala still flags silence or criticism as an existential threat.

As a result, most people say they want rare breakthroughs while systematically avoiding public exposure and high-failure-rate attempts—optimizing instead for 90% certainty along a single track.

## 2. The math and probability behind engineered luck

Systematically engineering luck relies on three mathematical mechanisms.

### 2.1 Overcoming low single-shot probability $p$ with independent trials $N$

Without inherited capital, connections, or outlier pedigree, the single-shot probability of landing a life-changing break is low, say $p = 2\%$.

- **The traditional path**: Spend five years sharpening fundamentals to raise single-shot probability $p$ from $2\%$ to $5\%$ (a 2.5x improvement), take $N = 1$ shot, and end up with a $5\%$ hit rate.
- **The engineering path**: Hold $p$ as given, drive per-attempt cost down toward $c \approx 0$, and run $N$ independent (weakly correlated) trials. The probability of hitting at least once is:

<div class="math-display">
\[
P(\text{at least one hit}) = 1 - (1 - p)^N \approx 1 - e^{-Np}
\]
</div>

Even if each individual attempt still has only $p = 2\%$:

- At $N = 50$, $P = 1 - 0.98^{50} \approx 63.6\%$;
- At $N = 100$, $P = 1 - 0.98^{100} \approx 86.7\%$.

> **Key constraint**: $N$ must consist of distinct, independent samples. Sending the exact same resume to 100 identical companies gives correlation $\rho \to 1$, collapsing effective sample size to $N&#95;{\text{eff}} \approx 1$. That is repeating one sample, not generating luck.

### 2.2 Asymmetric payoffs and being long volatility (Convexity)

Design each attempt as an asymmetric option: downside is capped at a small, controllable cost $c$, while upside $U$ has no ceiling (code, products, audience, equity, compounding breakthroughs). This makes the payoff function $f(x)$ convex.

By Jensen's inequality:

<div class="math-display">
\[
E[f(X)] > f(E[X])
\]
</div>

In Black-Scholes option pricing, a call option's value increases monotonically with underlying volatility $\sigma$ ($\frac{\partial C}{\partial \sigma} > 0$). That maps directly to two real-world postures:

- **Short volatility**: Relying on a single day job and linear promotion track yields steady pay in calm periods, but leaves you exposed to large downside when industry cycles turn, layoffs hit, or AI reshapes roles.
- **Long volatility**: Splitting discretionary effort into dozens of low-cost options puts you long volatility. When external shocks arrive (new tools, new paradigms, new demand), one or two of those call options expand non-linearly.

When maximum loss per trial is tiny relative to potential upside, a low win rate does not drag down expected value:

<div class="math-display">
\[
E[\text{Payoff}] = N \cdot \bigl(p \cdot U - (1 - p) \cdot c\bigr)
\]
</div>

At a payoff ratio $U/c = 1000$ and a win rate of just $p = 1\%$, expected payoff per trial is still $+9.01c$. By contrast, a "safe" bet with a $90\%$ win rate and a $1.1:1$ payoff ratio yields only $+0.89c$ per trial and never touches the right tail.

### 2.3 Zero ruin tolerance and the barbell strategy

One iron rule cannot be violated: **single-trial cost $c$ must be small enough that 50 consecutive failures never threaten survival** (cash flow, burnout, or reputation ruin). Otherwise real compounding follows the geometric/time average (Kelly criterion) rather than the arithmetic average. The practical allocation is a barbell structure:

- **80% ultra-conservative**: Protect your primary income and survival floor at a solid 75–80/100 instead of burning out for a 95/100 performance review.
- **20% ultra-aggressive**: Put all remaining discretionary energy into low-cost, public, uncapped independent bets.

## 3. Real-world examples

1. **Pieter Levels (indie maker, "12 startups in 12 months")**: Without big-tech credentials or venture funding, he used a minimal tech stack to compress launch cost down to a few days plus a domain and server, shipping 70+ independent projects. Over 95% went nowhere, while roughly four (Nomad List, Remote OK, PhotoAI, InteriorAI) caught the remote-work and generative-AI waves and generated millions in annual revenue. In hindsight it looks like foresight; across the full distribution it is right-tail capture over $N \approx 70$ trials.
2. **Amazon and Jeff Bezos's "1,000-run home run" rule**: In his 2016 shareholder letter, Bezos noted that in baseball a home run scores at most 4 runs, whereas in a power-law business a single hit can score 1,000 runs. Experiments like Fire Phone and Auctions lost hundreds of millions, yet bounded downside kept the experimentation engine intact and produced AWS and Prime. As Bezos wrote: "Given a 10 percent chance of a 100 times payoff, you should take that bet every time."
3. **Y Combinator as a zero-capital personal mini-VC**: Top venture firms do not win through an uncanny hit rate; most of the thousands of companies YC has funded fail or remain modest, while a tiny tail produces over 90% of returns. An ordinary individual without capital can run a zero-capital personal mini-VC using spare time—treating each 30–50 hour block as one "deal" invested across 50 public, asymmetric independent assets.

## 4. A five-year comparison of two ordinary paths

Assume Person A and Person B start from the exact same baseline: age 25, ordinary degree, no connections or safety net, working 5 days a week with 10 free hours per week (2,500 hours over 5 years).

| Dimension | Person A: Linear honors-student strategy (99% of people) | Person B: Barbell + high-frequency public options |
| --- | --- | --- |
| 80% primary job focus | Aims for perfection (95/100), regularly works unpaid overtime | Maintains a solid 75–80/100 baseline to protect cash flow and job security |
| 2,500 spare hours allocation | Certifications, video courses, private notes, solo study (output stays on local disk or in memory) | Split into 50 independent lightweight units (~50 hours each): open-source tools/plugins, deep technical breakdowns, niche micro-products, high-quality OSS PRs |
| External luck surface | Limited to direct manager and a few teammates ($N&#95;{\text{eff}} \approx 1$) | Everything shipped publicly on GitHub, personal blog, X, Hacker News, or niche communities—connecting passively 24/7 |
| Psychological feel & failure rate | Respectable, stable, zero public embarrassment, > 90% win rate | Counter-intuitive early on: ~43 of 50 (86%) receive silence, indifference, or criticism |
| Mid-tier payoff events | Almost no external inbound opportunities | Suppose 6 of 50 (12%) spark niche discussion, bringing cross-domain contacts, referrals, or side income |
| Odds of a step-change breakthrough | Tied to a single promotion ladder; 5-year odds $\approx 5\%$ | Even if per-project odds of triggering a major break (direct senior offer, breakout tool revenue, high-upside partnership) are $p = 3\%$, combined 50-trial odds reach $P = 1 - (1 - 0.03)^{50} \approx 78.2\%$ |
| Distribution after 5 years | Narrow normal distribution: income likely stays in a modest band while exposed to layoff/age left-tail risk | Floor is no lower than Person A's (day job intact), while odds of an order-of-magnitude leap are 10x+ higher; even if all 50 fail to go viral, a searchable public portfolio remains |

## 5. Three execution criteria

Putting this framework into practice does not depend on motivating yourself; it depends on structuring every unit of spare effort as an option that passes three checks:

1. **Capped cost**: Keep each bet to 2–4 weeks of effort. If a single failure causes serious financial, physical, or reputational damage, it is gambling rather than an option.
2. **Publicly indexable output**: Every deliverable needs a public URL where strangers can discover it. Unshared work leaves effective trial count at $N = 0$.
3. **Returns decoupled from hours worked**: Once live, the asset should keep accumulating feedback 24/7 while you sleep. Only code, content, products, and systems carry uncapped right-tail convexity.

Most people spend years trying to nudge an inelastic $p$ from $2\%$ to $5\%$. Engineering luck requires only three moves: cap single-trial cost $c$, scale independent public trials $N$, and leave upside $U$ uncapped—then let the law of large numbers work.
