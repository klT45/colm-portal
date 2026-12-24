import json
import sys
import urllib.error
import urllib.request

BASE = "http://127.0.0.1:8005/api"
results = []


def request(method, path, token=None, body=None):
    data = None if body is None else json.dumps(body).encode("utf-8")
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    req = urllib.request.Request(BASE + path, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            raw = resp.read().decode("utf-8")
            return resp.status, json.loads(raw) if raw else {}
    except urllib.error.HTTPError as e:
        raw = e.read().decode("utf-8", errors="replace")
        try:
            parsed = json.loads(raw) if raw else {}
        except json.JSONDecodeError:
            parsed = {"raw": raw}
        return e.code, parsed


def check(name, ok, detail=""):
    results.append((ok, name, detail))
    mark = "PASS" if ok else "FAIL"
    print(f"[{mark}] {name}")
    if detail:
        print(f"       {detail}")


def data_of(payload):
    if isinstance(payload, dict) and "data" in payload:
        return payload.get("data")
    return payload


print("=== 1. 管理员登录 ===")
status, payload = request("POST", "/auth/login", body={"username": "admin123", "password": "admin123"})
admin = data_of(payload) or {}
admin_token = admin.get("accessToken")
check("管理员登录", status == 200 and bool(admin_token), f"HTTP {status}, user={admin.get('user')}")

print("\n=== 2. 拉取站内信模板 ===")
status, payload = request("GET", "/admin/mail-templates", token=admin_token)
templates = data_of(payload) or []
codes = {item.get("code"): item for item in templates}
check("模板数量=2", isinstance(templates, list) and len(templates) == 2, json.dumps(list(codes), ensure_ascii=False))
reject = codes.get("TRAINING_REJECTED") or {}
approve = codes.get("TRAINING_APPROVED") or {}
check("不通过模板含 {{name}}", "{{name}}" in (reject.get("body") or ""), (reject.get("body") or "")[:80])
check("通过模板含 {{name}} 和 {{courseName}}", "{{name}}" in (approve.get("body") or "") and "{{courseName}}" in (approve.get("body") or ""))

print("\n=== 3. 内部用户登录并报名 ===")
status, payload = request("POST", "/auth/login", body={"username": "12345678", "password": "12345678"})
user = data_of(payload) or {}
user_token = user.get("accessToken")
user_id = (user.get("user") or {}).get("id")
check("内部用户登录", status == 200 and bool(user_token), f"HTTP {status}, userId={user_id}")

status, payload = request("GET", "/training/registrations/me", token=user_token)
mine = data_of(payload) or []
existing_course2 = next((item for item in mine if item.get("courseId") == 2), None)
registration_id = existing_course2.get("id") if existing_course2 else None
if existing_course2:
    check("内部用户已有第二届报名，复用", True, f"registrationId={registration_id}, status={existing_course2.get('reviewStatus')}")
else:
    status, payload = request("POST", "/training/courses/2/registrations", token=user_token, body={
        "name": "金小淳",
        "gender": "1",
        "email": "12345678@example.com",
        "phone": "13800138000",
        "affiliation": "中山大学",
        "workStudyStep": "1",
        "hasGroup": False,
        "linuxLevel": 5,
        "hasSkilledProgramLanguage": True,
        "programLanguages": "Python",
        "whyRegister": "接口测试站内信",
        "hasUsedModel": False,
        "researchDirection": "陆面模式",
        "hasColmPlan": False,
        "researchExperience": "接口自动化测试",
    })
    created = data_of(payload) or {}
    registration_id = created.get("id")
    check("提交第二届报名", status == 200 and bool(registration_id), f"HTTP {status}, payload={json.dumps(payload, ensure_ascii=False)[:300]}")

if not registration_id:
    print("无法拿到报名 ID，终止后续审核测试")
    sys.exit(1)

print("\n=== 4. 管理员审核不通过 ===")
status, payload = request("PATCH", f"/admin/training/registrations/{registration_id}/review", token=admin_token, body={
    "reviewStatus": "-1",
    "reviewMark": "场地名额有限",
})
reviewed = data_of(payload) or {}
check("审核不通过接口", status == 200 and reviewed.get("reviewStatus") == "-1", f"HTTP {status}, status={reviewed.get('reviewStatus')}")

print("\n=== 5. 用户收件箱应收到不通过信 ===")
status, payload = request("GET", "/mails/unread-count", token=user_token)
unread = (data_of(payload) or {}).get("unreadCount")
check("未读数 >= 1", status == 200 and (unread or 0) >= 1, f"HTTP {status}, unread={unread}")

status, payload = request("GET", "/mails", token=user_token)
mails = data_of(payload) or []
reject_mail = next((item for item in mails if item.get("templateCode") == "TRAINING_REJECTED" and item.get("relatedId") == registration_id), None)
check("存在不通过站内信", bool(reject_mail), f"mails={len(mails)}")
if reject_mail:
    body = reject_mail.get("body") or ""
    check("不通过信已替换真实姓名 金小淳", "金小淳" in body and "{{name}}" not in body, body[:120].replace("\n", " / "))
    check("不通过信未残留占位符", "{{" not in body)
    check("不通过信主题正确", "报名结果通知" in (reject_mail.get("subject") or ""))

    print("\n=== 6. 打开邮件标已读 ===")
    status, payload = request("GET", f"/mails/{reject_mail['id']}", token=user_token)
    opened = data_of(payload) or {}
    check("打开后 isRead=true", status == 200 and opened.get("isRead") is True)
    status, payload = request("GET", "/mails/unread-count", token=user_token)
    unread_after = (data_of(payload) or {}).get("unreadCount")
    check("打开后未读数下降", status == 200 and (unread_after or 0) < (unread or 0), f"before={unread}, after={unread_after}")

print("\n=== 7. 管理员再审核通过 ===")
status, payload = request("PATCH", f"/admin/training/registrations/{registration_id}/review", token=admin_token, body={
    "reviewStatus": "2",
    "reviewMark": "欢迎参加",
})
reviewed = data_of(payload) or {}
check("审核通过接口", status == 200 and reviewed.get("reviewStatus") == "2", f"HTTP {status}, status={reviewed.get('reviewStatus')}")

status, payload = request("GET", "/mails", token=user_token)
mails = data_of(payload) or []
approve_mail = next((item for item in mails if item.get("templateCode") == "TRAINING_APPROVED" and item.get("relatedId") == registration_id), None)
check("存在通过站内信", bool(approve_mail), f"mails={len(mails)}")
if approve_mail:
    body = approve_mail.get("body") or ""
    check("通过信已替换真实姓名 金小淳", "金小淳" in body and "{{name}}" not in body, body[:140].replace("\n", " / "))
    check("通过信已替换课程名", "第二届" in body, body[:140].replace("\n", " / "))

print("\n=== 8. 未登录访问收件箱应 401 ===")
status, payload = request("GET", "/mails")
check("未登录 /mails = 401", status == 401, f"HTTP {status}")

print("\n=== 9. 管理员改模板后新审核使用新内容 ===")
if approve:
    new_subject = "【测试改模板】CoLM 报名通过通知"
    status, payload = request("PUT", f"/admin/mail-templates/{approve['id']}", token=admin_token, body={
        "name": approve.get("name"),
        "subject": new_subject,
        "body": approve.get("body"),
        "enabled": True,
    })
    updated = data_of(payload) or {}
    check("保存通过模板新主题", status == 200 and updated.get("subject") == new_subject, f"HTTP {status}, subject={updated.get('subject')}")

    status, payload = request("PATCH", f"/admin/training/registrations/{registration_id}/review", token=admin_token, body={
        "reviewStatus": "2",
        "reviewMark": "二次通过",
    })
    check("再次审核通过", status == 200, f"HTTP {status}")
    status, payload = request("GET", "/mails", token=user_token)
    mails = data_of(payload) or []
    latest_approve = next((item for item in mails if item.get("templateCode") == "TRAINING_APPROVED" and item.get("subject") == new_subject), None)
    check("新信使用改后的主题", bool(latest_approve), f"latest subjects={[item.get('subject') for item in mails[:3]]}")

    request("PUT", f"/admin/mail-templates/{approve['id']}", token=admin_token, body={
        "name": approve.get("name"),
        "subject": approve.get("subject"),
        "body": approve.get("body"),
        "enabled": True,
    })

failed = [item for item in results if not item[0]]
print("\n========== 汇总 ==========")
print(f"通过 {len(results) - len(failed)} / {len(results)}")
if failed:
    print("失败项：")
    for _, name, detail in failed:
        print(f" - {name}: {detail}")
    sys.exit(1)
print("全部通过")
