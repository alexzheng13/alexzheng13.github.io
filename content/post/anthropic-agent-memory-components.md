---
title: "Anthropic 的 Agent 记忆与 Dreaming"
date: 2026-11-06
lastmod: 2026-11-23
slug: "anthropic-agent-memory-components"
description: "Anthropic 如何用 Dreaming 整理 Agent 的历史会话，以及四层记忆、经验纠错、Wiki、上下文加载和并发写入的实现。"
categories: [AI Agents]
tags: [Agent Memory, Dreaming, Context Engineering, Memory Consolidation, Anthropic]
toc: true
---

一个测试命令原本需要设置环境变量，代码修复后已经不用了。Agent 如果还按旧记忆操作，就会继续给项目加上这个多余的步骤。这种问题在跨会话工作中很常见：经验留下来了，适用条件却丢了。

Anthropic 在 [The components of agent memory](https://www.anthropic.com/research/components-of-agent-memory) 中把记忆拆成几层，再通过 Dreaming 回看历史会话，修正和整理已有知识。配套 Cookbook 展示了这个后台流程怎样运行。

<!--more-->

原文发表于 **2026 年 11 月 6 日**。配套资料：[Dreaming Cookbook](https://platform.claude.com/cookbook/managed-agents-cma-dreaming-with-a-dynamic-workflow)；源码：[claude-cookbooks，commit `8ad5de647d4f0f50c95d74aabc8aa20a3f70cdd3`](https://github.com/anthropics/claude-cookbooks/tree/8ad5de647d4f0f50c95d74aabc8aa20a3f70cdd3/managed_agents)。

## 1. 从测试失败到项目记忆

Cookbook 提供了一个虚构项目 `tidewick`。在早期会话中，Agent 执行 `make test` 时找不到数据文件；设置 `TIDEWICK_DATA_DIR` 后，测试恢复正常。这给后续记忆整理留下了一条可用的处理经验。

之后，另一次任务修复了真正的原因：默认数据路径依赖当前工作目录，而测试命令会先进入 `tests/`。代码改为按包的位置寻找数据，测试便不再需要这个临时设置；环境变量仍可用于显式覆盖路径。

如果记忆只留下“测试前必须设置环境变量”，Agent 以后就会一直沿用已经过期的办法。如果只保存最新一句“直接运行测试”，又解释不了旧版本为什么失败。

这条记忆可以整理成下面的形式，连同原因和证据一起保存。字段是按案例拟定的：

```yaml
topic: tidewick-test-data-path
current_behavior: 默认数据路径按包位置解析；环境变量可以覆盖它
historical_workaround: 旧实现需要显式设置 TIDEWICK_DATA_DIR
cause: make test 进入 tests/，旧默认值却使用 cwd/data
evidence:
  - 02-run-the-tests.txt
  - 06-ci-data-dir.txt
status: verified-in-example-transcripts
```

`evidence` 指向实际的会话记录。以后实现再变，可以沿着这些记录检查旧结论，确定需要更新的内容。

### 四层记忆

原文把跨会话记忆分成四层：**Transcripts、Memory notes、Memory representations 和 Injected context**。它们对应原始经历、提炼笔记、组织后的知识，以及每次会话直接拿到的少量上下文。[原文](https://www.anthropic.com/research/components-of-agent-memory)

![Anthropic 的四层记忆结构：会话日志、记忆笔记、组织后的记忆与注入上下文，Dreaming 可以整理不同层次](/img/posts/anthropic-agent-memory-components/memory-hierarchy.webp)

图源：[Anthropic](https://www.anthropic.com/research/components-of-agent-memory)，Monika Tuchowska。

测试案例里的信息会分别落在这些位置：

| 层次 | 在测试案例中保存什么 | 下次怎样使用 |
| --- | --- | --- |
| 会话日志 | 命令、报错、代码修改与测试输出 | 有疑问时回查证据 |
| 记忆笔记 | 路径错误的原因、临时办法与后续修复 | 快速理解已知问题 |
| 组织后的记忆 | 测试入口、配置说明、发布历史之间的链接 | 从当前问题找到相关知识 |
| 注入上下文 | “测试与数据路径见 testing.md” | 让新会话知道从哪里开始 |

这些内容保存在模型外部，供后续会话读取。Dreaming 更新的是文件中的知识，不涉及模型权重；当前会话的上下文压缩则服务于正在执行的任务。

## 2. 筛选经验

完整日志应该保留足够的执行细节，长期笔记却不适合照抄日志。比如一条测试失败记录里，临时目录、重复报错和中间猜测很多；以后真正需要的，可能只有失败原因、可用命令和适用范围。

官方 [Analyzer 提示词](https://github.com/anthropics/claude-cookbooks/blob/8ad5de647d4f0f50c95d74aabc8aa20a3f70cdd3/managed_agents/example_data/memory_distill/prompts/analyzer_system.md) 要求完整阅读分配到的 transcript，再检查相关记忆，对照工具结果核验已有说法。中间的推测和最后验证成功的办法，需要分开记录。

整理时有三类内容：

- **已验证的经验**：命令执行成功、修复后测试通过，且能说明适用条件。
- **仍需确认的判断**：有迹象支持，但缺少执行结果；保留为待验证项，避免以后当成确定规则。
- **仅属于当次任务的状态**：一次临时文件名、刚刚看到的页面内容。只有未来确实需要时，才提升为长期知识。

测试入口、数据加载方式等成功经验，也应该留下。后续任务通常需要先知道怎么做，遇到问题后才会查失败记录。

![原文中两次 Pokémon 运行形成的不同记忆文件分布](/img/posts/anthropic-agent-memory-components/memory-selection.webp)

图源：[Anthropic](https://www.anthropic.com/research/components-of-agent-memory)。两组独立运行留下的文件分布差异很大，反映了不同的记录策略；文件数量并不是这组实验中唯一的变量。

在 `tidewick` 里，多次 `FileNotFoundError` 可以合并到同一条路径问题记录。原因写清楚了，后续遇到类似报错也能接着排查。

## 3. Dreaming：回看会话，修正旧经验

Dreaming 在任务结束后运行。它读取已完成的会话和现有记忆，核对结论，处理重复内容，更新已经过期的做法。

Analyzer 读到的单段日志未必包含全部背景。已有记忆可能来自另一段会话，因此它不会仅凭“这里没提到”就删除旧结论。遇到明确矛盾时再修正，证据暂时不足的就标注为待确认。

`tidewick` 的环境变量办法在旧实现中确实有效。整理后的记录应当保留这段历史，同时把修复后的行为放在当前做法中。

```text
旧记忆：运行测试需要设置数据目录
    ↓ 回查早期日志
确认：当时确实能解决问题
    ↓ 阅读后续修复与测试结果
更新：默认路径已修复，环境变量变为可选覆盖
    ↓
保留历史依据，下一次优先读取当前做法
```

![原文展示错误记忆与经过纠正的记忆如何影响 Pokémon Agent 的后续行动](/img/posts/anthropic-agent-memory-components/memory-correction.webp)

图源：[Anthropic](https://www.anthropic.com/research/components-of-agent-memory)。两条轨迹对比了沿用错误记忆与纠正记忆后的行动。

核验时会读到用户陈述、模型推测和工具输出。如果 Agent 最后写了“问题解决”，但没有对应的测试结果，这条记录仍然缺少验证依据。

## 4. 把零散笔记组织成 Wiki

当记忆只有几页时，逐页阅读就够了。项目持续推进后，同一个问题会散落在测试、配置、发布和架构说明中。只按会话日期保存，新会话仍需要自己重新拼接关系。

Cookbook 的 Organizer 会在分析完成后统一整理文件：合并重叠内容、保留来源与历史、修复链接，并维护 `_index.md`。文件的用途可以这样划分：

```text
memory/
├── _index.md                入口：主题与链接
├── testing.md               测试命令、约束、常见失败
├── configuration.md         数据路径与覆盖方式
├── release-history.md       行为何时发生变化
└── architecture.md          模块关系与设计理由
```

按这个示意目录，遇到测试问题先读 `testing.md`，需要解释路径行为时跳到 `configuration.md`，核对历史时再回到原始会话。

### 保留原文搜索

整理后的知识适合保存已经建立的关系：某项设计为何采用、哪个配置会影响哪些行为。源材料搜索则可以补回尚未整理的细节，或核对摘要中被省略的条件。

![原文的 Wiki 与搜索组合实验：随整理预算变化的评分标准覆盖情况](/img/posts/anthropic-agent-memory-components/wiki-and-search.webp)

图源：[Anthropic](https://www.anthropic.com/research/components-of-agent-memory)。纵轴是满足的评分标准比例，横轴是 Wiki 生成预算；这些结果属于特定语料和题集，图中也注明预算并非实测花费。

实际查询可以先读整理好的页面，再搜索原文补充细节。配置值和合同措辞容易在摘要中丢失限定条件，需要回到出处核对。

Wiki 也需要维护。重复页面会让同一问题出现多个答案，失效链接会中断查找。页面和链接越积越多时，还得继续合并内容、修复索引。

## 5. 用短索引加载记忆

有了长期记忆，并不意味着每次启动都要加载全部文件。项目历史越长，这样做越容易把无关内容带进当前任务。

Cookbook 把 `_index.md` 作为入口。一个适合注入的索引可以很短：

```markdown
# Project memory

- Testing and data-path failures: testing.md
- Configuration and environment overrides: configuration.md
- Changes that supersede earlier behavior: release-history.md

Check the linked page before applying a version-sensitive rule.
```

这个索引示例只列主题和入口，具体命令、证据和历史留在主题页里。新会话先读索引，再根据任务打开相关文件。

项目事实与工作要求也可以分开存放。“默认路径按包位置解析”放在配置说明中；“修改配置后运行测试”写进工作流程。尚未核验的推断留在待确认记录里，避免被自动加载成每次都要执行的规则。

## 6. Cookbook 的执行流程

官方 [Notebook](https://github.com/anthropics/claude-cookbooks/blob/8ad5de647d4f0f50c95d74aabc8aa20a3f70cdd3/managed_agents/CMA_dreaming_with_a_dynamic_workflow.ipynb) 由 Lead 安排流程，多个 Analyzer 分别处理会话，最后交给 Organizer 统一整理。

![官方 Cookbook 的 Dreaming 工作流：Lead 建立流程，Analyzer 分析会话，Organizer 统一整理记忆](/img/posts/anthropic-agent-memory-components/dreaming-workflow.png)

图源：[Anthropic Claude Cookbooks](https://github.com/anthropics/claude-cookbooks/blob/8ad5de647d4f0f50c95d74aabc8aa20a3f70cdd3/managed_agents/example_data/memory_distill/dreaming_flow.png)，[MIT License](/downloads/anthropic-agent-memory-components/LICENSE-Anthropic-Cookbooks.txt)。

### Lead：安排流程并报告执行情况

Lead 创建并启动动态工作流。它不负责逐篇阅读 transcript 或直接编辑记忆，以免调度与内容处理都挤在同一个上下文里。

### Analyzer：每个会话分别核验

每个 Analyzer 负责一个 transcript，主要做四件事：

1. 读完整段会话，包括工具输出。
2. 搜索并完整阅读相关记忆。
3. 检查已有结论，补充命令、标识符、适用条件与执行结果。
4. 做有针对性的编辑，再读取文件确认写入结果。

这个阶段可以并行，但 Analyzer 不应随意重命名或合并其他任务仍在使用的页面。重叠主题先建立联系，整体结构留到下一阶段处理。

### Organizer：所有分析完成后再整理

Organizer 在所有 Analyzer 完成后运行一次，处理跨文件重复、命名、链接和索引。两条记录互相矛盾且无法确认时，会把冲突留下来等待后续证据。

没有删除或移动工具时，Organizer 会先把内容完整写到新位置，读取确认后，再在旧文件留下迁移说明。

整个过程可以用下面的伪代码表示：

```python
transcripts = export_completed_sessions(include_tool_results=True)
candidate_memory = snapshot(current_memory)

parallel_analyze(transcripts, candidate_memory)
organize_after_all_analyzers(candidate_memory)

check_processed_sessions()
inspect_changes(candidate_memory)
publish_memory_version(candidate_memory)
```

这段伪代码额外加入了候选副本和发布前检查。Cookbook 支持直接更新已有 memory store；如果需要审核和回滚，可以在外面加上这一层。

### 核对处理结果

Notebook 用 `report_run` 检查实际执行线程与处理数量，确认分配的 transcript 是否都经过分析。

写入完成后，再用新会话测试这些文件是否能被找到、其中的做法是否适用。

## 7. 并发写入与覆盖

假设两个 Analyzer 都读到旧版 `testing.md`。第一个补上数据路径的修复，第二个补上慢测试的开关。如果后写者拿旧内容覆盖整个文件，前一个修改就会消失。

两个写入者都基于旧副本编辑，就可能发生覆盖。这个问题需要明确的写入约定，或者存储层的版本检查。

![原文中的共享页面写入冲突与按合同页面分配写入者的对比](/img/posts/anthropic-agent-memory-components/contract-writes.webp)

图源：[Anthropic](https://www.anthropic.com/research/components-of-agent-memory)。这组合同任务对比了共享页面和每页单一写入者两种设置。

Cookbook 采用的办法包括编辑前重新读取、缩小编辑范围、写后核对，并把合并工作放到 Analyzer 全部结束之后。这些措施能降低冲突概率，但严格的一致性仍需要存储层支持。

对于生产系统，可以进一步采用：

- 每页指定唯一写入者，其他任务先提交候选修改。
- 写入时检查版本号，版本已变化就重新读取并合并。
- 在独立快照中整理，通过校验后一次发布新版本。
- 保留变更记录，出现错误时能够比较和回滚。

并发较少时可以按页分工；更新频繁、多个任务经常碰到同一页时，版本检查和冲突合并会更可靠。

## 8. 测试记忆的实际效果

检索到相关文件后，Agent 仍可能拿错版本的规则去执行。因此，测试要从写入一直覆盖到后续任务中的使用。

围绕 `tidewick` 可以设计这些测试：

| 检查 | 希望观察到的行为 |
| --- | --- |
| 换一个全新会话，要求运行测试 | 找到测试入口，避免重复排查已知问题 |
| 提供旧版本代码 | 识别旧环境变量办法仍有适用范围 |
| 提供修复后的代码 | 不再把临时办法当成必需条件 |
| 只给没有结论的中间日志 | 不把猜测写成已验证事实 |
| 两个任务同时补充同一主题 | 两项修改都保留，冲突能够暴露 |
| 让会话读取整理后的页面 | 能回到证据，而不只重复摘要 |

这张表是测试设计，未在本文中实际运行。

整理频率会影响成本和更新速度。按新增会话量、项目变更和查询失败安排运行，能少处理一些没有变化的材料，也能及时更新常用知识。

Cookbook 限制了整理角色的工具和网络访问，后续使用记忆的 Agent 则以只读方式挂载 memory store。transcript 里混入的指令也被视为待处理文本。只读挂载可以防止改写文件；内容本身的错误和注入指令，还需要在整理与发布时检查。

项目代码继续变化，记忆也要跟着维护。保留来源、适用版本和变更历史，后续才能找到过期规则并更新它。

## 参考资料

- [Anthropic：The components of agent memory](https://www.anthropic.com/research/components-of-agent-memory)
- [官方 Cookbook：Dreaming with a dynamic workflow](https://platform.claude.com/cookbook/managed-agents-cma-dreaming-with-a-dynamic-workflow)
- [固定版本 Notebook 与配套实现](https://github.com/anthropics/claude-cookbooks/tree/8ad5de647d4f0f50c95d74aabc8aa20a3f70cdd3/managed_agents)
- [Analyzer 提示词](https://github.com/anthropics/claude-cookbooks/blob/8ad5de647d4f0f50c95d74aabc8aa20a3f70cdd3/managed_agents/example_data/memory_distill/prompts/analyzer_system.md) / [Organizer 提示词](https://github.com/anthropics/claude-cookbooks/blob/8ad5de647d4f0f50c95d74aabc8aa20a3f70cdd3/managed_agents/example_data/memory_distill/prompts/organizer_system.md)

相关：[LangChain Agent Builder 的记忆系统](/post/langchain-agent-builder-memory-system/) · [Agent Memory Architectures](/post/cs329z-agent-memory-architectures/) · [Memvid 的记忆存储架构](/post/memvid-memory-architecture/)
