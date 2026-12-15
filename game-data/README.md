# 游戏数据发布

Titan Fox v2.1.0 及以上通过本目录独立检查游戏资料更新。manifest.json 指向本次修订的全部数据和图片。内容文件以 SHA-256 命名。

在 Titan Fox 主项目运行 ext_tools/dataFormator/export_datasets.py 生成本目录的新增内容和清单。每次更新提高 revision，并把清单与其引用的新内容文件一起提交。旧内容文件用于历史修订与回滚。应用安装包和版本公告另行维护。
