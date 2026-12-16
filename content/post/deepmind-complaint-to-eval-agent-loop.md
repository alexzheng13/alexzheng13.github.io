---
title: "从用户吐槽到内部评测：DeepMind 的后训练 Agent 闭环"
date: 2026-12-16
slug: "deepmind-complaint-to-eval-agent-loop"
description: "拆解 Google DeepMind Gemini 后训练负责人 Melvin Johnson 披露的“外部抱怨 → 聚类 → 内部 Eval 提权”四步闭环、背后动因，以及 AI 产品团队可复刻的五层工程架构。"
categories: [AI Agents]
tags: [AI Agents, Evaluation, Post-Training, LLM-as-a-Judge, Gemini, DeepMind]
toc: true
---

大模型在公开榜单上的推理跑分越来越高，但这些数字已经很难预测真实用户在高频日常使用中是否顺手。真正暴露体验问题的，往往是用户在对话里碰到的具体别扭之处——语气说教、过度冗长、排版僵硬或敷衍省略。

在 2026 年 12 月 15 日的 Lenny's Podcast 访谈中，Google DeepMind Gemini 后训练负责人 Melvin Johnson 介绍了他们连接真实用户吐槽与内部评测体系的自动化 Agent 闭环。本文前两部分整理访谈披露的一手工作流与动因，第三部分拆解一套可供 AI 产品团队复刻的五层工程架构。

<!--more-->

