# Blank Pack · 空白风格模板

一份**完全空白**的 pack 模板,用户复制一份改成自己的项目风格。

**Pack 是什么?** 一组 Markdown 文件,描述你的项目独有的:
- 设计框架(情绪基调、评分维度、系统类型)
- 视觉语汇(配色、材质、生图关键词)
- 玩家分群(画像、敏感度、语言口吻)
- 写作口吻(黑白名单词)

`game-design-*` 系列 skill 在工作时会 Read 你 pack 里的这些文件,
作为风格上下文注入流程。

---

## 文件清单

| 文件 | 用于 skill | 必填? |
|------|-----------|-------|
| [framework.md](framework.md) | `sy-game-design-impression`、`sy-game-design-impression-more` | 必填 |
| [visual-vocabulary.md](visual-vocabulary.md) | `sy-game-design-img-prompts` | 做生图才要 |
| [player-segments.md](player-segments.md) | `sy-game-design-player-comments` | 做玩家舆情才要 |
| [tone.md](tone.md) | 各设计 / 润色 skill | 建议必填 |

---

## 如何开始

1. 把整个 `blank-pack/` 目录复制到你的项目,改名:
   ```
   cp -r _shared-examples/blank-pack/ /path/to/your/project-pack/
   ```

2. 按每份文件开头的「填写指南」逐项替换占位。保留结构,只改内容。

3. 调用 skill 时传你的 pack 路径:

   **Claude Code**:
   ```
   > 用 D:\my-project\style-pack\ 做印象案,系统名"xxx"
   ```

   **OpenClaw / API**:
   ```json
   {
     "pack_path": "/path/to/your/project-pack/"
   }
   ```

---

## 最小可用 pack

想快速验证整个流程?**最少只需要两份文件**:
- `framework.md`(定义评分维度)
- `tone.md`(定义写作口吻)

其他文件可以后续补。skill 会在 pack 缺少对应文件时降级或提示。

---

## pack 设计提示

- **情绪基调**(framework.md §1)决定整个 pack 的气质,先写透这一节再写其他
- **评分维度**(framework.md §2)不限数量,但少于 3 维评分意义不大,多于 8 维评估时会看花眼。建议 3-6 维
- **玩家分群**(player-segments.md)必须基于**真实观察**,不要用 Bartle 四分类这种通用理论凑数
- **pack 更新**时,如果字段重命名了,记得搜一下所有用到这份 pack 的调用方
