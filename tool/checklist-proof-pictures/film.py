import datetime,os,shutil,subprocess
from playwright.sync_api import sync_playwright
ROOT='/home/claude/zavqera/apps/web/public/checklist-proof/'
D=datetime.date.today();iso=lambda n:(D+datetime.timedelta(days=n)).isoformat()
shutil.rmtree('fr',ignore_errors=True);os.makedirs('fr');lst=[]
def serve(r):
    n=r.request.url.split('/')[-1].split('?')[0]
    if 'trellocdn' in r.request.url: return r.fulfill(content_type='text/javascript',body='window.TrelloPowerUp={iframe:()=>parent.host.iframe()};window.locale="en";')
    p=('/home/claude/proof/' if n=='demo.html' else ROOT)+n
    r.fulfill(path=p) if os.path.exists(p) else r.fulfill(status=404)
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':960,'height':600},device_scale_factor=1.25,locale='en-US');er=[];pg.on('pageerror',lambda e:er.append(str(e)));pg.route('**/*',serve)
    pg.goto('http://demo.test/demo.html');pg.evaluate("openPage('section.html')");pg.wait_for_timeout(400);F=pg.frames[1]
    pos=[860,560];k=[0]
    def shot(d):
        n=f'fr/{k[0]:04d}.png';k[0]+=1;pg.screenshot(path=n);lst.append((n,d))
    def say(s):pg.evaluate("s=>{say.textContent=s}",s)
    def go(x,y,n=9):
        x0,y0=pos
        for i in range(1,n+1):
            t=i/n;t=t*t*(3-2*t);pg.evaluate("([x,y])=>cur.style.transform=`translate(${x}px,${y}px)`",[x0+(x-x0)*t,y0+(y-y0)*t]);shot(.04)
        pos[:]=[x,y]
    def to(sel,i=0,dx=.5,wait=True):
        h=F.locator(sel).nth(i).bounding_box();go(h['x']+h['width']*dx,h['y']+h['height']*.55)
    def click(sel,i=0):
        F.locator(sel).nth(i).click(force=True)
    say('Paste a list. Every line becomes a step.');shot(1.3)
    to('#add',dx=.25);click('#add');shot(.35)
    F.evaluate("""()=>{const d=new DataTransfer();d.setData('text','- Check the fridge temperature\\n- Clean the coffee machine\\n- Count the cash float');document.getElementById('add').dispatchEvent(new ClipboardEvent('paste',{clipboardData:d,bubbles:true,cancelable:true}))}""")
    pg.wait_for_timeout(300);F.evaluate("document.activeElement.blur()");shot(1.5)
    say('Give each step an owner and a due date.')
    for i,(o,d) in enumerate([('m1',iso(0)),('m2',iso(0)),('m3',iso(-1))]):
        to('select',i,.7);F.locator('select').nth(i).select_option(o);pg.wait_for_timeout(120);shot(.4 if i else .7)
        to('input[type=date]',i,.4);F.locator('input[type=date]').nth(i).fill(d);pg.wait_for_timeout(150);F.evaluate("document.activeElement.blur()");shot(.4 if i<2 else 1.6)
    say('Tick it, and say how you know it is done.')
    to('.tick',0);click('.tick',0);pg.wait_for_timeout(250);shot(.7)
    s='Photo in the log: 3 °C at 07:40'
    F.locator('.proof').nth(0).focus()
    for c in range(3,len(s)+3,3):
        F.locator('.proof').nth(0).press_sequentially(s[c-3:c]);shot(.07)
    shot(.6);F.evaluate("document.activeElement.blur()");pg.wait_for_timeout(200);go(880,500);say('The card shows what is done and what is late.');shot(2.6)
    # Second picture: every card in one list.
    pg.evaluate("""([a,b,c])=>{store.c1=[["a","Check the fridge temperature","m1",a,1,"Photo in the log: 3 °C at 07:40"],["b","Clean the coffee machine","m2",a,0,""],["c","Count the cash float","m3",b,0,""]];store.c2=[["d","Count beans and milk","m1",c,0,""],["e","Update the stock sheet","m2",c,0,""]];store.c3=[["f","Order oat milk","m1",b,0,""],["g","Pay the bakery invoice","m3",b,1,""]];ti.textContent='Who does what';inl.textContent='Every step on the board, late ones first';hd.style.display='none';cur.style.display='none';badges();say.textContent='See who does what across the whole board.'}""",[iso(0),iso(-1),iso(3)])
    pg.evaluate("openPage('board.html')");pg.wait_for_timeout(600);pg.evaluate("f.style.height='470px'");pg.screenshot(path='board.png')
    print(er,len(lst),sum(d for _,d in lst));b.close()
with open('l.txt','w') as o:
    for n,d in lst:o.write(f"file '{n}'\nduration {d}\n")
    o.write(f"file '{lst[-1][0]}'\n")
subprocess.run("ffmpeg -v error -y -f concat -safe 0 -i l.txt -vf \"scale=960:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=160:stats_mode=full[p];[b][p]paletteuse=dither=none:diff_mode=rectangle\" -fps_mode vfr steps.gif",shell=True)
print(os.path.getsize('steps.gif'))
subprocess.run("ffmpeg -v error -y -i steps.gif -vf \"fps=1,scale=480:-1,tile=4x5\" -frames:v 1 sheet.png",shell=True)
