"""Run with Python Playwright and Edge while the local preview is running."""
import os
from playwright.sync_api import sync_playwright

BASE = os.environ.get("PORTFOLIO_URL", "http://127.0.0.1:4174/")
errors = []
with sync_playwright() as runner:
    browser = runner.chromium.launch(channel="msedge")
    for width, height in [(320, 568), (390, 844), (1280, 800)]:
        page = browser.new_page(viewport={"width": width, "height": height},
                                has_touch=width < 800, is_mobile=width < 800)
        page.on("pageerror", lambda err: errors.append(str(err)))
        page.goto(BASE, wait_until="domcontentloaded")
        page.wait_for_selector(".repo-row")
        page.evaluate("document.fonts.ready")
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        assert not page.locator(".pip-platform").count()
        count = page.evaluate("""()=>{
          stopTour();clearTimeout(timer);cancelAnimationFrame(animation);setSmall(true);
          const keys=Object.keys(scenes).filter(k=>!['buttonGame','catchWind','heist','project'].includes(k));
          function check(k,focus) {
            endStory();clearTimeout(timer);place(55,innerHeight-98,true);
            startStory(k,true,focus);
            if(story.approach) animateStory(performance.now()+20000);
            for(let ms=0;ms<18000 && story;ms+=135) {
              animateStory(story.start+ms);
              body.step(1/90,state());
              draw();
              if(!Number.isFinite(x+y+vx+vy))throw Error(k+' invalid position');
              if(x < -6 || y < -40 || x+player.offsetWidth>innerWidth+6 ||
                  y+player.offsetHeight>innerHeight+12)throw Error(k+' outside viewport at '+ms);
            }
            if(story || document.querySelector('#pip-magic') || CSS.highlights?.size ||
               sprite.canvas.style.opacity || sprite.canvas.style.transform)throw Error(k+' cleanup');
          }
          for(const k of keys) check(k,sceneTarget(k));
          for(const k of Object.keys(projectNotes)){
            const el=k==='zentor'?document.querySelector('.zentor-image'):
              ['crash','roblox'].includes(k)?document.querySelector('[data-gallery='+k+']'):
              document.querySelector('[data-repo="'+k+'"] .demo-preview');
            el.scrollIntoView({block:"center",behavior:"instant"});
            check("project",el);
          }
          return keys.length+Object.keys(projectNotes).length;
        }""")
        print(width, count, "scene and project timelines OK")
        page.close()
    browser.close()
assert not errors, errors