**资料来源**：2026 年 12 月 15 日 [Lenny's Podcast 访谈（Google is cooking: Inside DeepMind's non-stop push to win the frontier）](https://www.lennysnewsletter.com/p/google-is-cooking) 及相关[报道整理](https://finance.biggo.com/news/fe8bef4401a52522)。Melvin 未公开 Google 内部系统的代码实现，但讲清楚了工作流、核心痛点以及内部排行榜权重的调整机制；第一、二部分为访谈披露的一手事实，第三部分为结合主流 Eval 工程实践整理的可落地架构。

## 1. 访谈披露的四步闭环

整套机制围绕一条直接的链路运转，把社交平台上的零散抱怨转化为下一轮训练目标：

```text
X 公开收集痛点
  → 自动化 Agent 抓取、解析与聚类（Complaint Buckets）
  → 映射对照内部评测流水线（Internal Eval Pipelines）
  → 高共鸣痛点提权至核心主榜单（Primary Tiers）→ 驱动下一轮 RL / SFT
```

### 1.1 主动向真实社区收集痛点

Melvin 会定期在 X（原 Twitter）直接发帖，公开询问社区用户当前模型（如 Gemini / Neon）哪里不好用、哪里坏了，以及哪些行为让人觉得烦躁。

### 1.2 自动化 Agent 抓取、解析与聚类

帖子发出后，Google 内部运行的一个自动化 AI Agent 会拉取评论区的海量回复（Replies），对这些非结构化的吐槽做解析、去噪与归类（Categorize），沉淀成一个个边界清晰的“抱怨桶（Complaint Buckets）”。

### 1.3 直接映射到内部评测集（Internal Evals）

分类后的外部痛点不会停留在产品周报里，而是直接与后训练团队内部的评测流水线（Eval Pipelines）做映射对照，用来核验“用户抱怨的问题，内部评测体系到底有没有覆盖到”。

### 1.4 动态提升评测指标优先级（Metric Promotion）

这是整套闭环里最关键的一步：如果某类痛点在 X 上引发了大规模共鸣，它会作为“真实世界信号（Real-world signal of truth）”，直接触发团队把原本处于二级、三级（Secondary / Tertiary）的行为指标提拔到核心主榜单（Primary Evaluation Tiers）中，从而直接改变下一轮后训练（RL / SFT）的优化目标。

## 2. 背后的三个驱动因素

结合 Melvin 在访谈中分享的后训练背景，这套闭环主要解决大模型进入“拼体验时代”后的三个盲区。

### 2.1 内部评测与公开榜单失灵

传统评估过度依赖推理跑分和公开 Leaderboard，团队发现榜单分数已经无法预测真实用户到底喜不喜欢用。内部测试框架（Test Harness）往往会掩盖真实用户在高频日常使用中一眼就能察觉的别扭之处，例如语气“爹味”、过度冗长、排版僵硬以及偷懒敷衍。

### 2.2 后训练瓶颈转向“找盲区”

前沿后训练的瓶颈早已不是算力规模，而是找到模型当前解决不了或表现糟糕的真实场景——模型已经答得很好的简单题在强化学习（RL）中几乎提供不了有效学习信号。X 上重度开发者与极客用户的即时吐槽，恰好构成了高密度的盲区与负样本来源。

### 2.3 为“牺牲 2% 能力换取体验”提供量化依据

在开发 Gemini Neon 时，团队首次在内部排行榜上放入了多于能力指标的行为指标，甚至刻意在能力与行为冲突时牺牲约 2% 的原始能力跑分，来换取更好的交互体感。要把主观的“手感与品味（Feel & Taste）”变成大规模团队可以对齐的工程目标，就必须把定性的社区抱怨转化为定量的 Eval 权重。

## 3. 创业与产品团队的可复刻工程架构

> **说明**：以下内容并非 Google 公开的内部代码细节，而是结合 Melvin 披露的思路与主流 Eval 工程实践，面向垂直 Agent 或 AI 应用团队做的轻量级架构拆解。

如果团队在做垂直 Agent 或 AI 应用，可以用五层流水线复刻一个“外部抱怨 → 内部评测集”的自动化闭环。

### 3.1 多渠道信号采集层（Ingestion）

除了抓取 X、Reddit、Discord、小红书等公开社区评论，还可以把客服工单、用户点踩（Thumbs Down）以及会话中反复重试（Regenerate、追问“不对，重来”）的日志统一接入同一条入库管线。

### 3.2 归因与聚类 Agent（Triage & Clustering）

用强推理模型把原始吐槽抽成统一的结构化记录，例如：

```yaml
trigger_scenario: "用户只要求给出结论或直接方案"
expected_behavior: "首段直接给出结论，按需展开"
actual_failure_mode: "先铺垫大段背景定义，结论埋在末尾"
severity: "high"
reproducible: true
```

再通过语义聚类合并同类项，自动统计每个“失败模式桶”的周环比声量，过滤偶发噪音，锁定高频结构性痛点。

### 3.3 评测映射与缺口检测（Eval Coverage Gap Check）

将每个高频抱怨桶与现有的内部评测集做检索比对，判定问题落在哪一类缺口上：

| 检索比对结果 | 原因判断 | 处理动作 |
| --- | --- | --- |
| 已有对应 Eval 但未拦截 | 指标权重过低，或打分 Rubric 过松 | 将指标提权至发版门禁，或改写 Rubric |
| 尚无对应 Eval（盲区） | 现有评测集未覆盖该真实失败模式 | 触发下一步半自动合成测试用例与准则 |

### 3.4 半自动合成行为 Rubric 评测集（Rubric-based Eval Generation）

Melvin 在同期分享中也强调，真实世界问题不能只靠二元单元测试（Pass / Fail），而要转向类似资深评审员的 Rubric 维度打分。

Agent 可以基于脱敏后的真实用户 Prompt 构造一组变体测试集，并自动草拟针对该痛点的判断准则（例如：“当用户只问结论时，首段必须直接给答案，禁止先铺垫背景定义”），经产品经理或设计师快速审核后，合入日常回归测试与 LLM-as-a-Judge 流水线。

### 3.5 发版门禁与反向反馈（Release Gate）

每次修改 Prompt、替换基座模型或完成微调后，自动运行这批用户痛点回归集；修复上线后，可以回溯原帖追踪社区后续反馈，让外部抱怨持续校准内部优化方向。
