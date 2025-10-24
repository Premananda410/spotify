console.log("lets write JavaScript");
let currentSong = new Audio();

let songs;

let currFolder;



function secondsToMinSec(inputSeconds) {
    if (isNaN(inputSeconds) || isNaN(inputSeconds) < 0) {
        return "00:00"
    }
    // Convert string to number and round to nearest second
    const totalSeconds = Math.floor(Number(inputSeconds));

    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    // Pad both minutes and seconds to always be 2 digits
    const formattedMinutes = String(minutes).padStart(2, '0');
    const formattedSeconds = String(seconds).padStart(2, '0');

    return `${formattedMinutes}:${formattedSeconds}`;
}


async function getSongs(folder) {
    currFolder = folder;
    let a = await fetch(`/${folder}/`);
    let response = await a.text();
    // console.log(response);
    let div = document.createElement("div")
    div.innerHTML = response;
    let as = div.getElementsByTagName("a")
    songs = []
    for (let index = 0; index < as.length; index++) {
        const element = as[index];
        if (element.href.endsWith(".mp3")) {
            songs.push(element.href.split(`/%5C${folder}%5C`)[1])
        }
    }
    // Show all the songs in the playlist
    let songUL = document.querySelector(".songList").getElementsByTagName("ul")[0]
    songUL.innerHTML = ""
    for (const song of songs) {
        songUL.innerHTML = songUL.innerHTML + `<li><img class="invert" src="images/music.svg" alt="musicLogo">
                            <div class="info">
                                <div>${song.replace(".mp3", "")}</div>
                                <div>Song Artist</div>
                            </div>
                            <div class="playnow">
                                <span>Play Now</span>
                                <img class="invert" src="images/play1.svg" alt="playnow">
                            </div></li>`
    }
    //Attach an event lishner to each song
    Array.from(document.querySelector(".songList").getElementsByTagName("li")).forEach(e => {
        e.addEventListener("click", element => {
            console.log(e.getElementsByTagName("div")[1].innerHTML);
            playMusic(e.getElementsByTagName("div")[1].innerHTML)
        })
    })

    return songs;
}

const playMusic = (track, pause = false) => {
    // let audio = new Audio("/%5Csongs%5C"+track+".mp3")
    currentSong.src = `/%5C${currFolder}%5C` + track + ".mp3"
    if (!pause) {
        currentSong.play();
        play.src = "images/pause.svg"
    }
    document.querySelector(".songinfo").innerHTML = track
    document.querySelector(".songtime").innerHTML = "00:00/00:00"
}

async function displayAlbum() {
    let a = await fetch(`/songs/`);
    let response = await a.text();
    let div = document.createElement("div")
    div.innerHTML = response
    let anchors = div.getElementsByTagName("a")

    let cardContainer = document.querySelector(".cardContainer")
    let array = Array.from(anchors)
    for (let index = 0; index < array.length; index++) {
        const e = array[index];


        if (e.href.includes("%5Csongs")) {
            let folder = e.href.split("/%5Csongs%5C")[1].replace("/", "")
            // Get the metadata of the folder
            let a = await fetch(`/songs/${folder}/info.json`);
            let response = await a.json();
            // console.log(response);
            cardContainer.innerHTML = cardContainer.innerHTML + `<div data-folder="${folder}" class="card">
                        <div class="play">
                            <svg width="51" height="50" viewBox="0 0 51 50" fill="none"
                                xmlns="http://www.w3.org/2000/svg">
                                <path
                                    d="M50.711 25C50.711 38.8071 39.5181 50 25.711 50C11.9039 50 0.710983 38.8071 0.710983 25C0.710983 11.1929 11.9039 0 25.711 0C39.5181 0 50.711 11.1929 50.711 25Z"
                                    fill="#0DDD33" />
                                <path
                                    d="M36.6769 23.6558C37.3494 24.0303 37.3643 24.9924 36.7037 25.3876L21.096 34.7231C20.4354 35.1182 19.5947 34.65 19.5828 33.8803L19.3019 15.696C19.29 14.9263 20.1158 14.4323 20.7883 14.8069L36.6769 23.6558Z"
                                    fill="black" />
                            </svg>

                        </div>
                        <img src="/songs/${folder}/cover.jpg" alt="1st card image">
                        <h3>${response.title}</h3>
                        <p>${response.description}</p>
                    </div>`
        }
    }
    // Load the playlist when card is clicked
    Array.from(document.getElementsByClassName("card")).forEach(e => {
        e.addEventListener("click", async item => {
            // console.log(item, item.currentTarget.dataset);
            songs = await getSongs(`songs%5C${item.currentTarget.dataset.folder}`);
            playMusic(songs[0].replace(".mp3", ""))
        })
    })
}

