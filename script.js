console.log("Let's get started with some JavaScript!");
let currentsong = new Audio();
let songs;
let currfolder;

function secondsToMinutesSeconds(seconds) {
    if (isNaN(seconds) || seconds < 0) {
        return "00:00";
    }

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    const formattedMinutes = String(minutes).padStart(2, '0');
    const formattedSeconds = String(remainingSeconds).padStart(2, '0');

    return `${formattedMinutes}:${formattedSeconds}`;
}

async function displaysongs(folder) {
    currfolder = folder;
    let a = await fetch(`/${folder}/`)
    let response = await a.text();
    let div = document.createElement('div');
    div.innerHTML = response;
    let as = div.getElementsByTagName('a');
    songs = [];
    for (let i = 0; i < as.length; i++) {
        const e = as[i];
        if (e.href.includes('.mp3')) {
            songs.push(e.href.split(`/${folder}/`)[1])
        }
    }
    let songul = document.querySelector('.songlist').getElementsByTagName('ul')[0];
    songul.innerHTML = ""
    for (const song of songs) {
        songul.innerHTML += ` <li>
                        <img src="img/music.svg" alt="">
                        <div class="info">
                        <div class="songname">${song.replaceAll("%20", " ")}</div>
                        <div class="singer">Harry</div></div>
                        <div class="playnow">
                            <span>Play Now</span>
                            <img src="img/playnow.svg" alt="">
                        </div>
                    </li>`
    }
    Array.from(document.querySelectorAll(".songlist li")).forEach(e => {
    e.addEventListener('click', element => {
        playmusic(e.querySelector(".info").firstElementChild.innerHTML.trim())
    });
});

    return songs;

}

const playmusic = (track,pause=false)=>{ 
    currentsong.src = `/${currfolder}/`+track;
    if(!pause){
        currentsong.play();
        play.src="img/pause.svg"
    }
    document.querySelector(".musicname").innerHTML = decodeURI(track)
    document.querySelector(".time").innerHTML = "00:00 / 00:00"
}


async function displayAlbums() {
    console.log("Displaying albums...");
    let a = await fetch(`/songs/`)
    let response = await a.text();
    let div = document.createElement('div');
    div.innerHTML = response;
    // console.log(div)
    let anchors = div.getElementsByTagName('a');
    // console.log(anchors);
    // Array.from(anchors).forEach(e => {
    //     if(e.href.includes("/songs")){
    //         console.log(e.href.split("/").slice(-2)[1]);
    //     }
    // });
    let container = document.querySelector(".cards");
    let array = Array.from(anchors);
    for (let i = 0; i < array.length; i++) {
        const e = array[i];
        // console.log(e.href);
        if (e.href.includes('/songs/')) {
            let folder = e.href.split("/").slice(-2)[1]
            let a = await fetch(`/songs/${folder}/info.json`);
            let response = await a.json();
            container.innerHTML += `<div data-folder="${folder}" class="card">
                    <div class="play">
                        <img src="img/greenplay.svg" alt="">
                    </div>
                    <div class="img">
                        <img src="/songs/${folder}/cover.png" alt="">
                    </div>
                    <div class="title">${response.title}</div>
                    <div class="desc">${response.description}</div>
                </div>`
        }
    }
    console.log("Albums displayed.");

    Array.from(document.getElementsByClassName("card")).forEach(e=>{
        e.addEventListener('click',async item=>{
            // console.log(item.currentTarget.dataset.folder);
            songs = await displaysongs(`songs/${item.currentTarget.dataset.folder}`)
            playmusic(songs[0]);
        })
    })

}
async function main() {
    //display first default songs of particular album
    await displaysongs('songs/saiyaara');
    playmusic(songs[0],true);

    //display albums
    await displayAlbums();

    //play-pause update
    document.getElementById("play").addEventListener('click',e=>{
        if(currentsong.paused){
            currentsong.play();
            e.currentTarget.src="img/pause.svg"
        }else{
            currentsong.pause();
            e.currentTarget.src="img/play.svg"
        }
    });

    //update time while playing the song
    currentsong.addEventListener('timeupdate',e=>{
        document.querySelector(".time").innerHTML = `${secondsToMinutesSeconds(currentsong.currentTime)}/${secondsToMinutesSeconds(currentsong.duration)}`;
        document.querySelector(".circle").style.left = (currentsong.currentTime/currentsong.duration)*100 + "%";
    })

    //update the seek-bar on click
    document.querySelector(".seek").addEventListener('click',e=>{
        let percent = (e.offsetX/e.target.getBoundingClientRect().width)*100;
        document.querySelector(".circle").style.left = percent + "%";
        currentsong.currentTime = (percent/100)*currentsong.duration;
    })

    //previous song
    document.getElementById("previous").addEventListener('click',e=>{
        // console.log(currentsong.src);
        let index = songs.indexOf(currentsong.src.split(`/`).slice(-1)[0]);
        // console.log(index);
        if((index-1)>=0){
            playmusic(songs[index-1]);
        }
    })

    //next song
     document.getElementById("next").addEventListener('click',e=>{
        // console.log(currentsong.src);
        let index = songs.indexOf(currentsong.src.split(`/`).slice(-1)[0]);
        // console.log(index);
        if((index+1)<songs.length){
            playmusic(songs[index+1]);
        }
    })

    //volume control
    document.querySelector(".range").getElementsByTagName('input')[0].addEventListener('change',e=>{
        currentsong.volume = parseInt(e.target.value)/100;
        if(currentsong.volume>0){
            document.querySelector(".volume>img").src = document.querySelector(".volume>img").src.replace("mute.svg","volume.svg");
        }
    })
    //mute-ummute
    document.querySelector(".volume>img").addEventListener('click',e=>{
        if(e.target.src.includes("volume.svg")){
        e.target.src = e.target.src.replace("volume.svg","mute.svg");
        currentsong.volume = 0;
        document.querySelector(".range").getElementsByTagName('input')[0].value = 0;
        }
        else{
            e.target.src = e.target.src.replace("mute.svg","volume.svg");
            currentsong.volume = 0.5;
             document.querySelector(".range").getElementsByTagName('input')[0].value = 50;

        }

    })

    //hamburger
    document.querySelector(".hamburger").addEventListener('click',e=>{
        document.querySelector(".left").style.left = "0%";
    })

    //close the left menu
    document.querySelector(".close").addEventListener('click',e=>{
        document.querySelector(".left").style.left = "-130%";
    })



}
main();