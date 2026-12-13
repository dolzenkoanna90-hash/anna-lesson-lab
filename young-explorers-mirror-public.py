import concurrent.futures, hashlib, json, pathlib, posixpath, re, time, urllib.parse, urllib.request
manifest=json.loads(pathlib.Path("young-explorers-mirror-manifest.json").read_text())
root=pathlib.Path("young-explorers")
assert not root.exists()
base="https://okruzhayushchiy-mir-1-4-anna.dolzenkoanna90.chatgpt.site/"
def fetch(row):
 path,(size,digest)=row
 assert not pathlib.PurePosixPath(path).is_absolute() and ".." not in pathlib.PurePosixPath(path).parts
 for attempt in range(3):
  try:
   with urllib.request.urlopen(urllib.request.Request(base+urllib.parse.quote(path,safe="/"),headers={"User-Agent":"Mozilla/5.0","Accept":"*/*"}),timeout=25) as res:
    assert urllib.parse.urlparse(res.geturl()).hostname==urllib.parse.urlparse(base).hostname
    b=res.read(size+8192)
   if path.endswith(".html") and hashlib.sha256(b).hexdigest()!=digest:
    a=b.find(b"<script>(function(){function c(){var b=a.contentDocument")
    if a>=0:
     z=b.find(b"</script>",a)
     if z>=0:b=b[:a]+b[z+9:]
   assert len(b)==size and hashlib.sha256(b).hexdigest()==digest, ("SHA mismatch",path,len(b),size)
   if path.endswith(".html") and path!="urok/karty-offline.html":
    s=b.decode()
    for name in ("apple-touch-icon.png","favicon.png","club-icon.svg"):
     s=s.replace('href="/'+name+'"','href="'+posixpath.relpath(name,start=str(pathlib.PurePosixPath(path).parent))+'"')
    b=s.encode()
   q=root/path
   q.parent.mkdir(parents=True,exist_ok=True)
   q.write_bytes(b)
   return path
  except Exception:
   if attempt==2: raise
   time.sleep(attempt+1)
with concurrent.futures.ThreadPoolExecutor(max_workers=16) as pool:
 downloaded=list(pool.map(fetch,manifest.items()))
assert len(downloaded)==451 and (root/"index.html").is_file()
print("Verified",len(downloaded),"public files and adapted icon paths.")
