console.log("hello world");
let currentsong = new Audio();
let songs = [];
let currfolder;
let currentSongIndex = -1;
let currentSongName = "";

function normalizeSongName(track) {
    return decodeURIComponent(String(track));
}

function secondsToMinutesSeconds(seconds) {
    if (isNaN(seconds) || seconds < 0) {
        return "00:00";
    }

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
}
async function getsongs(folder) {
    currfolder = folder;
    let folderUrl = new URL(`${folder}/`, window.location.href);
    let a = await fetch(folderUrl);
    let response = await a.text();
    console.log(response);

    let div = document.createElement("div");
    div.innerHTML = response;

    let as = div.getElementsByTagName("a"); // FIXED
    console.log(as);

    songs = [];

    for (let index = 0; index < as.length; index++) {
        const element = as[index]; // FIXED

        if (element.href.endsWith(".mp3")) { // FIXED
            const rawSongName = element.href.split(`/${folder}/`)[1] || "";
            songs.push(normalizeSongName(rawSongName));
        }
    }
    //show all songs in playlist
    let songul = document.querySelector(".songlist").getElementsByTagName("ul")[0]
    songul.innerHTML = ""
    for (const song of songs) {
        songul.innerHTML = songul.innerHTML + `<li>
    
    
                            <img class="invert" src="img/music.svg" alt="music" />
                            <div class="info">
                                <div>
                                    ${song}
                                </div> 
                                <div>
                                    siddhesh
                                </div>
                               
                            </div>
                            <span class="playnow ">Play Now</span>
                             <img class="invert" src="img/play.svg" alt="heart" />
                            
                        
    
   </li>`;
    }
    //attach a event listener to each song 
    Array.from(document.querySelector(".songlist").getElementsByTagName("li")).forEach(e => {
        e.addEventListener("click", () => {
            const songName = e.querySelector(".info").firstElementChild.textContent.trim();
            playMusic(songName);
        })
    })

    return songs;
}
const playMusic = (track, pause = false) => {
    const songName = normalizeSongName(track);
    currentsong.pause();
    let trackUrl = new URL(`${currfolder}/${encodeURIComponent(songName)}`, window.location.href);
    currentsong.src = trackUrl.href;
    currentsong.currentTime = 0;

    if (!pause) {
        currentsong.play();
        play.src = "img/pause.svg";
    }

    currentSongName = songName;
    currentSongIndex = songs.indexOf(songName);

    document.querySelector(".songinfo").textContent = songName;
    document.querySelector(".songtime").textContent = "00:00 / 00:00";

    localStorage.setItem("lastSong", songName);
}

async function displayAlbums() {
    const cardcontainer = document.querySelector(".cardcontainer");
    cardcontainer.innerHTML = "";

    try {
        const foldersResponse = await fetch("/songs/");
        const foldersHtml = await foldersResponse.text();
        const div = document.createElement("div");
        div.innerHTML = foldersHtml;

        const folderLinks = Array.from(div.getElementsByTagName("a"))
            .map((link) => link.getAttribute("href"))
            .filter(Boolean)
            .map((href) => href.replace(/\/$/, "").split("/").filter(Boolean).pop())
            .filter((name) => name && name !== "info.json" && name !== "playlistimg.jpeg");

        const folders = [...new Set(folderLinks)];

        for (const folder of folders) {
            try {
                const metaResponse = await fetch(`/songs/${folder}/info.json`);
                const meta = await metaResponse.json();

                const card = document.createElement("div");
                card.className = "card";
                card.dataset.folder = folder;
                card.innerHTML = `
                    <div class="play">
                        <img src="img/play.png" alt="play">
                    </div>
                    <img src="/songs/${folder}/playlistimg.jpeg" alt="playlist1">
                    <h2>${meta.title || folder}</h2>
                    <p>${meta.description || ""}</p>
                `;

                card.addEventListener("click", async () => {
                    songs = await getsongs(`songs/${folder}`);
                    currentSongIndex = -1;

                    if (songs.length) {
                        playMusic(songs[0], false);
                        currentSongIndex = 0;
                        play.src = "img/pause.svg";
                    }
                });

                cardcontainer.appendChild(card);
            } catch (error) {
                console.warn(`Could not load album ${folder}`, error);
            }
        }
    } catch (error) {
        console.warn("Could not list album folders", error);
    }
}

