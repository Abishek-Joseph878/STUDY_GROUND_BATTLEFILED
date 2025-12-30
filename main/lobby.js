let selectedMode = "campaign";
const CODELAB = "https://codelab.612151820.xyz/login";

/* ========= GAME DATA ========= */
let gameData = {
  coins: 2450,
  gems: 850,
  energy: 100,
  level: 42,
  username: "CodeWarrior",
  friends: []
};

// Load save
const saved = localStorage.getItem("studyground_data");
if (saved) {
  const parsed = JSON.parse(saved);
  gameData = {
    ...gameData,
    ...parsed,
    friends: parsed.friends || []
  };
}

// Save
function saveGame() {
  localStorage.setItem("studyground_data", JSON.stringify(gameData));
}

/* ========= AUDIO ========= */

// UI Click
const clickSound = new Audio("preview.mp3");
clickSound.volume = 0.5;
clickSound.preload = "auto";

// Start-Match Sound
const startSound = new Audio("nakime_biwa_sound.mp3");
startSound.volume = 0.7;
startSound.preload = "auto";

// ===== BGM PLAYLIST =====
const bgmTracks = [
  "Shingeki_no_Kyojin_OST_Hiroyuki_Sawano_-_Vogel_im_Kafig_(mp3.pm).mp3",
  "sounds/bgm2.mp3",
  "sounds/bgm3.mp3"
];

let currentTrack = 0;
const bgm = new Audio();
bgm.volume = 0.35;
bgm.loop = false;
bgm.preload = "auto";

// Fade helper (smooth transitions)
function fadeAudio(audio, target, duration = 800){
  const step = 50;
  const diff = target - audio.volume;
  const change = diff / (duration / step);

  const fade = setInterval(()=>{
    audio.volume += change;
    if ((change > 0 && audio.volume >= target) ||
        (change < 0 && audio.volume <= target)) {
      audio.volume = target;
      clearInterval(fade);
    }
  }, step);
}

function playBGM(index = 0){
  fadeAudio(bgm, 0.0, 500);

  setTimeout(()=>{
    currentTrack = index;
    if(currentTrack >= bgmTracks.length) currentTrack = 0;

    bgm.src = bgmTracks[currentTrack];
    bgm.currentTime = 0;

    bgm.play().catch(()=>{});

    fadeAudio(bgm, 0.35, 800);
  }, 450);
}

// auto-next song
bgm.addEventListener("ended", ()=>{
  playBGM(currentTrack + 1);
});

function playClick(){
  try{
    clickSound.currentTime = 0;
    clickSound.play();
  }catch{}
}

/* ========= ELEMENTS ========= */
const gate = document.getElementById("gate");
const lobby = document.getElementById("lobby");
const loading = document.getElementById("loading");

const friendPopup = document.getElementById("friendPopup");
const friendName = document.getElementById("friendName");
const friendList = document.getElementById("friendList");

const enterLobby = document.getElementById("enterLobby");
const openFriendsBtn = document.getElementById("openFriendsBtn");
const friendsPanel = document.getElementById("friendsPanel");
const closeFriends = document.getElementById("closeFriends");

const showAddPopup = document.getElementById("showAddPopup");
const closePopup = document.getElementById("closePopup");
const closePopup2 = document.getElementById("closePopup2");
const saveFriend = document.getElementById("saveFriend");

/* ========= CURRENCY UI ========= */
function updateUI(){
  coins.textContent = gameData.coins.toLocaleString();
  gems.textContent = gameData.gems.toLocaleString();
  energy.textContent = gameData.energy;
  level.textContent = gameData.level;
  username.textContent = gameData.username;
  avatar.textContent = gameData.username.substring(0,2).toUpperCase();
}

document.querySelectorAll(".currency-add").forEach((b,i)=>{
  b.onclick = e=>{
    e.stopPropagation();
    playClick();

    if(i===0) gameData.coins += 100;
    if(i===1) gameData.gems += 50;

    updateUI();
    saveGame();
  };
});

/* ========= ENTER LOBBY ========= */
enterLobby.onclick = async ()=>{
  playClick();

  try{await document.documentElement.requestFullscreen();}catch{}

  gate.style.display="none";
  lobby.style.display="block";

  updateUI();

  // start playlist
  playBGM(0);
};

/* ========= FRIEND PANEL ========= */
openFriendsBtn.onclick=()=>{
  playClick();
  friendsPanel.classList.add("active");
};

closeFriends.onclick=()=>{
  playClick();
  friendsPanel.classList.remove("active");
};

/* ========= FRIEND POPUP ========= */
showAddPopup.onclick=()=>{
  playClick();
  friendPopup.style.display="flex";
};

closePopup.onclick = closePopup2.onclick = ()=>{
  playClick();
  friendPopup.style.display="none";
  friendName.value="";
};

/* ========= FRIEND LIST ========= */
function renderFriends(){
  friendList.innerHTML="";

  if(!gameData.friends.length){
    friendList.innerHTML = `
      <div style="text-align:center;color:var(--muted);padding:20px;">
        No friends yet
      </div>`;
    return;
  }

  gameData.friends.forEach((f,i)=>{
    const row=document.createElement("div");
    row.className="friend-item";

    row.innerHTML=`
      <div>
        <span class="friend-status" style="background:${f.status==="online"?"#68c3a3":"#666"}"></span>
        ${f.name}
      </div>
      <span data-i="${i}" style="cursor:pointer;">✖</span>
    `;

    row.querySelector("span[data-i]").onclick=()=>{
      playClick();
      gameData.friends.splice(i,1);
      saveGame();
      renderFriends();
    };

    friendList.append(row);
  });
}

saveFriend.onclick=()=>{
  const name = friendName.value.trim();
  if(!name) return alert("Enter a name");

  playClick();

  gameData.friends.push({
    name,
    status: Math.random()>0.5?"online":"offline"
  });

  saveGame();
  friendName.value="";
  friendPopup.style.display="none";

  renderFriends();
};

renderFriends();

/* ========= MAP SELECT ========= */
document.querySelectorAll(".map-card").forEach(card=>{
  card.onclick=()=>{
    playClick();

    document.querySelectorAll(".map-card")
      .forEach(c=>c.classList.remove("active"));

    card.classList.add("active");

    selectedMode=card.dataset.mode;
    modeText.textContent =
      card.querySelector(".map-title").textContent;
  };
});

/* ========= START MATCH ========= */
startBtn.onclick=()=>{

  // ONLY start sound — no click overlap
  try{
    startSound.currentTime = 0;
    startSound.play();
  }catch{}

  loading.style.display="flex";

  setTimeout(()=>{
    if(selectedMode==="practice")
      window.location.href = CODELAB;
    else{
      alert("Match starting!");
      loading.style.display="none";
    }
  },1500);
};