async function main() {
    // Get the list of all the songs
    await getSongs("songs%5Cncs");
    // console.log(songs.length);
    let random_no = Math.floor(songs.length * Math.random());
    playMusic(songs[random_no].replace(".mp3", ""), true)

    // Display all the albums on the page
    displayAlbum()

    //Attach an event lishner to play, next, and previous
    play.addEventListener("click", () => {
        if (currentSong.paused) {
            currentSong.play();
            play.src = "images/pause.svg"
        }
        else {
            currentSong.pause();
            play.src = "images/play1.svg"
        }
    })

    // Listen for time update
    currentSong.addEventListener("timeupdate", () => {
        // console.log(currentSong.currentTime, currentSong.duration);
        document.querySelector(".songtime").innerHTML =
            `${secondsToMinSec(currentSong.currentTime)}/${secondsToMinSec(currentSong.duration)}`
        document.querySelector(".circle").style.left = (currentSong.currentTime / currentSong.duration) * 100 + "%"
    })

    // Add an event listener to seekbar
    document.querySelector(".seekbar").addEventListener("click", e => {
        let percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100;
        document.querySelector(".circle").style.left = percent + "%";
        currentSong.currentTime = (currentSong.duration) * percent / 100
    })

    // Add an event listener to hamburger
    document.querySelector(".hamburger").addEventListener("click", () => {
        document.querySelector(".left").style.left = "0"
    })

    // Add an event listener to close button
    document.querySelector(".close").addEventListener("click", () => {
        document.querySelector(".left").style.left = "-120%"
    })

    // Add an event listener to previous
    previous.addEventListener("click", () => {
        console.log("previous clicked");
        let index = songs.indexOf(currentSong.src.split(`/%5C${currFolder}%5C`)[1])
        // console.log(songs, index);
        playMusic(songs[index - 1].replace(".mp3", ""));
    })

    // Add an event listener to next
    next.addEventListener("click", () => {
        console.log("next clicked");
        // console.log(currentSong.src.split("/%5Csongs%5C")[1]);
        let index = songs.indexOf(currentSong.src.split(`/%5C${currFolder}%5C`)[1])
        // console.log(songs, index);
        playMusic(songs[index + 1].replace(".mp3", ""));
    })

    // Add an event to volume
    document.querySelector(".range").getElementsByTagName("input")[0].addEventListener("change", (e) => {
        console.log("setting volume to", e.target.value);
        currentSong.volume = parseInt(e.target.value) / 100
    })

    // add event listener to mute the track
    document.querySelector(".volume>img").addEventListener("click" , e=>{
        // console.log(e.target);
        if (e.target.src.includes("images/volume.svg")) {
            e.target.src = e.target.src.replace("images/volume.svg","images/mute.svg")
            currentSong.volume = 0;
            document.querySelector(".range").getElementsByTagName("input")[0].value = 0;
        }
        else{
            e.target.src = e.target.src.replace("images/mute.svg","images/volume.svg")
            currentSong.volume = .10;
            document.querySelector(".range").getElementsByTagName("input")[0].value = 10;
        }
    })

}

main();