async function main() {
    {

        await getsongs("songs/ncs");
        let lastSong = localStorage.getItem("lastSong");

        if (lastSong && songs.includes(lastSong)) {
            playMusic(lastSong, true);   // Load but don't play
        } else {
            playMusic(songs[0], true);   // First visit: load first song
        }
        console.log(songs);

        //display all the albums on the page 
        displayAlbums();

        //attach event listener to play next nad prev  button
        play.addEventListener("click", () => {
            if (currentsong.paused) {
                currentsong.play();

                play.src = "img/pause.svg";
            } else {
                currentsong.pause();
                play.src = "img/play.svg";
            }
        })

        //listen for the time update function 
        currentsong.addEventListener("timeupdate", () => {
            console.log(currentsong.currentTime, currentsong.duration);
            document.querySelector(".songtime").innerHTML = `${secondsToMinutesSeconds(currentsong.currentTime)}/${secondsToMinutesSeconds(currentsong.duration)}`

            document.querySelector(".circle").style.left = (currentsong.currentTime / currentsong.duration) * 100 + "%";

        })

        //add eventlistener to the seekbar 
        document.querySelector(".seekbar").addEventListener("click", (e) => {
            let percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100;
            document.querySelector(".circle").style.left = percent + "%";
            currentsong.currentTime = ((currentsong.duration) * percent) / 100;
        })


        //add event listener for hamburger 
        document.querySelector(".hamburger").addEventListener("click", () => {
            document.querySelector(".left").style.left = "0";
        });

        //close the sidebar on small screens
        document.querySelector(".close").addEventListener("click", () => {
            document.querySelector(".left").style.left = "-120%";
        });

        //add eventlistener to the prev and next button
        prevsong.addEventListener("click", () => {
            if (!songs.length) return;

            if (currentSongIndex <= 0) {
                currentSongIndex = songs.length - 1;
            } else {
                currentSongIndex -= 1;
            }

            playMusic(songs[currentSongIndex]);
        })


        //for prev button 
        nextsong.addEventListener("click", () => {
            if (!songs.length) return;

            if (currentSongIndex === -1 || currentSongIndex >= songs.length - 1) {
                currentSongIndex = 0;
            } else {
                currentSongIndex += 1;
            }

            playMusic(songs[currentSongIndex]);
        })

        // add an event to volume 
        document.querySelector(".range").getElementsByTagName("input")[0].addEventListener("change",
            (e) => {
                console.log("Setting volume to ", e.target.value);
                currentsong.volume = parseInt(e.target.value) / 100;
                if(currentsong.volume>0)
                {
                    document.querySelector(".volume>img").src =document.querySelector(".volume>img").src.replace("mute.svg","volume.svg")
                }

            })

        //add event to  mute the volume
        document.querySelector(".volume>img").addEventListener("click", e => {
           
            if (e.target.src.includes("img/volume.svg")) {
                e.target.src = e.target.src.replace("img/volume.svg","img/mute.svg") 
                currentsong.volume = 0;
                document.querySelector(".range").getElementsByTagName("input")[0].value = 0;
            }
            else{
               e.target.src = e.target.src.replace("img/mute.svg","img/volume.svg") 
                currentsong.volume = .10;
                 document.querySelector(".range").getElementsByTagName("input")[0].value = 10;
            }
        })


    }
    currentsong.addEventListener("loadeddata", () => {
        let duration = currentsong.duration;
        console.log(duration);
    });
}

main();


