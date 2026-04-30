# Changelog

本仓库的演化记录。最新版本在最上面。

格式参考 [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),版本号待首版正式 release 时启用 SemVer。

---

## [Unreleased]

### Added
- 17 个 `sy-game-design-*` skill,通过 pack 注入机制服务任意游戏项目
- pack 机制(`_shared-examples/blank-pack/`):framework / visual-vocabulary / player-segments / tone / exec-env / image-gen / rules
- Phase 7 分叉编排:🅐 提案路径(Word) / 🅑 可执行路径(7 个文档) / 🅒 双跑
- 角色降级矩阵:`exec-env.md` 角色字段缺失时,对应 skill 自动降级粒度
- 白盒原型 skill `sy-game-design-3js-mvp`(Three.js + HTML/CSS overlay,4 模式 LEVEL/UI/FIXED_CAM/HYBRID)
- 生图配置无锁:`pack.image-gen.md` 路由,支持 primary + fallback 单备链,API KEY 走环境变量名
- LICENSE (MIT) / CONTRIBUTING.md / .gitignore / 完整 README

### Design Decisions
- **骨架化,不是多风格 preset** —— 所有项目特有内容(配色 / 玩家画像 / 评分维度 / 工程约束)由用户自带 pack,skill 只管流程
- **可选 skill 默认跳过**(impression-tagging) —— 用户明确要求才做
- **player-comments 区分项目状态** —— 已上线用 WebSearch 抓真实评论锚点,未上线纯 pack 推断
- **dev-plan 不估工时** —— AI 估不准,留空让 TL/PM 填
- **system-spec 是可执行路径混合器** —— 其他 5 个并行 skill 从 spec 第八节"下游线索"取输入,避免重复读全文
- **原型 skill 图标运行时生图** —— 不打包美术资产,按 visual pack 调 `pack.image-gen` 配置的 skill 现场生成
- **API KEY 不写文件** —— 只配置 `api_key_env` 环境变量名,运行时由 skill 读环境变量
