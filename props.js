// Small, original prop sprites. Rasterize each pattern once and reuse it.
const inks={x:"#19132e",p:"#52416f",b:"#9876d1",w:"#fff2ce",g:"#ffce61",o:"#ee793a",
  r:"#cb3954",c:"#5be4db",t:"#1c8286",l:"#a5e666",d:"#34875a",k:"#7b4437",a:"#ef9273",s:"#96bbde"};
const stamps={
  wheel:["...xxxxxx...","..xppppppx..",".xpxxxxxxpx.","xpx..xx..xpx","xpx.xggx.xpx","xpxxxwwxxxpx","xpxxxwwxxxpx","xpx.xggx.xpx","xpx..xx..xpx",".xpxxxxxxpx.","..xppppppx..","...xxxxxx..."],
  chest:["..xxxxxxxxx..",".xgkggggkgkx.","xgkogooogkogx","xgkogooogkogx","xxxxxxxxxxxxx","xggggxxxggggx","xokokxwxkokox","xkkkgggggkkkx","xxxxxxxxxxxxx"],
  fridge:["xxxxxxxxxxx","xsssssssssx","xswwwwwwwsx","xsxwwwwwwsx","xswwwwwwwsx","xxxxxxxxxxx","xswwwwwwwsx","xsxwwrrwwsx","xsxwwggwwsx","xswwwwwwwsx","xswwwwwwwsx","xswwwwwwwsx","xswwwwwwwsx","xxxxxxxxxxx",".xx.....xx."],
  sandwich:["...xxxxx...","..xgggggx..",".xgwgggwgx.","xxxxxxxxxxx","xldldldldlx","xrraarrrarx","xgggggggggx",".xxxxxxxxx."],
  moth:["xx.......xx","xrx..x..xrx","xogx.x.xgox","xgogxxxgogx",".xcoxpxocx.","..xxxbxxx..",".xgoxpxogx.",".xrrxxxrrx.","..xx...xx.."],
  snowman:["....xxxx....","....xppx....","..xxxxxxxx..","...xwwwwx...","...xwxwxxoo.","...xwwwwo...","..xxrrrrrx..","kxwwwwxwwxxk",".xwwwwgwwwx.",".xwwwwxwwwx.",".xwswwwwswx.","..xxxxxxxx.."],
  house:["......xx......",".....xrrx..xx.","....xroorxxkx.","...xrooorrxkx.","..xrogggoorrx.",".xrorrorrroorx","xxxxxxxxxxxxxx",".xwwwwwwwwwwx.",".xwxxwwxxxwwx.",".xwccwwxkkwwx.",".xwxxwwxkgwwx.",".xwwwwwxkkwwx.",".xxxxxxxxxxxx."],
  fire:[".....g.....","....go.....","....gog....","..r.ggog...","..roowog.r.","..rogwogor.","..rogggor..",".kkrorrkk..","xkkkkkkkkkx"],
  rocket:[".....x.....","....xrx....","...xrrrx...","...xwwwx...","..xwwwwwx..","..xwxxxwx..","..xwxcxwx..","..xwxxxwx..","..xwwwwwx..",".xrwwwwwrx.","xrrxxgxxrrx","xxx.ooo.xxx","....ogo....",".....g....."],
  frog:["..xxx...xxx..",".xlwlx.xlwlx.",".xlxlxxxlxlx.",".xlllllllllx.","xlllxxxxllxlx","xdlldddlldldx",".xdwwwwwwwdx.","xxdwwwwwwwdxx","xllxxxxxxxllx"],
  camera:["...xxxxxx....","xxxpppppxxxxx","xssgggggsswsx","xspxxxxxppppx","xppxcswxppppx","xppxcttxppppx","xppxxxxxppppx","xxxxxxxxxxxxx"],
  crown:["x.....x.....x","xg...xgx...gx","xgg.xgrgx.ggx","xgggxgggxgggx",".xgggggggggx.",".xgcrgwgrcgx.",".xxxxxxxxxxx."],
  car:[".....xxxxxxx....","....xccxxcccx...","...xcccxxtttcx..",".xxxxxxxxxxxxxx.","xrrrroogorrrrgxx","xooxxxooorxxxogx","xxxpppxxxxpppxxx","..xgwgx..xgwgx..","...xxx....xxx..."],
  fish:["....xxxx...","x..xccccx..","xcxtccwxcx.","xttccttttcx","x..xttttx..","....xxxx..."],
  coffee:["..xxxxx....",".xkkkkkxxx.","xwwwwwwwxwx","xwwrrwwwxwx","xwwwwwwwxx.",".xsssssx...","xxxxxxxxxxx"],
  moon:["...xxxxx..","..xwwsx...",".xwwsx....","xwwsx.....","xwwsx.....","xwwwsx...x",".xwwwsxxxw","..xwwwwwwx","...xxxxxx."],
  sun:["....g....",".g.....g.","...ggg...","..gwwwg..","g.gwwwg.g","..gwwwg..","...ggg...",".g.....g.","....g...."],
  plane:[".............xx","..........xxxwx",".......xxxwwwx.","....xxxwwwsswx.",".xxxwwwsswswx..","xxxxsswwwswx...","....xxwsswx....","......xxwx.....","........x......"],
  star:["....x....","...xgx...","...xgx...","xxxgwgxxx","xgggwgggx",".xgggggx.","..xgggx..",".xggxggx.",".xxx.xxx."],
  headphones:["...xxxxxxxxx...","..xsssssssssx..",".xsxxxxxxxxxsx.","xpx.........xpx","xpx.........xpx","xxxx.......xxxx","xgcx.......xcgx","xgcx.......xcgx","xgcx.......xcgx","xxxx.......xxxx"],
  suitcase:["....xxxxx....","....x...x....","xxxxxxxxxxxxx","xkogooooogokx","xkogooowogokx","xkogoorrogokx","xkogooooogokx","xxxxxxxxxxxxx","..x.......x.."],
  pad:["..xxxxxxxxx..",".xcccccccccx.","xxxxxxxxxxxxx","xwwwwxwxxwwx.","xwxxwwxwwwxx.","xwxxwxwxxwwx.","xwwwxxwwxwwx.","xwxxxwwxxxwx.","xwwwwwwwwwwx.","xxxxxxxxxxxx."],
  dragon:["...x.......x.....","...xgx....xgx....","...xggxxxxggx....","..xrrooooorrxx...","..xowwxoowwxox...","..xoxxoooxxoxxx..",".xrrrooooorrorgx.","xoooxoooooxoooox.","xxggggggggggggxx.","..xxwxxwxxxwxx...","....xxxxxxxx....."],
  hand:[".....xxx......","..xxxxgrxxxx..",".xroxxgoxgrxx.",".xgoxxgoxgoxgx","xorggggggggoxx","xogogoooooogx.","xroooooooorx..",".xrrrrrrrrx...","..xxxxxxxx...."],
  sword:["...........xx","..........xcx",".........xcwx","........xcwx.",".......xcwx..","......xcwx...","..x..xcwx....","..xgxcwx.....","...xggx......","...xgogx.....","..xkxxxgx....",".xkx...xx....","xgx.........."],
  note:["...xxxxxx","...xccccx","...xxtxtx","...x..xtx","...x.xxx.","xxxx.xcx.","xccx.xxx.","xxx......"]
};
const spriteCache=new Map();
function stamp(name,cx,cy,scale=3,rotation=0,flip=1) {
  if(!spriteCache.has(name)) {
    const rows=stamps[name];
    const image=document.createElement("canvas");
    image.width=Math.max(...rows.map(row=>row.length));image.height=rows.length;
    const brush=image.getContext("2d");
    rows.forEach((row,j)=>[...row].forEach((key,i)=>{
      if(inks[key]){brush.fillStyle=inks[key];brush.fillRect(i,j,1,1);}
    }));
    spriteCache.set(name,image);
  }
  const image=spriteCache.get(name);
  art.save();
  art.imageSmoothingEnabled=false;
  art.translate(cx,cy);art.rotate(rotation);art.scale(flip*scale,scale);
  art.drawImage(image,-image.width/2,-image.height/2);
  art.restore();
}
function caption(text,cx,cy,size=26,color="#fff0b7") {
  art.save();art.textAlign="center";art.textBaseline="middle";
  art.font=size+"px Jersey,monospace";art.lineWidth=4;art.strokeStyle="#201632";
  art.strokeText(text,cx,cy);art.fillStyle=color;art.fillText(text,cx,cy);art.restore();
}
function cord(ax,ay,bx,by,sag=15,width=6) {
  for(const [weight,color,offset] of [[width+3,inks.x,0],[width,scarfDye[0],0],[width*.32,scarfDye[1],-width*.24]]) {
    art.beginPath();art.moveTo(ax,ay+offset);
    art.quadraticCurveTo((ax+bx)/2,(ay+by)/2+sag+offset,bx,by+offset);
    art.strokeStyle=color;art.lineWidth=weight;art.stroke();
  }
}
function tinyPip(cx,cy,scale=1,dir=1) {
  art.save();art.translate(cx,cy);art.scale(scale*dir,scale);art.imageSmoothingEnabled=false;
  art.drawImage(sprite.canvas,-46,-36,92,73);art.restore();
}
