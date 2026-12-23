import sys, json
sys.path.insert(0, '/home/user/social-upload-mcp')
import youtube_client as yc
vid, when = sys.argv[1], sys.argv[2]
yt = yc._service()
v = yt.videos().list(part="snippet,status", id=vid).execute()["items"][0]
sn = v["snippet"]
sn["description"] = open('/home/user/santaexplained/out/description.txt', encoding='utf-8').read().strip()
sn["tags"] = ["christmas", "santa", "why does it snow", "snow", "snowflakes", "science for kids", "santa explained", "weather"]
body = {"id": vid, "snippet": {k: sn[k] for k in ("title", "description", "tags", "categoryId", "defaultLanguage", "defaultAudioLanguage") if k in sn},
        "status": {"privacyStatus": "private", "publishAt": when, "selfDeclaredMadeForKids": v["status"].get("selfDeclaredMadeForKids", False)}}
r = yt.videos().update(part="snippet,status", body=body).execute()
print(json.dumps({"status": r["status"], "tags": r["snippet"].get("tags")}, indent=1))
