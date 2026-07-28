---
title: 飞牛 NAS 部署 CowAgent 并开放局域网访问
date: 2026-07-12 15:00:00
tags:
  - CowAgent
  - 飞牛NAS
  - chatgpt-on-wechat
  - 部署
  - 局域网
categories: AI 探索
cover: https://bu.dusays.com/2026/06/25/6a3c190b7ec32.webp
permalink: /cowagent-fnnas-deploy/
slug: cowagent-fnnas-deploy
description: 本文记录在飞牛 NAS 上通过源码部署 CowAgent（chatgpt-on-wechat）并开放 Web 控制台局域网访问的完整流程，含配置修改、常见坑与速查命令。
comments: true
aside: false
---

# 飞牛 NAS 部署 CowAgent 并开放局域网访问

> 环境：飞牛 NAS（主机名 `fnnas`，普通用户 `FNNAS`，Python 3.11）
> CowAgent 源码位于 `/root/CowAgent/`，Web 控制台端口 `9899`

CowAgent 即 `chatgpt-on-wechat`（命令名 `cow`，包名 `cowagent`）。飞牛 NAS 没有自带浏览器，Web 控制台默认只监听 `127.0.0.1`，本机访问不了，所以需要把监听地址改成 `0.0.0.0`，让局域网内的电脑/手机能通过浏览器访问。

---

## 1. 获取 CowAgent

项目提供了一个 `docker-compose.yml`（引用的预构建镜像只有 `amd64` 版本，飞牛若为 ARM 架构会触发平台不匹配警告，可通过 `platform: linux/amd64` 模拟运行，或本地 `docker build` 自建 arm64 镜像）。

本次部署走的是**源码 + editable 安装**方式，源码在 `/root/CowAgent/`。

## 2. 配置文件位置

配置文件：

```
/root/CowAgent/config.json
```

关键默认值（节选）：

```json
{
  "channel_type": "web",
  "cow_lang": "zh",
  "web_port": 9899
}
```

默认**没有** `web_host` 字段，因此监听 `127.0.0.1`，只能本机访问。

## 3. 开放局域网访问

需要在 `config.json` 里加两个字段：

- `web_host`: `0.0.0.0` —— 监听所有网卡
- `web_password`: 自己设一个登录密码

### 推荐做法：用 sed 一行插入

在 `"web_port": 9899` 前面插入 `web_host` 和 `web_password`：

```bash
sudo sed -i 's/"web_port": 9899/"web_host": "0.0.0.0","web_password": "你的密码","web_port": 9899/' /root/CowAgent/config.json
```

> 终端自动换行会把长命令断成两行导致报错。如果复制粘贴失败，改用反斜杠续行，或直接用 `vi` 手动编辑。

验证是否改成功：

```bash
grep web_host /root/CowAgent/config.json
```

看到 `"web_host": "0.0.0.0"` 即成功。

### 替代做法：vi 手动编辑

```bash
sudo vi /root/CowAgent/config.json
```

1. 找到 `"web_port": 9899` 那一行
2. 按 `i` 进入编辑模式
3. 在 `"web_port"` 前面加上 `"web_host": "0.0.0.0", "web_password": "你的密码",`
4. 按 `Esc`，输入 `:wq` 回车保存

## 4. 重启 CowAgent

改完配置后重启服务，使 `0.0.0.0` 生效。

## 5. 从电脑访问

先查 NAS 的局域网 IP：

```bash
hostname -I
```

然后在电脑/手机浏览器打开：

```
http://NAS的IP:9899
```

例如 NAS IP 是 `192.168.1.100`，就访问 `http://192.168.1.100:9899`，输入第 3 步设的 `web_password` 登录。

---

## 常见坑

| 现象 | 原因 | 解决 |
|------|------|------|
| `python3 -c "..."` 报 `IndentationError` | 终端自动换行把命令截断、加了缩进 | 改用 `sed` 或 `vi` |
| heredoc `cat > /tmp/fix.py` 卡住 | 进了输入模式 | `Ctrl+C` 退出，改用 `sed` |
| `sed: no input files` / `Permission denied` | 命令被换行断成两行 | 用 `sudo` + 反斜杠续行，或 `cd /root/CowAgent` 后对 `config.json` 操作 |
| `cow skill install ...` 报 `Permission denied` 访问 `/root/CowAgent/cli/__init__.py` | `cow` 是 editable 安装，去 `/root/CowAgent/` 找源码；普通用户 `FNNAS` 没权限读 `/root` | 用 `sudo -i` 切到 root 再运行 `cow` |

## 常用命令速查

```bash
# 切到 root（CowAgent 在 /root 下，需要 root 权限）
sudo -i

# 查看配置
cat /root/CowAgent/config.json

# 改监听地址
sudo sed -i 's/"web_port": 9899/"web_host": "0.0.0.0","web_password": "你的密码","web_port": 9899/' /root/CowAgent/config.json

# 验证
grep web_host /root/CowAgent/config.json

# 查 NAS 局域网 IP
hostname -I
```
