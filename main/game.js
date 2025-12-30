const MATCH = JSON.parse(sessionStorage.getItem("codewar_match"));
if (!MATCH) location.href = "lobby.html";

document.getElementById("matchInfo").textContent =
  `${MATCH.mode.toUpperCase()} | ${MATCH.teamSize.toUpperCase()} | ${MATCH.matchId}`;

let teamTime = 900;
let enemyTime = 900;
let wins = 0;

const RANKS = [
  "Bronze Techie",
  "Silver Debugger",
  "Gold Architect",
  "Platinum Engineer",
  "Shadow Coder",
  "Elite Exploiter",
  "Cyber Overlord",
  "Hacker Legend"
];

const QUESTIONS = [
  { t:"Reverse String", d:"Reverse a string" },
  { t:"Palindrome Check", d:"Check palindrome" },
  { t:"Two Sum", d:"Return indices" }
];

const editor = ace.edit("editor");
editor.setTheme("ace/theme/monokai");
editor.session.setMode("ace/mode/javascript");
editor.setValue("// Code fast. Time is life.", -1);

/* Utilities */
function fmt(t){return Math.floor(t/60)+":"+String(t%60).padStart(2,"0");}
function update(){
  teamBar.style.width = (teamTime/900*100)+"%";
  enemyBar.style.width = (enemyTime/900*100)+"%";
  teamText.textContent = fmt(teamTime);
  enemyText.textContent = fmt(enemyTime);
}
function log(msg){
  logEl.innerHTML = `<div>⚔️ ${msg}</div>` + logEl.innerHTML;
}

/* Game flow */
function startQuestion(){
  const q = QUESTIONS[Math.floor(Math.random()*QUESTIONS.length)];
  qTitle.textContent = q.t;
  qDesc.textContent = q.d;
  log("New challenge started");
}

function run(){
  enemyTime = Math.max(0, enemyTime - 10);
  log("Run successful (-10s enemy)");
  check();
}

function submit(){
  enemyTime = Math.max(0, enemyTime - 20);
  log("Wave cleared (-20s enemy)");
  check();
}

function useSab(type, cost){
  if(teamTime < cost){ log("Not enough time"); return; }
  teamTime -= cost;
  log("Sabotage used: " + type);

  if(type === "meme"){
    const m = document.createElement("div");
    m.className = "meme";
    m.innerHTML = `<h1>💀 MEME NUKE 💀</h1>
      <video autoplay muted>
        <source src="https://www.w3schools.com/html/mov_bbb.mp4">
      </video>`;
    document.body.appendChild(m);
    setTimeout(()=>m.remove(),120000);
  }
  update();
}

function check(){
  update();
  if(enemyTime <= 0){
    wins++;
    rankLabel.textContent = RANKS[Math.min(wins, RANKS.length-1)];
    log("🏆 VICTORY");
    teamTime = enemyTime = 900;
    startQuestion();
  }
  if(teamTime <= 0){
    log("💀 DEFEAT");
    teamTime = enemyTime = 900;
    startQuestion();
  }
}

/* Init */
update();
startQuestion();
log("Match started");
